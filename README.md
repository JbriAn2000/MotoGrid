# MOTO GRID

MOTO GRID is a responsive, demo-only motorcycle garage parody. It uses PHP, JavaScript, CSS, and Supabase PostgreSQL. It has no payment gateway and all values are fictional.

## Local development

1. Place the project in a PHP-enabled web root such as XAMPP `htdocs`.
2. Start PHP:
   `C:\xampp\xampp\php\php.exe -S 127.0.0.1:8088 -t C:\xampp\htdocs\scam`
3. Open `http://127.0.0.1:8088`.

The interface works with browser localStorage when no database is configured.

## Supabase PostgreSQL

1. Create a Supabase project.
2. Open Project Settings > Database > Connection pooling.
3. Copy the Session Pooler host, port, database name, username, and database password.
4. Import `database.sql` using the Supabase SQL Editor or `psql`.
5. Set `DB_CONNECTION=pgsql`, `DB_HOST`, `DB_PORT=5432`, `DB_DATABASE=postgres`, `DB_USERNAME`, `DB_PASSWORD`, and `DB_SSLMODE=require`.

Never place database passwords or Supabase service-role keys in frontend JavaScript or repository files.

## API

- `POST api.php?action=register`
- `POST api.php?action=login`
- `POST api.php?action=logout`
- `GET api.php?action=session`
- `GET api.php?action=catalog`
- `POST api.php?action=activate`
- `GET api.php?action=garage`
- `GET api.php?action=activity`
- `GET api.php?action=dashboard`

Requests can use JSON or standard form fields. Passwords use `password_hash()` and database queries use PDO prepared statements.

## Public deployment

## Render deployment

1. Push this project to GitHub.
2. In Render, choose **New > Web Service** and connect the GitHub repository.
3. Select **Docker** as the runtime. Render will use the existing `Dockerfile`.
4. Set the health check path to `/health.php`.
5. Add these environment variables in the Render service:
   - `DB_CONNECTION=pgsql`
   - `DB_HOST=<Supabase Session Pooler host>`
   - `DB_PORT=5432`
   - `DB_DATABASE=postgres`
   - `DB_USERNAME=<Supabase database username>`
   - `DB_PASSWORD=<Supabase database password>`
   - `DB_SSLMODE=require`
6. Import `database.sql` through the Supabase SQL editor before testing.
7. Deploy and copy the generated `https://<service>.onrender.com` URL.
8. Update `sitemap.xml` and `robots.txt` with that exact HTTPS URL, commit, and redeploy.

1. Deploy the directory to Render.
2. Configure the Supabase PostgreSQL environment variables on the PHP service.
3. Import `database.sql`.
4. Replace the placeholder domains in `sitemap.xml` and `robots.txt` with the final public HTTPS URL.
5. Verify `/`, `/api.php?action=catalog`, `/robots.txt`, and `/sitemap.xml` over HTTPS.

Google does not guarantee immediate indexing. After deployment:

1. Open Google Search Console.
2. Add the public property and verify ownership using DNS or an HTML verification method supported by the host.
3. Submit `https://YOUR-DOMAIN/sitemap.xml`.
4. Use URL Inspection to request indexing for important public pages.
5. Wait for Google to crawl and index the site; timing is not guaranteed.
