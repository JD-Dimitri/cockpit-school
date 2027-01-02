<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Platforms\AbstractMySQLPlatform;
use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/** Notes personnelles et progression des cours : deux tables nouvelles, aucune table existante modifiée. */
final class Version20261219120000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Notes personnelles (learning_note) et progression des cours (learning_progress), liées aux comptes';
    }

    public function up(Schema $schema): void
    {
        $this->abortIf(!$this->connection->getDatabasePlatform() instanceof AbstractMySQLPlatform, 'Migration écrite pour MySQL / MariaDB.');
        $this->addSql('CREATE TABLE learning_note (user_id INT NOT NULL, id VARCHAR(36) NOT NULL, course VARCHAR(40) NOT NULL, chapter VARCHAR(40) NOT NULL, concept VARCHAR(40) DEFAULT NULL, anchor VARCHAR(80) DEFAULT NULL, text LONGTEXT NOT NULL, created_at DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', updated_at DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', version INT NOT NULL, INDEX idx_note_user_chapter (user_id, chapter), PRIMARY KEY(user_id, id)) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ENGINE = InnoDB');
        $this->addSql('CREATE TABLE learning_progress (user_id INT NOT NULL, ref VARCHAR(48) NOT NULL, is_read TINYINT(1) NOT NULL, favorite TINYINT(1) NOT NULL, attempts INT NOT NULL, best INT NOT NULL, total INT NOT NULL, status VARCHAR(12) DEFAULT NULL, errors JSON NOT NULL, last_read_at DATETIME NOT NULL COMMENT \'(DC2Type:datetime_immutable)\', INDEX IDX_LEARNING_PROGRESS_USER (user_id), PRIMARY KEY(user_id, ref)) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ENGINE = InnoDB');
        $this->addSql('ALTER TABLE learning_note ADD CONSTRAINT FK_LEARNING_NOTE_USER FOREIGN KEY (user_id) REFERENCES app_user (id) ON DELETE CASCADE');
        $this->addSql('ALTER TABLE learning_progress ADD CONSTRAINT FK_LEARNING_PROGRESS_USER FOREIGN KEY (user_id) REFERENCES app_user (id) ON DELETE CASCADE');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE learning_note');
        $this->addSql('DROP TABLE learning_progress');
    }
}
