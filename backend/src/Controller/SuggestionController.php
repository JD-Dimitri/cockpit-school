<?php

namespace App\Controller;

use App\Entity\Suggestion;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\RateLimiter\RateLimiterFactory;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Validator\Validator\ValidatorInterface;

/**
 * Espace suggestions (22/12/2026). Envoi ouvert à tous (prénom + e-mail + message), limité contre les robots ;
 * lecture réservée à l'administrateur (access_control ^/api/admin).
 */
final class SuggestionController extends AbstractController
{
    #[Route('/api/suggestions', name: 'api_suggestion_new', methods: ['POST'])]
    public function nouvelle(
        Request $request,
        ValidatorInterface $validator,
        EntityManagerInterface $em,
        #[Autowire(service: 'limiter.suggestion')] RateLimiterFactory $limiter,
    ): JsonResponse {
        if (!$limiter->create($request->getClientIp() ?? 'anon')->consume()->isAccepted()) {
            return $this->json(['message' => 'Trop de suggestions envoyées. Réessayez plus tard.'], Response::HTTP_TOO_MANY_REQUESTS);
        }
        if ('json' !== $request->getContentTypeFormat()) {
            return $this->json(['message' => 'Format attendu : application/json.'], Response::HTTP_UNSUPPORTED_MEDIA_TYPE);
        }
        $b = json_decode($request->getContent(), true);
        if (!\is_array($b)) {
            return $this->json(['message' => 'Requête invalide.'], Response::HTTP_BAD_REQUEST);
        }
        $s = new Suggestion();
        $s->prenom = trim((string) ($b['prenom'] ?? ''));
        $s->email = trim((string) ($b['email'] ?? ''));
        $s->nature = (string) ($b['nature'] ?? 'Autre');
        $s->message = trim((string) ($b['message'] ?? ''));
        $errors = $validator->validate($s);
        if (\count($errors) > 0) {
            return $this->json(['message' => $errors[0]->getMessage()], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
        $em->persist($s);
        $em->flush();

        return $this->json(['message' => 'Merci, suggestion reçue.'], Response::HTTP_CREATED);
    }

    #[Route('/api/admin/suggestions', name: 'api_admin_suggestions', methods: ['GET'])]
    public function liste(EntityManagerInterface $em): JsonResponse
    {
        $l = $em->getRepository(Suggestion::class)->findBy([], ['createdAt' => 'DESC'], 500);

        return $this->json(['suggestions' => array_map(static fn (Suggestion $s) => $s->toArray(), $l)]);
    }
}
