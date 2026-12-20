<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;

/**
 * Compte rendu d'un accident ou d'un événement de sûreté survenu dans le simulateur : causes, enregistrements, enseignements.
 * Les enseignements (lessons) sont relus par les vols COMMENCÉS APRÈS occurredAt : c'est le « bilan pour les futurs vols ».
 */
#[ORM\Entity]
#[ORM\Table(name: 'flight_report')]
#[ORM\Index(name: 'idx_report_user_date', columns: ['user_id', 'occurred_at'])]
class FlightReport
{
    #[ORM\Column(length: 12)]
    #[Assert\Choice(choices: ['accident', 'surete'], message: 'Type invalide.')]
    public string $kind = 'accident';

    #[ORM\Column(length: 12)]
    #[Assert\Regex('/^[a-z0-9]{2,12}$/', message: 'Appareil invalide.')]
    public string $aircraft = '';

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    public \DateTimeImmutable $occurredAt;

    #[ORM\Column(length: 200)]
    #[Assert\NotBlank(message: 'Titre attendu.')]
    #[Assert\Length(max: 200)]
    public string $title = '';

    /** Lieu, cadre d'enquête, conditions, secours, causes : tout ce que le rapport affiche. */
    #[ORM\Column(type: Types::JSON)]
    public array $summary = [];

    /** @var list<array{procedure:string,texte:string}> */
    #[ORM\Column(type: Types::JSON)]
    public array $lessons = [];

    /** Enregistrements (paramètres, voix, commandes), tels que produits par le simulateur. */
    #[ORM\Column(type: Types::JSON)]
    public array $recorder = [];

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

    public function toArray(bool $full = false): array
    {
        $a = ['id' => $this->id, 'kind' => $this->kind, 'aircraft' => $this->aircraft, 'occurredAt' => $this->occurredAt->format(\DATE_ATOM),
            'title' => $this->title, 'summary' => $this->summary, 'lessons' => $this->lessons];

        return $full ? $a + ['recorder' => $this->recorder] : $a;
    }
}
