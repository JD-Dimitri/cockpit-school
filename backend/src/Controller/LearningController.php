<?php

namespace App\Controller;

use App\Entity\LearningNote;
use App\Entity\LearningProgress;
use App\Entity\User;
use App\Entity\UserPreference;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;
use Symfony\Component\Validator\Validator\ValidatorInterface;

/**
 * Notes et progression des cours, propres à chaque compte (API versionnée, 19/12/2026).
 * Accès : ROLE_USER (security.yaml, ^/api). Toute lecture ou écriture part de l'utilisateur connecté : l'identité n'est jamais lue
 * dans la requête, et la note d'un autre compte répond 404, comme une note inexistante.
 * Les textes sont rendus tels quels en JSON ; l'interface les affiche comme du texte, jamais comme du HTML.
 */
#[Route('/api/v1')]
final class LearningController
{
    private const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
    private const MAX_NOTES = 2000;
    private const MAX_REFS = 1000;

    public function __construct(private readonly EntityManagerInterface $em, private readonly ValidatorInterface $validator)
    {
    }

    #[Route('/notes', name: 'api_v1_notes', methods: ['GET'])]
    public function notes(#[CurrentUser] User $user): JsonResponse
    {
        $l = $this->em->getRepository(LearningNote::class)->findBy(['user' => $user], ['updatedAt' => 'DESC']);

        return self::json(['items' => array_map(static fn (LearningNote $n) => $n->toArray(), $l)]);
    }

    #[Route('/notes/{id}', name: 'api_v1_note_put', methods: ['PUT'], requirements: ['id' => self::UUID])]
    public function putNote(string $id, Request $request, #[CurrentUser] User $user): JsonResponse
    {
        $b = self::body($request);
        if ($b instanceof JsonResponse) {
            return $b;
        }
        $note = $this->em->find(LearningNote::class, ['user' => $user->getId(), 'id' => $id]);
        $new = null === $note;
        if ($new) {
            if ($this->em->getRepository(LearningNote::class)->count(['user' => $user]) >= self::MAX_NOTES) {
                return self::json(['message' => 'Nombre maximal de notes atteint.'], Response::HTTP_UNPROCESSABLE_ENTITY);
            }
            $note = new LearningNote($user, $id);
        } elseif ((int) ($b['version'] ?? -1) !== $note->getVersion()) {
            // modifiée depuis un autre appareil : rien n'est écrasé, l'interface garde les deux textes
            return self::json(['message' => 'Note modifiée ailleurs.', 'note' => $note->toArray()], Response::HTTP_CONFLICT);
        }
        foreach (['course', 'chapter', 'text'] as $k) {
            if (!\is_string($b[$k] ?? null)) {
                return self::json(['message' => "Champ « $k » attendu."], Response::HTTP_UNPROCESSABLE_ENTITY);
            }
            $note->$k = $b[$k];
        }
        $note->concept = \is_string($b['concept'] ?? null) ? $b['concept'] : null;
        $note->anchor = \is_string($b['anchor'] ?? null) ? $b['anchor'] : null;
        if ($e = $this->invalid($note)) {
            return $e;
        }
        $note->touch();
        $this->em->persist($note);
        $this->em->flush();

        return self::json($note->toArray(), $new ? Response::HTTP_CREATED : Response::HTTP_OK);
    }

    #[Route('/notes/{id}', name: 'api_v1_note_delete', methods: ['DELETE'], requirements: ['id' => self::UUID])]
    public function deleteNote(string $id, #[CurrentUser] User $user): JsonResponse
    {
        $note = $this->em->find(LearningNote::class, ['user' => $user->getId(), 'id' => $id]);
        if (null === $note) {
            return self::json(['message' => 'Note introuvable.'], Response::HTTP_NOT_FOUND);
        }
        $this->em->remove($note);
        $this->em->flush();

        return new JsonResponse(null, Response::HTTP_NO_CONTENT, self::PRIVATE_HEADERS);
    }

    #[Route('/progress', name: 'api_v1_progress', methods: ['GET'])]
    public function progress(#[CurrentUser] User $user): JsonResponse
    {
        $l = $this->em->getRepository(LearningProgress::class)->findBy(['user' => $user], ['lastReadAt' => 'DESC']);

        return self::json(['items' => array_map(static fn (LearningProgress $p) => $p->toArray(), $l)]);
    }

    #[Route('/progress/{ref}', name: 'api_v1_progress_put', methods: ['PUT'], requirements: ['ref' => '(?:[nx]:)?[a-z0-9-]{1,40}'])]
    public function putProgress(string $ref, Request $request, #[CurrentUser] User $user): JsonResponse
    {
        $b = self::body($request);
        if ($b instanceof JsonResponse) {
            return $b;
        }
        $p = $this->em->find(LearningProgress::class, ['user' => $user->getId(), 'ref' => $ref]);
        $new = null === $p;
        if ($new) {
            if ($this->em->getRepository(LearningProgress::class)->count(['user' => $user]) >= self::MAX_REFS) {
                return self::json(['message' => 'Trop d\'éléments suivis.'], Response::HTTP_UNPROCESSABLE_ENTITY);
            }
            $p = new LearningProgress($user, $ref);
        }
        $p->read = true === ($b['read'] ?? false);
        $p->favorite = true === ($b['favorite'] ?? false);
        // deux appareils : un compteur ne recule jamais ; pour un exercice, « best » est la série en cours, qui repart de zéro après une erreur
        $p->attempts = max($p->attempts, (int) ($b['attempts'] ?? 0));
        $p->best = str_starts_with($ref, 'x:') ? (int) ($b['best'] ?? 0) : max($p->best, (int) ($b['best'] ?? 0));
        $p->total = (int) ($b['total'] ?? 0);
        $p->status = \is_string($b['status'] ?? null) ? $b['status'] : null;
        $p->errors = self::errors($b['errors'] ?? []);
        try {
            $at = new \DateTimeImmutable(\is_string($b['lastReadAt'] ?? null) ? $b['lastReadAt'] : 'now');
            $p->lastReadAt = min($at, new \DateTimeImmutable('+5 minutes'));
        } catch (\Exception) {
            return self::json(['message' => 'Date invalide.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
        if ($e = $this->invalid($p)) {
            return $e;
        }
        $this->em->persist($p);
        $this->em->flush();

        return self::json($p->toArray(), $new ? Response::HTTP_CREATED : Response::HTTP_OK);
    }

    private const PRIVATE_HEADERS = ['Cache-Control' => 'no-store, private'];

    #[Route('/preferences/{ref}', name: 'api_v1_preference', methods: ['GET'], requirements: ['ref' => 'audio|profil'])]
    public function preference(string $ref, #[CurrentUser] User $user): JsonResponse
    {
        $p = $this->em->find(UserPreference::class, ['user' => $user->getId(), 'ref' => $ref]);

        return self::json(['ref' => $ref, 'data' => $p?->data]);
    }

    #[Route('/preferences/{ref}', name: 'api_v1_preference_put', methods: ['PUT'], requirements: ['ref' => 'audio|profil'])]
    public function putPreference(string $ref, Request $request, #[CurrentUser] User $user): JsonResponse
    {
        $b = self::body($request);
        if ($b instanceof JsonResponse) {
            return $b;
        }
        $d = $b['data'] ?? null;
        if (!\is_array($d) || \strlen((string) json_encode($d)) > 8192) {
            return self::json(['message' => 'Préférences invalides.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
        $p = $this->em->find(UserPreference::class, ['user' => $user->getId(), 'ref' => $ref]) ?? new UserPreference($user, $ref);
        $p->data = $d;
        $p->updatedAt = new \DateTimeImmutable();
        $this->em->persist($p);
        $this->em->flush();

        return self::json(['ref' => $ref, 'data' => $p->data]);
    }

    private static function json(array $d, int $s = 200): JsonResponse
    {
        return new JsonResponse($d, $s, self::PRIVATE_HEADERS);
    }

    /** JSON seulement (même règle que les comptes : un formulaire d'un autre site est refusé). */
    private static function body(Request $r): array|JsonResponse
    {
        if ('json' !== $r->getContentTypeFormat()) {
            return self::json(['message' => 'Format attendu : application/json.'], Response::HTTP_UNSUPPORTED_MEDIA_TYPE);
        }
        if (\strlen($r->getContent()) > 65536) {
            return self::json(['message' => 'Requête trop longue.'], Response::HTTP_REQUEST_ENTITY_TOO_LARGE);
        }
        $b = json_decode($r->getContent(), true);

        return \is_array($b) ? $b : self::json(['message' => 'Requête invalide.'], Response::HTTP_BAD_REQUEST);
    }

    private function invalid(object $o): ?JsonResponse
    {
        $e = $this->validator->validate($o);

        return \count($e) > 0 ? self::json(['message' => (string) $e[0]->getMessage()], Response::HTTP_UNPROCESSABLE_ENTITY) : null;
    }

    private static function errors(mixed $l): array
    {
        $o = [];
        foreach (\is_array($l) ? \array_slice($l, 0, 20) : [] as $x) {
            if (!\is_array($x)) {
                continue;
            }
            $y = [];
            foreach (['q', 'r', 'ok', 'at'] as $k) {
                $y[$k] = mb_substr(\is_scalar($x[$k] ?? null) ? (string) $x[$k] : '', 0, 400);
            }
            $o[] = $y;
        }

        return $o;
    }
}
