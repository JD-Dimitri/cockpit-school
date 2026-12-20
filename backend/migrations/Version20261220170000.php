<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/** Chantier FIS : quatre tables nouvelles et une colonne facultative. Rien n'est supprimé. */
final class Version20261220170000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'FIS : événements, enseignements validés, suivi des e-mails, télémétrie par blocs, empreinte des rapports';
    }

    public function up(Schema $schema): void
    {
        $this->abortIf(!$this->connection->getDatabasePlatform() instanceof AbstractMySQLPlatform, 'Migration écrite pour MySQL / MariaDB.');
        $d = 'COMMENT \'(DC2Type:datetime_immutable)\'';
        $o = 'DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ENGINE = InnoDB';
        $this->addSql("CREATE TABLE flight_event (user_id INT NOT NULL, id VARCHAR(36) NOT NULL, flight_id VARCHAR(36) NOT NULL, category VARCHAR(16) NOT NULL, severity VARCHAR(10) NOT NULL, phase VARCHAR(80) NOT NULL, title VARCHAR(200) NOT NULL, occurred_at DATETIME NOT NULL $d, simulated_at DATETIME DEFAULT NULL $d, elapsed_ms INT NOT NULL, INDEX idx_event_user_date (user_id, occurred_at), INDEX idx_event_flight (user_id, flight_id, elapsed_ms), PRIMARY KEY(user_id, id)) $o");
        $this->addSql("CREATE TABLE safety_lesson (user_id INT NOT NULL, id VARCHAR(36) NOT NULL, report_id VARCHAR(36) NOT NULL, aircraft VARCHAR(12) NOT NULL, topic VARCHAR(120) NOT NULL, text VARCHAR(600) NOT NULL, nature VARCHAR(12) NOT NULL, status VARCHAR(12) NOT NULL, proposed_at DATETIME NOT NULL $d, validated_at DATETIME DEFAULT NULL $d, effective_at DATETIME DEFAULT NULL $d, INDEX idx_lesson_user_effect (user_id, status, effective_at), PRIMARY KEY(user_id, id)) $o");
        $this->addSql("CREATE TABLE mail_delivery (user_id INT NOT NULL, id VARCHAR(36) NOT NULL, report_id VARCHAR(36) NOT NULL, recipient VARCHAR(180) NOT NULL, status VARCHAR(10) NOT NULL, created_at DATETIME NOT NULL $d, INDEX idx_mail_user_date (user_id, created_at), PRIMARY KEY(user_id, id)) $o");
        $this->addSql("CREATE TABLE flight_telemetry (user_id INT NOT NULL, flight_id VARCHAR(36) NOT NULL, block_no INT NOT NULL, payload MEDIUMBLOB NOT NULL, sha256 VARCHAR(64) NOT NULL, PRIMARY KEY(user_id, flight_id, block_no)) $o");
        foreach (['flight_event', 'safety_lesson', 'mail_delivery', 'flight_telemetry'] as $t) {
            $this->addSql("ALTER TABLE $t ADD CONSTRAINT FK_".strtoupper($t).'_USER FOREIGN KEY (user_id) REFERENCES app_user (id) ON DELETE CASCADE');
        }
        $this->addSql('ALTER TABLE flight_report ADD sha256 VARCHAR(64) DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        foreach (['flight_event', 'safety_lesson', 'mail_delivery', 'flight_telemetry'] as $t) {
            $this->addSql("DROP TABLE $t");
        }
        $this->addSql('ALTER TABLE flight_report DROP sha256');
    }
}
