<?php

namespace App\Security;

use Symfony\Component\DependencyInjection\Attribute\Autowire;

/**
 * État « site en maintenance » (demande de l'auteur, 02/01/2027).
 * Un petit fichier dans var/, et non la base : la page reste affichable pendant une migration ou une panne de la base.
 * Fichier absent : site ouvert. Fichier illisible : site fermé, pour ne jamais rouvrir par erreur pendant des travaux.
 */
final class EtatMaintenance
{
    public function __construct(
        #[Autowire('%kernel.project_dir%/var/maintenance.json')] private readonly string $fichier,
    ) {
    }

    /** @return array{active: bool, message: string, retour: ?string, depuis: ?string} */
    public function lire(): array
    {
        $vide = ['active' => false, 'message' => '', 'retour' => null, 'depuis' => null];
        if (!is_file($this->fichier)) {
            return $vide;
        }
        $d = json_decode((string) @file_get_contents($this->fichier), true);
        if (!\is_array($d)) {
            return ['active' => true] + $vide;
        }

        return [
            'active' => true === ($d['active'] ?? null),
            'message' => \is_string($d['message'] ?? null) ? $d['message'] : '',
            'retour' => \is_string($d['retour'] ?? null) ? $d['retour'] : null,
            'depuis' => \is_string($d['depuis'] ?? null) ? $d['depuis'] : null,
        ];
    }

    public function active(): bool
    {
        return $this->lire()['active'];
    }

    public function fermer(string $message, ?\DateTimeImmutable $retour): void
    {
        $avant = $this->lire();
        $this->ecrire([
            'active' => true,
            'message' => $message,
            'retour' => $retour?->format(\DATE_ATOM),
            'depuis' => $avant['active'] && $avant['depuis'] ? $avant['depuis'] : (new \DateTimeImmutable())->format(\DATE_ATOM),
        ]);
    }

    public function rouvrir(): void
    {
        if (is_file($this->fichier) && !@unlink($this->fichier)) {
            throw new \RuntimeException('Le fichier de maintenance ne peut pas être supprimé.');
        }
    }

    /** Écriture en deux temps : un visiteur ne lit jamais un fichier à moitié écrit. */
    private function ecrire(array $d): void
    {
        $dossier = \dirname($this->fichier);
        if (!is_dir($dossier) && !@mkdir($dossier, 0775, true) && !is_dir($dossier)) {
            throw new \RuntimeException('Le dossier de maintenance ne peut pas être créé.');
        }
        $tmp = $this->fichier.'.'.bin2hex(random_bytes(4));
        if (false === @file_put_contents($tmp, json_encode($d, \JSON_THROW_ON_ERROR | \JSON_UNESCAPED_UNICODE)) || !@rename($tmp, $this->fichier)) {
            @unlink($tmp);
            throw new \RuntimeException('L\'état de maintenance ne peut pas être écrit.');
        }
    }
}
