<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';

function jsonResponse(array $data, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($data);
    exit;
}

$action = $_GET['action'] ?? ($_POST['action'] ?? '');
$input = json_decode((string) file_get_contents('php://input'), true);
if (is_array($input)) {
    $_POST = array_replace($_POST, $input);
}

try {
    switch ($action) {
        case 'register':
            $username = trim((string) ($_POST['username'] ?? ''));
            $email = strtolower(trim((string) ($_POST['email'] ?? '')));
            $password = (string) ($_POST['password'] ?? '');
            if (!preg_match('/^[a-zA-Z0-9_]{3,32}$/', $username)) {
                jsonResponse(['error' => 'Username must be 3-32 letters, numbers, or underscores'], 422);
            }
            if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8) {
                jsonResponse(['error' => 'Enter a valid email and an 8-character password'], 422);
            }
            $pdo = db();
            $exists = $pdo->prepare('SELECT id FROM users WHERE email = $1 OR username = $2');
            $exists->execute([$email, $username]);
            if ($exists->fetch()) {
                jsonResponse(['error' => 'Username or email already exists'], 409);
            }
            $hash = password_hash($password, PASSWORD_DEFAULT);
            $insert = $pdo->prepare('INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id');
            $insert->execute([$username, $email, $hash]);
            $created = $insert->fetch();
            $_SESSION['user_id'] = (int) $created['id'];
            $_SESSION['username'] = $username;
            jsonResponse(['ok' => true, 'user' => ['id' => $_SESSION['user_id'], 'username' => $username]]);
            break;

        case 'login':
            $identity = strtolower(trim((string) ($_POST['identity'] ?? '')));
            $password = (string) ($_POST['password'] ?? '');
            $pdo = db();
            $stmt = $pdo->prepare('SELECT id, username, password_hash FROM users WHERE email = $1 OR username = $2 LIMIT 1');
            $stmt->execute([$identity, $identity]);
            $user = $stmt->fetch();
            if (!$user || !password_verify($password, $user['password_hash'])) {
                jsonResponse(['error' => 'Invalid demo login credentials'], 401);
            }
            $_SESSION['user_id'] = (int) $user['id'];
            $_SESSION['username'] = $user['username'];
            jsonResponse(['ok' => true, 'user' => ['id' => $_SESSION['user_id'], 'username' => $user['username']]]);
            break;

        case 'logout':
            session_destroy();
            jsonResponse(['ok' => true]);
            break;

        case 'session':
            jsonResponse(['authenticated' => isset($_SESSION['user_id']), 'user' => isset($_SESSION['user_id']) ? [
                'id' => $_SESSION['user_id'], 'username' => $_SESSION['username']
            ] : null]);
            break;

        case 'catalog':
            $stmt = db()->query('SELECT id, brand, model_name, engine_displacement, motorcycle_type, virtual_price, daily_reward, image_url, description, is_featured FROM motorcycles ORDER BY id');
            jsonResponse(['items' => $stmt->fetchAll()]);
            break;

        case 'activate':
            if (!isset($_SESSION['user_id'])) {
                jsonResponse(['error' => 'Login required'], 401);
            }
            $motorcycleId = (int) ($_POST['motorcycle_id'] ?? 0);
            $modelName = trim((string) ($_POST['model_name'] ?? ''));
            if ($motorcycleId < 1 && $modelName === '') {
                jsonResponse(['error' => 'Invalid motorcycle'], 422);
            }
            $pdo = db();
            $pdo->beginTransaction();
            if ($motorcycleId > 0) {
                $bike = $pdo->prepare('SELECT id, virtual_price, model_name FROM motorcycles WHERE id = $1');
                $bike->execute([$motorcycleId]);
            } else {
                $bike = $pdo->prepare('SELECT id, virtual_price, model_name FROM motorcycles WHERE model_name = $1');
                $bike->execute([$modelName]);
            }
            $bikeRow = $bike->fetch();
            if (!$bikeRow) {
                $pdo->rollBack();
                jsonResponse(['error' => 'Motorcycle not found'], 404);
            }
            $resolvedMotorcycleId = (int) $bikeRow['id'];
            $garage = $pdo->prepare('SELECT id FROM user_garage WHERE user_id = $1 AND motorcycle_id = $2');
            $garage->execute([$_SESSION['user_id'], $resolvedMotorcycleId]);
            if ($garage->fetch()) {
                $pdo->rollBack();
                jsonResponse(['error' => 'Motorcycle is already in your garage'], 409);
            }
            $activate = $pdo->prepare('INSERT INTO user_garage (user_id, motorcycle_id) VALUES ($1, $2)');
            $activate->execute([$_SESSION['user_id'], $resolvedMotorcycleId]);
            $daily = $pdo->prepare('SELECT daily_reward FROM motorcycles WHERE id = $1');
            $daily->execute([$resolvedMotorcycleId]);
            $dailyRow = $daily->fetch();
            $earning = $pdo->prepare('INSERT INTO demo_earnings (user_id, motorcycle_id, amount) VALUES ($1, $2, $3)');
            $earning->execute([$_SESSION['user_id'], $resolvedMotorcycleId, $dailyRow['daily_reward']]);
            $transaction = $pdo->prepare('INSERT INTO demo_transactions (user_id, motorcycle_id, transaction_type, amount, description) VALUES ($1, $2, $3, $4, $5)');
            $transaction->execute([$_SESSION['user_id'], $resolvedMotorcycleId, 'ACTIVATION', -$bikeRow['virtual_price'], 'Demo activation: ' . $bikeRow['model_name']]);
            $reward = $pdo->prepare('INSERT INTO demo_transactions (user_id, motorcycle_id, transaction_type, amount, description) VALUES ($1, $2, $3, $4, $5)');
            $reward->execute([$_SESSION['user_id'], $resolvedMotorcycleId, 'REWARD', $dailyRow['daily_reward'], 'Simulated activation reward: ' . $bikeRow['model_name']]);
            $pdo->commit();
            jsonResponse(['ok' => true]);
            break;

        case 'garage':
            if (!isset($_SESSION['user_id'])) {
                jsonResponse(['error' => 'Login required'], 401);
            }
            $stmt = db()->prepare('SELECT m.*, ug.activation_date FROM user_garage ug JOIN motorcycles m ON m.id = ug.motorcycle_id WHERE ug.user_id = $1 ORDER BY ug.activation_date DESC');
            $stmt->execute([$_SESSION['user_id']]);
            jsonResponse(['items' => $stmt->fetchAll()]);
            break;

        case 'activity':
            if (!isset($_SESSION['user_id'])) {
                jsonResponse(['error' => 'Login required'], 401);
            }
            $stmt = db()->prepare('SELECT transaction_type, amount, description, created_at, status FROM demo_transactions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 100');
            $stmt->execute([$_SESSION['user_id']]);
            jsonResponse(['items' => $stmt->fetchAll()]);
            break;

        case 'dashboard':
            if (!isset($_SESSION['user_id'])) {
                jsonResponse(['error' => 'Login required'], 401);
            }
            $pdo = db();
            $garage = $pdo->prepare('SELECT COALESCE(SUM(m.virtual_price), 0) AS garage_value, COUNT(*) AS active_count, COALESCE(SUM(m.daily_reward), 0) AS daily_earnings FROM user_garage ug JOIN motorcycles m ON m.id = ug.motorcycle_id WHERE ug.user_id = $1');
            $garage->execute([$_SESSION['user_id']]);
            $garageRow = $garage->fetch();
            $earned = $pdo->prepare('SELECT COALESCE(SUM(amount), 0) AS total_earnings FROM demo_earnings WHERE user_id = $1');
            $earned->execute([$_SESSION['user_id']]);
            $earnedRow = $earned->fetch();
            $history = $pdo->prepare('SELECT COALESCE(SUM(amount), 0) AS amount, DATE(created_at) AS earned_date FROM demo_transactions WHERE user_id = $1 AND transaction_type = $2 GROUP BY DATE(created_at) ORDER BY DATE(created_at) DESC LIMIT 30');
            $history->execute([$_SESSION['user_id'], 'REWARD']);
            jsonResponse([
                'garage_value' => (float) $garageRow['garage_value'],
                'active_count' => (int) $garageRow['active_count'],
                'daily_earnings' => (float) $garageRow['daily_earnings'],
                'total_earnings' => (float) $earnedRow['total_earnings'],
                'earnings_history' => $history->fetchAll()
            ]);
            break;

        default:
            jsonResponse(['error' => 'Unknown API action'], 400);
    }
} catch (PDOException $e) {
    error_log('MOTO GRID database error: ' . $e->getMessage());
    jsonResponse(['error' => 'Database unavailable. Check server environment variables and database setup.'], 503);
}
