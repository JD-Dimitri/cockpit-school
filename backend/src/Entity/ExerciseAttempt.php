<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

/**
 * Travail d'un élève sur un exercice : temps, réponses, indice, correction, et ce qui le bloque.
 * Données privées : lues seulement par leur auteur (ExerciseController), jamais par l'administrateur, jamais publiées. Effacées avec le compte.
 */
#[ORM\Entity]
#[ORM\Table(name: 'exercise_attempt')]
class ExerciseAttempt
{
    public const MAX_TEXTE = 4000;
    public const MAX_TENTATIVES = 60;
    public const DIFFICULTES = ['histoire', 'concept', 'calcul', 'methode', 'logique', 'physique', 'application', 'figure', 'prerequis'];

    #[ORM\Column(nullable: true)]
    public ?int $debut = null;

    #[ORM\Column(nullable: true)]
    public ?int $fin = null;

    #[ORM\Column]
    public bool $prolonge = false;

    #[ORM\Column]
    public bool $suite = false;

    #[ORM\Column]
    public bool $ouverte = false;

    #[ORM\Column]
    public bool $reussi = false;

    #[ORM\Column]
    public bool $indice = false;

    /** La réussite est venue après la lecture de la correction. */
    #[ORM\Column]
    public bool $apresCorrection = false;

    /** @var list<array{r: mixed, ok: ?bool, t: int}> */
    #[ORM\Column(type: Types::JSON)]
    public array $tentatives = [];

    /** @var list<string> */
    #[ORM\Column(type: Types::JSON)]
    public array $difficultes = [];

    #[ORM\Column(type: Types::TEXT)]
    public string $blocage = '';

    public function __construct(
        #[ORM\Id]
        #[ORM\ManyToOne(targetEntity: User::class)]
        #[ORM\JoinColumn(name: 'user_id', nullable: false, onDelete: 'CASCADE')]
        private User $user,
        #[ORM\Id]
        #[ORM\Column(length: 40)]
        private string $exercice,
    ) {
    }

    public function getExercice(): string
    {
        return $this->exercice;
    }

    /** @return array{debut: ?int, fin: ?int, prolonge: bool, suite: bool, ouverte: bool, reussi: bool, indice: bool, apresCorrection: bool} */
    public function etat(): array
    {
        return ['debut' => $this->debut, 'fin' => $this->fin, 'prolonge' => $this->prolonge, 'suite' => $this->suite, 'ouverte' => $this->ouverte, 'reussi' => $this->reussi, 'indice' => $this->indice, 'apresCorrection' => $this->apresCorrection];
    }

    public function poser(array $e): void
    {
        foreach (['debut', 'fin', 'prolonge', 'suite', 'ouverte'] as $k) {
            $this->$k = $e[$k];
        }
    }
}
