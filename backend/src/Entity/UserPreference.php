<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

/** Préférences d'un compte : réglages audio (« audio »), profil pilote (« profil »). Jamais de photographie ni de secret. */
#[ORM\Entity]
#[ORM\Table(name: 'user_preference')]
class UserPreference
{
    public const KEYS = ['audio', 'profil'];

    /** @var array<string, mixed> */
    #[ORM\Column(type: Types::JSON)]
    public array $data = [];

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    public \DateTimeImmutable $updatedAt;

    public function __construct(
        #[ORM\Id]
        #[ORM\ManyToOne(targetEntity: User::class)]
        #[ORM\JoinColumn(name: 'user_id', nullable: false, onDelete: 'CASCADE')]
        private User $user,
        #[ORM\Id]
        #[ORM\Column(length: 16)]
        private string $ref,
    ) {
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function getRef(): string
    {
        return $this->ref;
    }
}
