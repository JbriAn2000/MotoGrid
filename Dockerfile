FROM php:8.3-apache

RUN apt-get update \
    && apt-get install -y --no-install-recommends libpq-dev \
    && docker-php-ext-install pdo_pgsql pgsql \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

RUN a2enmod rewrite headers

WORKDIR /var/www/html
COPY . /var/www/html

RUN chown -R www-data:www-data /var/www/html \
    && printf "ServerName localhost\n" > /etc/apache2/conf-available/servername.conf \
    && a2enconf servername

EXPOSE 10000
CMD ["sh", "-c", "PORT=${PORT:-10000}; sed -ri 's/^Listen .*/Listen '$PORT'/' /etc/apache2/ports.conf; sed -ri 's/<VirtualHost \\*:[0-9]+>/<VirtualHost *:'$PORT'>/' /etc/apache2/sites-enabled/000-default.conf; apache2-foreground"]
