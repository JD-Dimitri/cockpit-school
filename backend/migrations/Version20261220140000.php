<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/** Parcours horodatés et comptes rendus : deux tables nouvelles, aucune table existante modifiée. */
final class Version20261220140000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Parcours horodatés (flight_log), comptes rendus et enseignements (flight_report)';
    }

    public function up(Schema $schema): void
    {
        $this->abortIf(!$this->connection->getDatabasePlatform() instanceof AbstractMySQLPlatform, 'Migration écrite pour MySQL / MariaDB.');
        $d = 'COMMENT \'(DC2Type:datetime_immutable)\'';
        $o = 'DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ENGINE = InnoDB';
        $this->addSql("CREATE TABLE flight_log (user_id INT NOT NULL, id VARCHAR(36) NOT NULL, aircraft VARCHAR(12) NOT NULL, mission VARCHAR(48) NOT NULL, title VARCHAR(160) NOT NULL, departure VARCHAR(8) DEFAULT NULL, destination VARCHAR(8) DEFAULT NULL, status VARCHAR(12) NOT NULL, started_at DATETIME NOT NULL $d, ended_at DATETIME DEFAULT NULL $d, INDEX idx_flight_user_start (user_id, started_at), PRIMARY KEY(user_id, id)) $o");
        $this->addSql("CREATE TABLE flight_report (user_id INT NOT NULL, id VARCHAR(36) NOT NULL, kind VARCHAR(12) NOT NULL, aircraft VARCHAR(12) NOT NULL, occurred_at DATETIME NOT NULL $d, title VARCHAR(200) NOT NULL, summary JSON NOT NULL, lessons JSON NOT NULL, recorder JSON NOT NULL, INDEX idx_report_user_date (user_id, occurred_at), PRIMARY KEY(user_id, id)) $o");
        $this->addSql('ALTER TABLE flight_log ADD CONSTRAINT FK_FLIGHT_LOG_USER FOREIGN KEY (user_id) REFERENCES app_user (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE flight_report ADD CONSTRAINT FK_FLIGHT_REPORT_USER FOREIGN KEY (user_id) REFERENCES app_user (id) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE flight_log');
        $this->addSql('DROP TABLE flight_report');
    }
}
