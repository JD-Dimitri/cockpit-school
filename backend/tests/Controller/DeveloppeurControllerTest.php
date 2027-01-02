<?php

namespace App\Tests\Controller;

use App\Tests\LoggedInTrait;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

/** Admin → Documentation : visiteur 401, élève 403, administrateur 200. */
final class DeveloppeurControllerTest extends WebTestCase
{
    use LoggedInTrait;

    public function testVisiteurRefuse(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/developpeur/doc');
        self::assertResponseStatusCodeSame(401);
        $client->request('GET', '/api/developpeur/cours');
        self::assertResponseStatusCodeSame(401);
    }

    public function testEleveRefuse(): void
    {
        $client = static::createClient();
        self::loggedIn($client);
        foreach (['doc', 'cours'] as $page) {
            $client->request('GET', '/api/developpeur/'.$page);
            self::assertResponseStatusCodeSame(403);
        }
    }

    public function testAdministrateurAutorise(): void
    {
        $client = static::createClient();
        $u = self::loggedIn($client);
        $u->setRoles(['ROLE_ADMIN']);
        static::getContainer()->get(EntityManagerInterface::class)->flush();
        $client->loginUser($u);
        $client->request('GET', '/api/developpeur/doc');
        self::assertResponseIsSuccessful();
        $doc = json_decode((string) $client->getResponse()->getContent(), true);
        self::assertSame('Comment ce projet a été réalisé ?', $doc['title']);
        self::assertStringContainsString('Three.js', $doc['html']);
        $client->request('GET', '/api/developpeur/cours');
        self::assertResponseIsSuccessful();
        self::assertCount(5, json_decode((string) $client->getResponse()->getContent(), true)['chaines']);
    }
}
