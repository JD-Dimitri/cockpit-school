<?php

namespace App\Tests\Controller;

use App\Security\EtatMaintenance;
use App\Tests\LoggedInTrait;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

/** Maintenance : seul l'administrateur ferme et rouvre ; fermé, tout le reste de l'API répond 503, sauf pour lui. */
final class MaintenanceControllerTest extends WebTestCase
{
    use LoggedInTrait;

    protected function tearDown(): void
    {
        @unlink(\dirname(__DIR__, 2).'/var/maintenance.json');
        parent::tearDown();
    }

    private static function admin(KernelBrowser $c): void
    {
        $u = self::loggedIn($c);
        $u->setRoles(['ROLE_ADMIN']);
        static::getContainer()->get(EntityManagerInterface::class)->flush();
        $c->loginUser($u);
    }

    private static function etat(KernelBrowser $c): array
    {
        return json_decode((string) $c->getResponse()->getContent(), true);
    }

    public function testOuvertParDefautEtEtatPublic(): void
    {
        $c = static::createClient();
        $c->request('GET', '/api/maintenance');
        self::assertResponseIsSuccessful();
        self::assertSame(['active' => false, 'message' => '', 'retour' => null, 'depuis' => null], self::etat($c));
    }

    public function testReserveAdministrateur(): void
    {
        $c = static::createClient();
        $c->jsonRequest('POST', '/api/admin/maintenance', ['active' => true]);
        self::assertResponseStatusCodeSame(401);
        self::loggedIn($c);
        $c->jsonRequest('POST', '/api/admin/maintenance', ['active' => true]);
        self::assertResponseStatusCodeSame(403);
        $c->request('GET', '/api/maintenance');
        self::assertFalse(self::etat($c)['active']);
    }

    public function testFermerPuisRouvrir(): void
    {
        $c = static::createClient();
        self::admin($c);
        $c->jsonRequest('POST', '/api/admin/maintenance', ['active' => true, 'message' => ' Nouveaux vols. ', 'retour' => '2027-02-01T18:00:00+01:00']);
        self::assertResponseIsSuccessful();
        $c->request('GET', '/api/maintenance');
        $e = self::etat($c);
        self::assertTrue($e['active']);
        self::assertSame('Nouveaux vols.', $e['message']);
        self::assertSame('2027-02-01T18:00:00+01:00', $e['retour']);
        self::assertNotNull($e['depuis']);
        $c->request('GET', '/api/admin/eleves');
        self::assertResponseIsSuccessful();
        $c->jsonRequest('POST', '/api/admin/maintenance', ['active' => false]);
        self::assertFalse(self::etat($c)['active']);
    }

    public function testEleveEtVisiteurBloquesPendantLaMaintenance(): void
    {
        $c = static::createClient();
        self::loggedIn($c);
        static::getContainer()->get(EtatMaintenance::class)->fermer('', null);
        $c->request('GET', '/api/moteur');
        self::assertResponseStatusCodeSame(503);
        self::assertResponseHasHeader('Retry-After');
        self::assertSame('maintenance', self::etat($c)['error']);
        $c->request('GET', '/api/me');
        self::assertResponseIsSuccessful();
        $c->request('GET', '/api/health');
        self::assertResponseIsSuccessful();
    }

    public function testDemandesInvalides(): void
    {
        $c = static::createClient();
        self::admin($c);
        foreach ([[], ['active' => 'oui'], ['active' => true, 'message' => str_repeat('a', 301)], ['active' => true, 'retour' => 'pas une date']] as $d) {
            $c->jsonRequest('POST', '/api/admin/maintenance', $d);
            self::assertResponseStatusCodeSame(422);
        }
        $c->request('POST', '/api/admin/maintenance', ['active' => '1']);
        self::assertResponseStatusCodeSame(415);
        $c->request('GET', '/api/maintenance');
        self::assertFalse(self::etat($c)['active']);
    }
}
