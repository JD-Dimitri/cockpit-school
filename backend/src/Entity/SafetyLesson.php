<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;

/**
 * Enseignement tiré d'un compte rendu. Proposé d'abord ; il n'est rappelé aux vols suivants qu'une fois « applicable », et seulement à ceux
 * commencés après effectiveAt. Une simple hypothèse ne peut pas devenir applicable. Ce n'est jamais une procédure officielle.
 */
#[ORM\Entity]
#[ORM\Table(name: 'safety_lesson')]
#[ORM\Index(name: 'idx_lesson_user_effect', columns: ['user_id', 'status', 'effective_at'])]
class SafetyLesson
{
    public const STATUSES = ['propose', 'analyse', 'valide', 'applicable', 'remplace', 'archive'];

    #[ORM\Column(length: 36)]
    public string $reportId = '';

    #[ORM\Column(length: 12)]
    public string $aircraft = '';

    #[ORM\Column(name: 'topic', length: 120)]
    public string $procedure = '';

    #[ORM\Column(length: 600)]
    public string $text = '';

    #[ORM\Column(length: 12)]
    #[Assert\Choice(choices: ['rappel', 'hypothese', 'exercice'])]
    public string $nature = 'rappel';

    #[ORM\Column(length: 12)]
    private string $status = 'propose';

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    public \DateTimeImmutable $proposedAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $validatedAt = null;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $effectiveAt = null;

    public function __construct(
        #[ORM\Id]
        #[ORM\ManyToOne(targetEntity: User::class)]
        #[ORM\JoinColumn(name: 'user_id', nullable: false, onDelete: 'CASCADE')]
        private User $user,
        #[ORM\Id]
        #[ORM\Column(length: 36)]
        private string $id,
    ) {
        $this->proposedAt = new \DateTimeImmutable();
    }

    /** @return string|null message de refus */
    public function move(string $to): ?string
    {
        $ok = ['propose' => ['analyse', 'valide', 'applicable', 'archive'], 'analyse' => ['valide', 'applicable', 'archive'], 'valide' => ['applicable', 'archive'],
            'applicable' => ['remplace', 'archive'], 'remplace' => ['archive'], 'archive' => []];
        if ($to === $this->status) {
            return null;
        }
        if (!\in_array($to, $ok[$this->status], true)) {
            return 'Changement de statut impossible.';
        }
        if ('hypothese' === $this->nature && \in_array($to, ['valide', 'applicable'], true)) {
            return 'Une hypothèse non confirmée ne peut pas devenir un enseignement applicable.';
        }
        $now = new \DateTimeImmutable();
        if (\in_array($to, ['valide', 'applicable'], true)) {
            $this->validatedAt ??= $now;
        }
        if ('applicable' === $to) {
            $this->effectiveAt = $now;
        }
        $this->status = $to;

        return null;
    }

    public function toArray(): array
    {
        return ['id' => $this->id, 'reportId' => $this->reportId, 'aircraft' => $this->aircraft, 'procedure' => $this->procedure, 'texte' => $this->text, 'nature' => $this->nature, 'status' => $this->status,
            'proposedAt' => $this->proposedAt->format(\DATE_ATOM), 'validatedAt' => $this->validatedAt?->format(\DATE_ATOM), 'effectiveAt' => $this->effectiveAt?->format(\DATE_ATOM)];
    }
}
