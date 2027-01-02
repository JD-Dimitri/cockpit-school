<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/** Exercices à correction protégée (01/01/2027) : une table nouvelle. Rien n'est supprimé. */
final class Version20270101150000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Exercices : temps, réponses, indice, correction et blocages de chaque élève';
    }

    public function up(Schema $schema): void
    {
        $this->abortIf(!$this->connection->getDatabasePlatform() instanceof AbstractMySQLPlatform, 'Migration écrite pour MySQL / MariaDB.');
        $this->addSql("CREATE TABLE exercise_attempt (user_id INT NOT NULL, exercice VARCHAR(40) NOT NULL, debut INT DEFAULT NULL, fin INT DEFAULT NULL, prolonge TINYINT(1) NOT NULL, suite TINYINT(1) NOT NULL, ouverte TINYINT(1) NOT NULL, reussi TINYINT(1) NOT NULL, indice TINYINT(1) NOT NULL, apres_correction TINYINT(1) NOT NULL, tentatives JSON NOT NULL COMMENT '(DC2Type:json)', difficultes JSON NOT NULL COMMENT '(DC2Type:json)', blocage LONGTEXT NOT NULL, INDEX IDX_EXERCISE_ATTEMPT_USER (user_id), PRIMARY KEY(user_id, exercice)) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ENGINE = InnoDB");
        $this->addSql('ALTER TABLE exercise_attempt ADD CONSTRAINT FK_EXERCISE_ATTEMPT_USER FOREIGN KEY (user_id) REFERENCES app_user (id) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE exercise_attempt');
    }
}
