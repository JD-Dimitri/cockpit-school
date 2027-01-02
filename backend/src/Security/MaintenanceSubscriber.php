<?php

namespace App\Security;

use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\KernelEvents;

/**
 * Site en maintenance : le serveur lui-même refuse l'API (503) à tout le monde, sauf aux administrateurs. La page affichée par
 * le navigateur n'est donc pas la seule protection. Restent ouverts : l'état de maintenance, et la connexion, pour que l'administrateur
 * puisse entrer et rouvrir le site.
 */
final class MaintenanceSubscriber implements EventSubscriberInterface
{
    private const OUVERTS = '#^/api/(health|maintenance|me|login|logout)$#';

    public function __construct(private readonly EtatMaintenance $etat, private readonly Security $security)
    {
    }

    public static function getSubscribedEvents(): array
    {
        // après le pare-feu (priorité 8) : l'utilisateur est connu
        return [KernelEvents::REQUEST => ['onRequest', 4]];
    }

    public function onRequest(RequestEvent $event): void
    {
        $path = $event->getRequest()->getPathInfo();
        if (!$event->isMainRequest() || !str_starts_with($path, '/api') || preg_match(self::OUVERTS, $path)) {
            return;
        }
        $e = $this->etat->lire();
        if (!$e['active'] || ($this->security->getUser() && $this->security->isGranted('ROLE_ADMIN'))) {
            return;
        }
        $event->setResponse(new JsonResponse(
            ['error' => 'maintenance', 'message' => 'Le site est en maintenance.', 'maintenance' => $e],
            JsonResponse::HTTP_SERVICE_UNAVAILABLE,
            ['Retry-After' => '300', 'Cache-Control' => 'no-store'],
        ));
    }
}
