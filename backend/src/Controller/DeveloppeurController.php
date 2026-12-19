<?php

namespace App\Controller;

use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

/**
 * Espace Développeur (19/12/2026) : documentation pédagogique « Comment ce projet a été réalisé ? », auparavant dans l'espace Admin.
 * Ouverte à tout compte connecté (access_control ^/api → ROLE_USER) ; un visiteur reçoit 401.
 */
final class DeveloppeurController
{
    public function __construct(
        #[Autowire('%kernel.project_dir%/content/developpeur')] private readonly string $dir,
    ) {
    }

    #[Route('/api/developpeur/doc', name: 'api_developpeur_doc', methods: ['GET'])]
    public function doc(): JsonResponse
    {
        $html = file_get_contents($this->dir.'/realisation.html');

        return new JsonResponse(['title' => 'Comment ce projet a été réalisé ?', 'html' => $html]);
    }
}
