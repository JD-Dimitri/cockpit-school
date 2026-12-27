# Environnement de développement (VS Code « Dev Containers » ou GitHub Codespaces) : PHP 8.3, Composer, extensions de Symfony.
FROM mcr.microsoft.com/devcontainers/php:1-8.3-bookworm
# dépôt « yarn » de l'image de base écarté : inutile ici (npm), et sa clé de signature périmée fait échouer apt-get update
RUN rm -f /etc/apt/sources.list.d/yarn* && apt-get update && apt-get install -y --no-install-recommends libicu-dev libpng-dev && docker-php-ext-install -j2 intl gd pdo_mysql && rm -rf /var/lib/apt/lists/*
