<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;

/**
 * Espace suggestions (demande de l'auteur, 22/12/2026) : ce qu'il faut améliorer, ajouter ou supprimer.
 * On demande le prénom et l'e-mail, rien de plus. Aucune note, aucun lien avec la progression de l'élève.
 */
#[ORM\Entity]
#[ORM\Table(name: 'suggestion')]
#[ORM\Index(name: 'idx_suggestion_date', columns: ['created_at'])]
class Suggestion
{
    public const NATURES = ['Améliorer', 'Ajouter', 'Supprimer', 'Signaler un problème', 'Demande d\'éclaircissement', 'Autre'];

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 60)]
    #[Assert\NotBlank(message: 'Le prénom est obligatoire.')]
    #[Assert\Length(max: 60)]
    public string $prenom = '';

    #[ORM\Column(length: 180)]
    #[Assert\NotBlank(message: 'L\'e-mail est obligatoire.')]
    #[Assert\Email(message: 'Adresse e-mail invalide.')]
    #[Assert\Length(max: 180)]
    public string $email = '';

    #[ORM\Column(length: 30)]
    #[Assert\Choice(choices: self::NATURES, message: 'Nature de la suggestion inconnue.')]
    public string $nature = 'Autre';

    #[ORM\Column(type: Types::TEXT)]
    #[Assert\NotBlank(message: 'Le message est vide.')]
    #[Assert\Length(max: 2000, maxMessage: 'Message trop long (2 000 caractères au plus).')]
    public string $message = '';

    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    public \DateTimeImmutable $createdAt;

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
    }

    public function toArray(): array
    {
        return ['prenom' => $this->prenom, 'email' => $this->email, 'nature' => $this->nature, 'message' => $this->message, 'date' => $this->createdAt->format(\DATE_ATOM)];
    }
}
