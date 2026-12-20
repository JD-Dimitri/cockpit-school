<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;

/** Événement détecté pendant un parcours, avec ou sans accident. Figé : jamais réécrit. Trois temps distincts : réel, simulé, écoulé. */
#[ORM\Entity]
#[ORM\Table(name: 'flight_event')]
#[ORM\Index(name: 'idx_event_user_date', columns: ['user_id', 'occurred_at'])]
#[ORM\Index(name: 'idx_event_flight', columns: ['user_id', 'flight_id', 'elapsed_ms'])]
class FlightEvent
{
    public const CATEGORIES = ['decollage', 'atterrissage', 'roulage', 'vol', 'impact', 'amerrissage', 'collision', 'sortie-piste', 'technique', 'meteo', 'operationnel', 'medical', 'surete', 'indetermine'];

    #[ORM\Column(length: 36)]
    public string $flightId = '';

    #[ORM\Column(length: 16)]
    #[Assert\Choice(choices: self::CATEGORIES, message: 'Catégorie inconnue.')]
    public string $category = '';

    #[ORM\Column(length: 10)]
    #[Assert\Choice(choices: ['incident', 'accident'], message: 'Gravité inconnue.')]
    public string $severity = 'incident';

    #[ORM\Column(length: 80)]
    #[Assert\Length(max: 80)]
    public string $phase = '';

    #[ORM\Column(length: 200)]
    #[Assert\NotBlank(message: 'Description attendue.')]
    #[Assert\Length(max: 200)]
    public string $title = '';

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    public \DateTimeImmutable $occurredAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    public ?\DateTimeImmutable $simulatedAt = null;

    #[ORM\Column]
    #[Assert\PositiveOrZero]
    public int $elapsedMs = 0;

    public function __construct(
        #[ORM\Id]
        #[ORM\ManyToOne(targetEntity: User::class)]
        #[ORM\JoinColumn(name: 'user_id', nullable: false, onDelete: 'CASCADE')]
        private User $user,
        #[ORM\Id]
        #[ORM\Column(length: 36)]
        private string $id,
    ) {
        $this->occurredAt = new \DateTimeImmutable();
    }

    public function toArray(): array
    {
        return ['id' => $this->id, 'flightId' => $this->flightId, 'category' => $this->category, 'severity' => $this->severity, 'phase' => $this->phase, 'title' => $this->title,
            'occurredAt' => $this->occurredAt->format(\DATE_ATOM), 'simulatedAt' => $this->simulatedAt?->format(\DATE_ATOM), 'elapsedMs' => $this->elapsedMs];
    }
}
