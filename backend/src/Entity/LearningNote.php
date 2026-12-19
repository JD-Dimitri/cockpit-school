<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;

/**
 * Note personnelle d'un élève, rattachée à un cours, un chapitre et, s'il y a lieu, une notion (identifiants stables du contenu).
 * L'identifiant est créé par l'interface (UUID) : une note écrite hors ligne garde le même après synchronisation.
 * La clé primaire réunit propriétaire et UUID : deux comptes ne peuvent jamais toucher la même ligne.
 */
#[ORM\Entity]
#[ORM\Table(name: 'learning_note')]
#[ORM\Index(name: 'idx_note_user_chapter', columns: ['user_id', 'chapter'])]
class LearningNote
{
    public const MAX = 10000;

    #[ORM\Column(length: 40)]
    #[Assert\Regex('/^[a-z0-9-]{1,40}$/', message: 'Cours invalide.')]
    public string $course = '';

    #[ORM\Column(length: 40)]
    #[Assert\Regex('/^[a-z0-9-]{1,40}$/', message: 'Chapitre invalide.')]
    public string $chapter = '';

    #[ORM\Column(length: 40, nullable: true)]
    #[Assert\Regex('/^[a-z0-9-]{1,40}$/', message: 'Notion invalide.')]
    public ?string $concept = null;

    #[ORM\Column(length: 80, nullable: true)]
    #[Assert\Regex('/^[A-Za-z0-9:_-]{1,80}$/', message: 'Repère invalide.')]
    public ?string $anchor = null;

    #[ORM\Column(type: Types::TEXT)]
    #[Assert\Length(max: self::MAX, maxMessage: 'Note trop longue (10 000 caractères au plus).')]
    public string $text = '';

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $updatedAt;

    #[ORM\Column]
    private int $version = 0;

    public function __construct(
        #[ORM\Id]
        #[ORM\ManyToOne(targetEntity: User::class)]
        #[ORM\JoinColumn(name: 'user_id', nullable: false, onDelete: 'CASCADE')]
        private User $user,
        #[ORM\Id]
        #[ORM\Column(length: 36)]
        private string $id,
    ) {
        $this->createdAt = $this->updatedAt = new \DateTimeImmutable();
    }

    public function touch(): void
    {
        $this->updatedAt = new \DateTimeImmutable();
        ++$this->version;
    }

    public function getVersion(): int
    {
        return $this->version;
    }

    public function toArray(): array
    {
        return ['id' => $this->id, 'course' => $this->course, 'chapter' => $this->chapter, 'concept' => $this->concept, 'anchor' => $this->anchor,
            'text' => $this->text, 'version' => $this->version,
            'createdAt' => $this->createdAt->format(\DATE_ATOM), 'updatedAt' => $this->updatedAt->format(\DATE_ATOM)];
    }
}
