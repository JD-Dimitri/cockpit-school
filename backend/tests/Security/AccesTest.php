<?php

namespace App\Tests\Security;

use App\Tests\LoggedInTrait;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

/** Audit de sécurité du 27/12/2026 (PR 5) : accès, cache des données réservées, paramètres du trafic. */
final class AccesTest extends WebTestCase
{
    use LoggedInTrait;

    /** Une adresse qui commence comme une adresse publique (« /api/me… ») n'est pas publique pour autant. */
    public function testAdressesPubliquesExactes(): void
    {
        $client = static::createClient();
        foreach (['/api/meteo', '/api/healthy', '/api/loginx', '/api/registre', '/api/password/autre', '/api/data', '/api/data/academy', '/api/moteur', '/api/v1/flights', '/api/admin/eleves', '/api/developpeur/doc'] as $u) {
            $client->request('GET', $u);
            self::assertResponseStatusCodeSame(401, $u);
        }
        $client->request('GET', '/api/health');
        self::assertResponseIsSuccessful();
    }

    public function testEleveSansAccesAdministrateur(): void
    {
        $client = static::createClient();
        self::loggedIn($client);
        foreach (['/api/admin/eleves', '/api/admin/suggestions', '/api/developpeur/doc', '/api/developpeur/cours'] as $u) {
            $client->request('GET', $u);
            self::assertResponseStatusCodeSame(403, $u);
        }
    }

    public function testDonneesReserveesHorsCachePartage(): void
    {
        $client = static::createClient();
        self::loggedIn($client);
        $client->request('GET', '/api/data/academy');
        self::assertResponseIsSuccessful();
        $c = (string) $client->getResponse()->headers->get('Cache-Control');
        self::assertStringContainsString('private', $c);
        self::assertStringNotContainsString('public', $c);
    }

    /** Une source inconnue est ignorée : elle ne casse pas la clé de cache et n'est pas renvoyée. */
    public function testSourcesDeTraficInconnues(): void
    {
        $client = static::createClient();
        self::loggedIn($client);
        $client->request('GET', '/api/trafic', ['latmin' => '48', 'lonmin' => '1', 'latmax' => '49', 'lonmax' => '3', 'sources' => '{x}:/@,<script>']);
        self::assertResponseIsSuccessful();
        self::assertSame([], json_decode((string) $client->getResponse()->getContent(), true)['sources']);
    }
}
