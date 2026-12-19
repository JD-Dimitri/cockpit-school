<?php

namespace App\Tests\Controller;

use App\Tests\LoggedInTrait;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

/** Espace administrateur : réservé à ROLE_ADMIN (visiteur 401, élève 403, administrateur 200). */
final class AdminControllerTest extends WebTestCase
{
    use LoggedInTrait;

    public function testVisiteurRefuse(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/admin/eleves');
        self::assertResponseStatusCodeSame(401);
    }

    public function testEleveRefuse(): void
    {
        $client = static::createClient();
        self::loggedIn($client);
        $client->request('GET', '/api/admin/eleves');
        self::assertResponseStatusCodeSame(403);
        $client->request('GET', '/api/me');
        self::assertFalse(json_decode((string) $client->getResponse()->getContent(), true)['admin']);
    }

    public function testAdministrateurAutorise(): void
    {
        $client = static::createClient();
        $u = self::loggedIn($client);
        $u->setRoles(['ROLE_ADMIN']);
        static::getContainer()->get(EntityManagerInterface::class)->flush();
        $client->loginUser($u);
        $client->request('GET', '/api/admin/eleves');
        self::assertResponseIsSuccessful();
        $eleves = json_decode((string) $client->getResponse()->getContent(), true)['eleves'];
        self::assertCount(1, $eleves);
        // Règle de l'auteur : e-mail, prénom, date d'inscription, et RIEN d'autre (ni progression, ni rôle, ni mot de passe).
        self::assertSame(['email', 'prenom', 'inscrit'], array_keys($eleves[0]));
        self::assertSame('eleve@example.org', $eleves[0]['email']);
        self::assertNotFalse(\DateTimeImmutable::createFromFormat(\DATE_ATOM, $eleves[0]['inscrit']));
        $client->request('GET', '/api/admin/doc');
        self::assertResponseStatusCodeSame(404);
        $client->request('GET', '/api/me');
        self::assertTrue(json_decode((string) $client->getResponse()->getContent(), true)['admin']);
    }
}
