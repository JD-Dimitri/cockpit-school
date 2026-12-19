<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;

/**
 * Progression d'un élève sur un chapitre (« m04 »), une notion (« n:rosee ») ou un exercice (« x:travers »).
 * Elle mesure une préparation pédagogique dans le simulateur ; elle ne vaut ni aptitude, ni autorisation de vol, ni licence.
 */
#[ORM\Entity]
#[ORM\Table(name: 'learning_progress')]
class LearningProgress
{
    public const STATUSES = ['non', 'etudiee', 'revoir', 'encours', 'comprise', 'demontree'];

    #[ORM\Column(name: 'is_read')]
    public bool $read = false;

    #[ORM\Column]
    public bool $favorite = false;

    #[ORM\Column]
    #[Assert\Range(min: 0, max: 100000)]
    public int $attempts = 0;

    #[ORM\Column]
    #[Assert\Range(min: 0, max: 100000)]
    public int $best = 0;

    #[ORM\Column]
    #[Assert\Range(min: 0, max: 100000)]
    public int $total = 0;

    #[ORM\Column(length: 12, nullable: true)]
    #[Assert\Choice(choices: self::STATUSES, message: 'Statut inconnu.')]
    public ?string $status = null;

    /** @var list<array{q: string, r: string, ok: string, at: string}> dernières erreurs, pour la révision */
    #[ORM\Column(type: Types::JSON)]
    public array $errors = [];

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    public \DateTimeImmutable $lastReadAt;

    public function __construct(
        #[ORM\Id]
        #[ORM\ManyToOne(targetEntity: User::class)]
        #[ORM\JoinColumn(name: 'user_id', nullable: false, onDelete: 'CASCADE')]
        private User $user,
        #[ORM\Id]
        #[ORM\Column(length: 48)]
        private string $ref,
    ) {
        $this->lastReadAt = new \DateTimeImmutable();
    }

    public function toArray(): array
    {
        return ['chapter' => $this->ref, 'read' => $this->read, 'favorite' => $this->favorite, 'attempts' => $this->attempts, 'best' => $this->best,
            'total' => $this->total, 'status' => $this->status, 'errors' => $this->errors, 'lastReadAt' => $this->lastReadAt->setTimezone(new \DateTimeZone('UTC'))->format('Y-m-d\TH:i:s.v\Z')];
    }
}
