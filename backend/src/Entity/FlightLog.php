<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;

/**
 * Parcours horodaté d'un élève (demande de l'auteur du 20/12/2026 : « on doit horodater chaque parcours »).
 * L'identifiant est créé par le simulateur : un vol commencé hors ligne garde le même après synchronisation.
 */
#[ORM\Entity]
#[ORM\Table(name: 'flight_log')]
#[ORM\Index(name: 'idx_flight_user_start', columns: ['user_id', 'started_at'])]
class FlightLog
{
    public const STATUS = ['en-cours', 'termine', 'interrompu', 'accident', 'surete'];

    #[ORM\Column(length: 12)]
    #[Assert\Regex('/^[a-z0-9]{2,12}$/', message: 'Appareil invalide.')]
    public string $aircraft = '';

    #[ORM\Column(length: 48)]
    #[Assert\Regex('/^[A-Za-z0-9_-]{1,48}$/', message: 'Parcours invalide.')]
    public string $mission = '';

    #[ORM\Column(length: 160)]
    #[Assert\Length(max: 160)]
    public string $title = '';

    #[ORM\Column(length: 8, nullable: true)]
    #[Assert\Regex('/^[A-Z0-9]{2,8}$/', message: 'Départ invalide.')]
    public ?string $departure = null;

    #[ORM\Column(length: 8, nullable: true)]
    #[Assert\Regex('/^[A-Z0-9]{2,8}$/', message: 'Destination invalide.')]
    public ?string $destination = null;

    #[ORM\Column(length: 12)]
    #[Assert\Choice(choices: self::STATUS, message: 'État invalide.')]
    public string $status = 'en-cours';

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    public \DateTimeImmutable $startedAt;

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    public ?\DateTimeImmutable $endedAt = null;

    public function __construct(
        #[ORM\Id]
        #[ORM\ManyToOne(targetEntity: User::class)]
        #[ORM\JoinColumn(name: 'user_id', nullable: false, onDelete: 'CASCADE')]
        private User $user,
        #[ORM\Id]
        #[ORM\Column(length: 36)]
        private string $id,
    ) {
        $this->startedAt = new \DateTimeImmutable();
    }

    public function getId(): string
    {
        return $this->id;
    }

    public function toArray(): array
    {
        return ['id' => $this->id, 'aircraft' => $this->aircraft, 'mission' => $this->mission, 'title' => $this->title, 'departure' => $this->departure,
            'destination' => $this->destination, 'status' => $this->status, 'startedAt' => $this->startedAt->format(\DATE_ATOM), 'endedAt' => $this->endedAt?->format(\DATE_ATOM)];
    }
}
