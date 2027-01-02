<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/** Préférences des comptes (réglages audio, profil pilote) : une table nouvelle, aucune table existante modifiée. */
final class Version20261219130000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Préférences des comptes (user_preference)';
    }

    public function up(Schema $schema): void
    {
        $this->abortIf(!$this->connection->getDatabasePlatform() instanceof AbstractMySQLPlatform, 'Migration écrite pour MySQL / MariaDB.');
        $this->addSql('CREATE TABLE user_preference (user_id INT NOT NULL, ref VARCHAR(16) NOT NULL, data JSON NOT NULL, updated_at DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', INDEX IDX_USER_PREFERENCE_USER (user_id), PRIMARY KEY(user_id, ref)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB');
        $this->addSql('ALTER TABLE user_preference ADD CONSTRAINT FK_USER_PREFERENCE_USER FOREIGN KEY (user_id) REFERENCES app_user (id) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE user_preference');
    }
}
