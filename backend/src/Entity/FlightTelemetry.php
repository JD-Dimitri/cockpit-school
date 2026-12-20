<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

/** Bloc d'enregistrement (environ une minute), compressé et figé, avec son empreinte. Jamais une ligne par image. */
#[ORM\Entity]
#[ORM\Table(name: 'flight_telemetry')]
class FlightTelemetry
{
    #[ORM\Column(type: Types::BLOB, length: 16777215)]
    private mixed $payload;

    #[ORM\Column(length: 64)]
    private string $sha256;

    public function __construct(
        #[ORM\Id]
        #[ORM\ManyToOne(targetEntity: User::class)]
        #[ORM\JoinColumn(name: 'user_id', nullable: false, onDelete: 'CASCADE')]
        private User $user,
        #[ORM\Id]
        #[ORM\Column(length: 36)]
        private string $flightId,
        #[ORM\Id]
        #[ORM\Column(name: 'block_no')]
        private int $block,
        string $json,
    ) {
        $this->payload = (string) gzencode($json, 6);
        $this->sha256 = hash('sha256', $json);
    }

    public function toArray(): array
    {
        $p = \is_resource($this->payload) ? (string) stream_get_contents($this->payload, -1, 0) : $this->payload;
        $json = (string) gzdecode($p);

        return ['block' => $this->block, 'sha256' => $this->sha256, 'intact' => hash_equals($this->sha256, hash('sha256', $json)), 'data' => json_decode($json, true)];
    }
}
