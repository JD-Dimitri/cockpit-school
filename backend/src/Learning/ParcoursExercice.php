<?php

namespace App\Learning;

/**
 * Règle d'ouverture d'une correction (consigne de l'auteur du 31/12/2026, docs/pro/CONSIGNE_STRUCTURE_DES_COURS.md).
 * Calcul pur, sans base ni horloge : le serveur donne l'heure. Les durées et les choix encore ouverts sont dans content/exercices/regles.json.
 *
 * Phases : ferme (rien de commencé), essai (compte à rebours), attente (premier temps fini sans rallonge), choix (correction ou suite),
 * suite (cinq minutes de plus), stop (notions à revoir), ouverte (correction demandée, ou exercice réussi).
 */
final class ParcoursExercice
{
    /**
     * @param array{essai: int, prolongation: int, suite: int, indice_apres: int, correction_apres_reussite: bool, correction_apres_stop: bool, sans_prolongation: string} $regles
     */
    public function __construct(private readonly array $regles)
    {
    }

    /** @param array{debut: ?int, fin: ?int, prolonge: bool, suite: bool, ouverte: bool, reussi: bool} $e instants en secondes */
    public function phase(array $e, int $t): string
    {
        if ($e['ouverte'] || ($e['reussi'] && $this->regles['correction_apres_reussite'])) {
            return 'ouverte';
        }
        if (null === $e['debut'] || null === $e['fin']) {
            return 'ferme';
        }
        if ($t < $e['fin']) {
            return $e['suite'] ? 'suite' : 'essai';
        }
        if ($e['suite']) {
            return 'stop';
        }

        return $e['prolonge'] || 'choix' === $this->regles['sans_prolongation'] ? 'choix' : 'attente';
    }

    /** L'élève peut-il demander la correction maintenant ? */
    public function peutOuvrir(array $e, int $t): bool
    {
        return match ($this->phase($e, $t)) {
            'choix', 'ouverte' => true,
            'stop' => $this->regles['correction_apres_stop'],
            default => false,
        };
    }

    public function indicePermis(array $e, int $t): bool
    {
        return null !== $e['debut'] && $t >= $e['debut'] + $this->regles['indice_apres'];
    }

    /** Applique un geste de l'élève ; null si ce geste n'est pas permis à cet instant. */
    public function agir(array $e, string $geste, int $t): ?array
    {
        $p = $this->phase($e, $t);
        switch ($geste) {
            case 'commencer':
                return 'ferme' === $p ? ['debut' => $t, 'fin' => $t + $this->regles['essai']] + $e : null;
            case 'prolonger':
                return \in_array($p, ['essai', 'attente', 'choix'], true) && !$e['prolonge'] ? ['prolonge' => true, 'fin' => max($t, $e['fin']) + $this->regles['prolongation']] + $e : null;
            case 'continuer':
                return 'choix' === $p ? ['suite' => true, 'fin' => $t + $this->regles['suite']] + $e : null;
            case 'correction':
                return $this->peutOuvrir($e, $t) ? ['ouverte' => true] + $e : null;
            default:
                return null;
        }
    }

    /** Réponse de l'élève : true, false, ou null quand elle ne se vérifie pas automatiquement (démonstration). */
    public static function juger(array $exo, mixed $r): ?bool
    {
        if ('nombre' === $exo['type']) {
            return (\is_int($r) || \is_float($r)) && abs($r - $exo['attendu']) <= $exo['tolerance'];
        }
        if ('choix' === $exo['type']) {
            if (!\is_array($r)) {
                return false;
            }
            $r = array_values(array_unique($r));
            sort($r);

            return $r === $exo['attendu'];
        }

        return null;
    }

    /** Résultat affiché à l'élève. Lire une correction n'est jamais compté comme une réussite. */
    public static function bilan(array $e, int $tentatives): string
    {
        if ($e['reussi']) {
            return $e['apresCorrection'] ? 'apres-correction' : ($e['indice'] ? 'apres-indice' : 'autonome');
        }

        return $e['ouverte'] ? 'non-maitrise' : (null !== $e['debut'] || $tentatives > 0 ? 'interrompu' : 'non-commence');
    }
}
