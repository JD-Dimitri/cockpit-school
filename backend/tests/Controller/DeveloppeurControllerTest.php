<?php

namespace App\Tests\Controller;

use App\Tests\LoggedInTrait;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

/** Espace Développeur : visiteur 401, tout compte connecté 200. */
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

    public function testEleveAutorise(): void
    {
        $client = static::createClient();
        self::loggedIn($client);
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
