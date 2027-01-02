<?php

namespace App\Controller;

use App\Security\EtatMaintenance;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

/** Maintenance du site (02/01/2027) : état public en lecture, changement réservé à ROLE_ADMIN (access_control ^/api/admin). */
final class MaintenanceController
{
    public function __construct(private readonly EtatMaintenance $etat)
    {
    }

    #[Route('/api/maintenance', name: 'api_maintenance', methods: ['GET'])]
    public function lire(): JsonResponse
    {
        return new JsonResponse($this->etat->lire(), 200, ['Cache-Control' => 'no-store']);
    }

    #[Route('/api/admin/maintenance', name: 'api_admin_maintenance', methods: ['POST'])]
    public function changer(Request $r): JsonResponse
    {
        // JSON exigé : un formulaire posé sur un autre site ne peut pas envoyer ce type de contenu
        if ('json' !== $r->getContentTypeFormat()) {
            return new JsonResponse(['message' => 'Requête refusée.'], 415);
        }
        $d = json_decode($r->getContent(), true);
        if (!\is_array($d) || !\is_bool($d['active'] ?? null)) {
            return new JsonResponse(['message' => 'Indiquez si le site doit être fermé ou rouvert.'], 422);
        }
        try {
            if (!$d['active']) {
                $this->etat->rouvrir();

                return new JsonResponse($this->etat->lire());
            }
            $message = \is_string($d['message'] ?? null) ? trim($d['message']) : '';
            if (mb_strlen($message) > 300) {
                return new JsonResponse(['message' => 'Le message est limité à 300 caractères.'], 422);
            }
            $retour = null;
            if (\is_string($d['retour'] ?? null) && '' !== $d['retour']) {
                try {
                    $retour = new \DateTimeImmutable($d['retour']);
                } catch (\Exception) {
                    return new JsonResponse(['message' => 'La date de retour n\'est pas lisible.'], 422);
                }
            }
            $this->etat->fermer($message, $retour);
        } catch (\RuntimeException $e) {
            return new JsonResponse(['message' => $e->getMessage()], 500);
        }

        return new JsonResponse($this->etat->lire());
    }
}
