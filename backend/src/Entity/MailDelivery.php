<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;

/** Suivi d'un envoi. « accepte » veut dire : pris en charge par le serveur de messagerie, pas « reçu par le destinataire ». */
#[ORM\Entity]
#[ORM\Table(name: 'mail_delivery')]
#[ORM\Index(name: 'idx_mail_user_date', columns: ['user_id', 'created_at'])]
class MailDelivery
{
    #[ORM\Column(length: 36)]
    public string $reportId = '';

    #[ORM\Column(length: 180)]
    public string $recipient = '';

    #[ORM\Column(length: 10)]
    public string $status = 'attente';

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    public \DateTimeImmutable $createdAt;

    public function __construct(
        #[ORM\Id]
        #[ORM\ManyToOne(targetEntity: User::class)]
        #[ORM\JoinColumn(name: 'user_id', nullable: false, onDelete: 'CASCADE')]
        private User $user,
        #[ORM\Id]
        #[ORM\Column(length: 36)]
        private string $id,
    ) {
        $this->createdAt = new \DateTimeImmutable();
    }

    public function toArray(): array
    {
        return ['id' => $this->id, 'reportId' => $this->reportId, 'recipient' => $this->recipient, 'status' => $this->status, 'createdAt' => $this->createdAt->format(\DATE_ATOM)];
    }
}
