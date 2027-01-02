<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/** Espace suggestions des élèves (22/12/2026) : une table nouvelle. Rien n'est supprimé. */
final class Version20261222210000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Espace suggestions : prénom, e-mail, nature, message, date';
    }

    public function up(Schema $schema): void
    {
        $this->abortIf(!$this->connection->getDatabasePlatform() instanceof AbstractMySQLPlatform, 'Migration écrite pour MySQL / MariaDB.');
        $this->addSql("CREATE TABLE suggestion (id INT AUTO_INCREMENT NOT NULL, prenom VARCHAR(60) NOT NULL, email VARCHAR(180) NOT NULL, nature VARCHAR(30) NOT NULL, message LONGTEXT NOT NULL, created_at DATETIME NOT NULL COMMENT '(DC2Type:datetime_immutable)', INDEX idx_suggestion_date (created_at), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ENGINE = InnoDB");
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE suggestion');
    }
}
