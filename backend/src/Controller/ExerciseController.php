<?php

namespace App\Controller;

use App\Entity\ExerciseAttempt;
use App\Entity\User;
use App\Learning\ParcoursExercice;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

/**
 * Exercices des cours et corrections protégées (01/01/2027).
 * La correction, l'indice et la réponse attendue restent sur le serveur (content/exercices). Ils ne partent qu'une fois les conditions remplies,
 * et l'heure est celle du serveur : régler sa montre ou lire le code de la page n'ouvre rien.
 * Accès : ROLE_USER (security.yaml, ^/api). Chaque élève ne voit que son travail.
 */
#[Route('/api/v1/exercices')]
final class ExerciseController
{
    private const ID = '[a-z]{2,4}-[0-9]{1,3}';
    private const CHAPITRES = ['wr' => 'wronskien'];

    private ParcoursExercice $parcours;
    /** @var array<string, mixed> */
    private array $regles;

    public function __construct(
        private readonly EntityManagerInterface $em,
        #[Autowire('%kernel.project_dir%/content/exercices')] private readonly string $dir,
    ) {
        $this->regles = self::lire($dir.'/regles.json');
        $this->parcours = new ParcoursExercice($this->regles);
    }

    /** Rapport personnel : tous les exercices commencés par l'élève. */
    #[Route('', name: 'api_v1_exercices', methods: ['GET'])]
    public function liste(#[CurrentUser] User $user): JsonResponse
    {
        $l = [];
        foreach ($this->em->getRepository(ExerciseAttempt::class)->findBy(['user' => $user]) as $a) {
            if ($x = $this->exercice($a->getExercice())) {
                $l[] = $this->vue($a->getExercice(), $x, $a);
            }
        }

        return self::json(['items' => $l]);
    }

    #[Route('/{id}', name: 'api_v1_exercice', methods: ['GET'], requirements: ['id' => self::ID])]
    public function voir(string $id, #[CurrentUser] User $user): JsonResponse
    {
        if (!$x = $this->exercice($id)) {
            return self::json(['message' => 'Exercice inconnu.'], 404);
        }

        return self::json($this->vue($id, $x, $this->trouver($user, $id) ?? new ExerciseAttempt($user, $id)));
    }

    #[Route('/{id}', name: 'api_v1_exercice_geste', methods: ['POST'], requirements: ['id' => self::ID])]
    public function geste(string $id, Request $request, #[CurrentUser] User $user): JsonResponse
    {
        if (!$x = $this->exercice($id)) {
            return self::json(['message' => 'Exercice inconnu.'], 404);
        }
        if ('json' !== $request->getContentTypeFormat()) {
            return self::json(['message' => 'JSON attendu.'], 415);
        }
        $b = json_decode($request->getContent(), true, 8);
        $g = \is_array($b) ? ($b['geste'] ?? null) : null;
        if (!\is_string($g)) {
            return self::json(['message' => 'Demande illisible.'], 400);
        }
        $a = $this->trouver($user, $id) ?? new ExerciseAttempt($user, $id);
        $t = time();
        if ('repondre' === $g) {
            $r = $b['reponse'] ?? null;
            if (!self::reponseValide($r)) {
                return self::json(['message' => 'Réponse illisible.'], 422);
            }
            $ok = ParcoursExercice::juger($x, $r);
            if ($ok && !$a->reussi) {
                $a->reussi = true;
                $a->apresCorrection = $a->ouverte;
            }
            $a->tentatives = \array_slice([...$a->tentatives, ['r' => $r, 'ok' => $ok, 't' => $t]], -ExerciseAttempt::MAX_TENTATIVES);
        } elseif ('blocage' === $g) {
            $texte = $b['texte'] ?? '';
            $d = $b['difficultes'] ?? [];
            if (!\is_string($texte) || mb_strlen($texte) > ExerciseAttempt::MAX_TEXTE || !\is_array($d) || array_diff($d, ExerciseAttempt::DIFFICULTES)) {
                return self::json(['message' => 'Texte trop long ou difficulté inconnue.'], 422);
            }
            $a->blocage = $texte;
            $a->difficultes = array_values(array_unique($d));
        } elseif ('indice' === $g) {
            if (!$this->parcours->indicePermis($a->etat(), $t)) {
                return self::json(['message' => 'L\'indice n\'est pas encore disponible.'] + $this->vue($id, $x, $a), 409);
            }
            $a->indice = true;
        } else {
            $e = $this->parcours->agir($a->etat(), $g, $t);
            if (null === $e) {
                return self::json(['message' => 'Ce n\'est pas encore possible.'] + $this->vue($id, $x, $a), 409);
            }
            $a->poser($e);
        }
        $this->em->persist($a);
        $this->em->flush();

        return self::json($this->vue($id, $x, $a));
    }

    /** L'élève efface son travail sur un exercice. */
    #[Route('/{id}', name: 'api_v1_exercice_effacer', methods: ['DELETE'], requirements: ['id' => self::ID])]
    public function effacer(string $id, #[CurrentUser] User $user): JsonResponse
    {
        if ($a = $this->trouver($user, $id)) {
            $this->em->remove($a);
            $this->em->flush();
        }

        return new JsonResponse(null, 204, ['Cache-Control' => 'no-store, private']);
    }

    /** Ce que le navigateur reçoit. L'indice et la correction n'y sont que s'ils sont ouverts. */
    private function vue(string $id, array $x, ExerciseAttempt $a): array
    {
        $t = time();
        $e = $a->etat();
        $p = $this->parcours->phase($e, $t);
        $v = [
            'id' => $id, 'phase' => $p, 'reste' => max(0, ($e['fin'] ?? 0) - $t), 'prolonge' => $e['prolonge'], 'ouvrable' => $this->parcours->peutOuvrir($e, $t),
            'indicePermis' => $this->parcours->indicePermis($e, $t), 'indiceDans' => null === $e['debut'] ? null : max(0, $e['debut'] + $this->regles['indice_apres'] - $t),
            'reussi' => $e['reussi'], 'bilan' => ParcoursExercice::bilan($e, \count($a->tentatives)), 'tentatives' => $a->tentatives, 'blocage' => $a->blocage, 'difficultes' => $a->difficultes,
        ];
        if ($e['indice']) {
            $v['indice'] = $x['indice'];
        }
        if ('ouverte' === $p) {
            $v['correction'] = $x['correction'];
        }
        if (\in_array($p, ['stop', 'ouverte'], true)) {
            $v['notions'] = $x['notions'];
        }

        return $v;
    }

    private static function reponseValide(mixed $r): bool
    {
        if (\is_int($r) || \is_float($r)) {
            return true;
        }
        if (\is_string($r)) {
            return '' !== trim($r) && mb_strlen($r) <= ExerciseAttempt::MAX_TEXTE;
        }

        return \is_array($r) && array_is_list($r) && \count($r) <= 12 && [] === array_filter($r, static fn ($v) => !\is_int($v));
    }

    private function trouver(User $user, string $id): ?ExerciseAttempt
    {
        return $this->em->find(ExerciseAttempt::class, ['user' => $user->getId(), 'exercice' => $id]);
    }

    private function exercice(string $id): ?array
    {
        $c = self::CHAPITRES[strstr($id, '-', true)] ?? null;

        return $c ? (self::lire($this->dir.'/'.$c.'.json')[$id] ?? null) : null;
    }

    private static function lire(string $f): array
    {
        return json_decode((string) file_get_contents($f), true, 16, \JSON_THROW_ON_ERROR);
    }

    private static function json(array $d, int $s = 200): JsonResponse
    {
        return new JsonResponse($d, $s, ['Cache-Control' => 'no-store, private']);
    }
}
