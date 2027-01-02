<?php

namespace App\Tests\Controller;

use App\Entity\Suggestion;
use App\Tests\LoggedInTrait;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

/** Espace suggestions (22/12/2026) : envoi sans compte (prénom + e-mail + message) ; lecture réservée à l'administrateur. */
final class SuggestionControllerTest extends WebTestCase
{
    use LoggedInTrait;

    private static function envoyer($client, array $b): void
    {
        $client->request('POST', '/api/suggestions', [], [], ['CONTENT_TYPE' => 'application/json'], json_encode($b));
    }

    public function testEnvoiSansCompte(): void
    {
        $client = static::createClient();
        self::envoyer($client, ['prenom' => 'Léa', 'email' => 'lea@example.org', 'nature' => 'Ajouter', 'message' => 'Ajouter un scénario de feu de batterie.']);
        self::assertResponseStatusCodeSame(201);
    }

    public function testChampsObligatoires(): void
    {
        $client = static::createClient();
        self::envoyer($client, ['prenom' => '', 'email' => 'lea@example.org', 'nature' => 'Ajouter', 'message' => 'x']);
        self::assertResponseStatusCodeSame(422);
        self::envoyer($client, ['prenom' => 'Léa', 'email' => 'pas-un-email', 'nature' => 'Ajouter', 'message' => 'x']);
        self::assertResponseStatusCodeSame(422);
        self::envoyer($client, ['prenom' => 'Léa', 'email' => 'lea@example.org', 'nature' => 'Inconnue', 'message' => 'x']);
        self::assertResponseStatusCodeSame(422);
    }

    public function testLectureRefuseeVisiteurEtEleve(): void
    {
        $client = static::createClient();
        $client->request('GET', '/api/admin/suggestions');
        self::assertResponseStatusCodeSame(401);
        self::loggedIn($client);
        $client->request('GET', '/api/admin/suggestions');
        self::assertResponseStatusCodeSame(403);
    }

    /** Même enchaînement que AdminControllerTest::testAdministrateurAutorise (client neuf, rôle posé avant la requête). loggedIn() recrée la base. */
    public function testLectureAdministrateur(): void
    {
        $client = static::createClient();
        $u = self::loggedIn($client);   // base remise à zéro ici : la suggestion est donc enregistrée après
        $u->setRoles(['ROLE_ADMIN']);
        $em = static::getContainer()->get(EntityManagerInterface::class);
        $s = new Suggestion();
        $s->prenom = 'Léa';
        $s->email = 'lea@example.org';
        $s->nature = 'Améliorer';
        $s->message = 'Planche 2D plus réaliste.';
        $em->persist($s);
        $em->flush();
        $client->loginUser($u);
        $client->request('GET', '/api/admin/suggestions');
        self::assertResponseIsSuccessful();
        $l = json_decode((string) $client->getResponse()->getContent(), true)['suggestions'];
        self::assertNotEmpty($l);
        self::assertSame(['prenom', 'email', 'nature', 'message', 'date'], array_keys($l[0]));
    }
}
