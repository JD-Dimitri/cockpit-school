<?php

namespace App\Controller;

use App\Repository\UserRepository;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

/**
 * Espace administrateur. Réservé à ROLE_ADMIN par security.yaml (access_control ^/api/admin) :
 * un élève connecté reçoit 403, un visiteur 401.
 *
 * Règle de l'auteur (19/12/2026) : l'administrateur ne contrôle pas le travail des élèves. Cette API ne renvoie donc QUE
 * l'e-mail, le prénom (ou pseudonyme) et la date d'inscription ; jamais la progression, les notes ni les résultats.
 */
final class AdminController
{
    #[Route('/api/admin/eleves', name: 'api_admin_eleves', methods: ['GET'])]
    public function eleves(UserRepository $users): JsonResponse
    {
        return new JsonResponse(['eleves' => $users->inscrits()]);
    }
}
