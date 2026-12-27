# Environnement de développement (VS Code « Dev Containers » ou GitHub Codespaces) : PHP 8.3, Composer, extensions de Symfony.
FROM mcr.microsoft.com/devcontainers/php:1-8.3-bookworm
RUN apt-get update && apt-get install -y --no-install-recommends libicu-dev libpng-dev && docker-php-ext-install -j2 intl gd pdo_mysql && rm -rf /var/lib/apt/lists/*
