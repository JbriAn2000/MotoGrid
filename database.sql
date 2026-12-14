CREATE TABLE IF NOT EXISTS users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username VARCHAR(32) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  account_level SMALLINT NOT NULL DEFAULT 1,
  virtual_balance NUMERIC(14,2) NOT NULL DEFAULT 128450.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT users_username_unique UNIQUE (username),
  CONSTRAINT users_email_unique UNIQUE (email),
  CONSTRAINT users_account_level_check CHECK (account_level >= 1)
);

CREATE TABLE IF NOT EXISTS motorcycles (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  brand VARCHAR(64) NOT NULL,
  model_name VARCHAR(64) NOT NULL,
  engine_displacement VARCHAR(16) NOT NULL,
  motorcycle_type VARCHAR(32) NOT NULL,
  virtual_price NUMERIC(12,2) NOT NULL,
  daily_reward NUMERIC(12,2) NOT NULL,
  estimated_roi NUMERIC(6,2) NOT NULL,
  image_url TEXT,
  description TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT unique_motorcycle_model UNIQUE (brand, model_name),
  CONSTRAINT motorcycles_type_check CHECK (motorcycle_type IN ('Dual Sport', 'Sport', 'Scooter')),
  CONSTRAINT motorcycles_price_check CHECK (virtual_price >= 0),
  CONSTRAINT motorcycles_daily_reward_check CHECK (daily_reward >= 0)
);

CREATE TABLE IF NOT EXISTS user_garage (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id BIGINT NOT NULL,
  motorcycle_id BIGINT NOT NULL,
  activation_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_user_motorcycle UNIQUE (user_id, motorcycle_id),
  CONSTRAINT fk_garage_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_garage_motorcycle FOREIGN KEY (motorcycle_id) REFERENCES motorcycles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS demo_earnings (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id BIGINT NOT NULL,
  motorcycle_id BIGINT NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_earnings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_earnings_motorcycle FOREIGN KEY (motorcycle_id) REFERENCES motorcycles(id) ON DELETE CASCADE,
  CONSTRAINT demo_earnings_amount_check CHECK (amount >= 0)
);

CREATE TABLE IF NOT EXISTS demo_transactions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id BIGINT NOT NULL,
  motorcycle_id BIGINT,
  transaction_type VARCHAR(32) NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  description VARCHAR(255) NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'COMPLETED',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_transactions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_transactions_motorcycle FOREIGN KEY (motorcycle_id) REFERENCES motorcycles(id) ON DELETE SET NULL,
  CONSTRAINT demo_transactions_type_check CHECK (transaction_type IN ('ACTIVATION', 'REWARD')),
  CONSTRAINT demo_transactions_status_check CHECK (status IN ('COMPLETED', 'PENDING', 'FAILED'))
);

INSERT INTO motorcycles (brand, model_name, engine_displacement, motorcycle_type, virtual_price, daily_reward, estimated_roi, image_url, description, is_featured) VALUES
('Yamaha','XTZ 125','125cc','Dual Sport',82000,980,14.30,'https://images.unsplash.com/photo-1558981806-ec527fa84c39','A lightweight dual-sport demo motorcycle.',TRUE),
('Honda','CRF150L','149cc','Dual Sport',98000,1180,14.50,'https://images.unsplash.com/photo-1558981359-219d6364c9c8','Trail-ready agility in a fictional garage asset.',TRUE),
('Honda','CRF300L','286cc','Dual Sport',178000,1890,12.70,'https://images.unsplash.com/photo-1558981403-c5f9899a28bc','A versatile dual-sport demo motorcycle.',FALSE),
('Yamaha','WR155R','155cc','Dual Sport',112000,1320,14.10,'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87','Purpose-built for fictional technical terrain.',FALSE),
('Kawasaki','KLX150','144cc','Dual Sport',105000,1260,14.40,'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f','A compact dirt-ready demo motorcycle.',FALSE),
('Yamaha','R15','155cc','Sport',125000,1450,13.90,'https://images.unsplash.com/photo-1609630875171-b1321377ee65','A track-inspired fictional garage asset.',FALSE),
('Honda','Click 160','157cc','Scooter',92000,1050,13.70,'https://images.unsplash.com/photo-1599819811279-d5ad9cccf838','Premium urban mobility in demo form.',FALSE),
('Yamaha','MT-15','155cc','Sport',135000,1580,14.00,'https://images.unsplash.com/photo-1580310614729-ccd69652491d','An aggressive hyper-naked demo motorcycle.',FALSE)
ON CONFLICT (brand, model_name) DO UPDATE SET
  engine_displacement = EXCLUDED.engine_displacement,
  motorcycle_type = EXCLUDED.motorcycle_type,
  virtual_price = EXCLUDED.virtual_price,
  daily_reward = EXCLUDED.daily_reward,
  estimated_roi = EXCLUDED.estimated_roi,
  image_url = EXCLUDED.image_url,
  description = EXCLUDED.description,
  is_featured = EXCLUDED.is_featured;
