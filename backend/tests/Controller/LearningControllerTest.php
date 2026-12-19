<?php

namespace App\Tests\Controller;

use App\Entity\User;
use App\Tests\LoggedInTrait;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

/** Notes et progression : persistance, cloisonnement entre comptes, conflits, validation. */
final class LearningControllerTest extends WebTestCase
{
    use LoggedInTrait;

    private const ID = '0b0e7c1a-1111-4222-8333-abcdefabcdef';
    private KernelBrowser $c;

    protected function setUp(): void
    {
        $this->c = static::createClient();
        self::loggedIn($this->c);
    }

    private function send(string $m, string $u, ?array $b = null, string $type = 'application/json'): array
    {
        $this->c->request($m, '/api/v1/'.$u, server: ['CONTENT_TYPE' => $type], content: null === $b ? null : json_encode($b));

        return json_decode((string) $this->c->getResponse()->getContent(), true) ?? [];
    }

    private function note(array $o = []): array
    {
        return $o + ['course' => 'meteo', 'chapter' => 'm03', 'concept' => 'rosee', 'anchor' => null, 'text' => 'L\'eau se <b>condense</b>', 'version' => 0];
    }

    private function other(): void
    {
        $em = static::getContainer()->get(EntityManagerInterface::class);
        $u = (new User())->setEmail('autre@example.org')->setName('Autre');
        $u->setPassword('non-utilise');
        $em->persist($u);
        $em->flush();
        $this->c->loginUser($u);
    }

    public function testNoteIsCreatedReadUpdatedDeleted(): void
    {
        $n = $this->send('PUT', 'notes/'.self::ID, $this->note());
        self::assertResponseStatusCodeSame(201);
        self::assertSame(1, $n['version']);
        $l = $this->send('GET', 'notes')['items'];
        self::assertCount(1, $l);
        self::assertSame('L\'eau se <b>condense</b>', $l[0]['text']);
        self::assertStringContainsString('no-store', (string) $this->c->getResponse()->headers->get('Cache-Control'));
        $n = $this->send('PUT', 'notes/'.self::ID, $this->note(['text' => 'Corrigé', 'version' => 1]));
        self::assertResponseStatusCodeSame(200);
        self::assertSame(2, $n['version']);
        $this->send('DELETE', 'notes/'.self::ID);
        self::assertResponseStatusCodeSame(204);
        self::assertSame([], $this->send('GET', 'notes')['items']);
    }

    public function testConflictNeverOverwrites(): void
    {
        $this->send('PUT', 'notes/'.self::ID, $this->note());
        $this->send('PUT', 'notes/'.self::ID, $this->note(['text' => 'Depuis le téléphone', 'version' => 1]));
        $r = $this->send('PUT', 'notes/'.self::ID, $this->note(['text' => 'Depuis le PC', 'version' => 1]));
        self::assertResponseStatusCodeSame(409);
        self::assertSame('Depuis le téléphone', $r['note']['text']);
    }

    public function testNotesArePrivate(): void
    {
        $this->send('PUT', 'notes/'.self::ID, $this->note());
        $this->other();
        self::assertSame([], $this->send('GET', 'notes')['items']);
        $this->send('DELETE', 'notes/'.self::ID);
        self::assertResponseStatusCodeSame(404);
        // même UUID chez un autre compte : une autre ligne, la première reste intacte
        $this->send('PUT', 'notes/'.self::ID, $this->note(['text' => 'À moi']));
        self::assertResponseStatusCodeSame(201);
        self::assertCount(1, $this->send('GET', 'notes')['items']);
    }

    public function testVisitorIsRejected(): void
    {
        $this->c->getCookieJar()->clear();
        $this->c->request('GET', '/api/v1/notes');
        self::assertResponseStatusCodeSame(401);
        $this->c->request('GET', '/api/v1/progress');
        self::assertResponseStatusCodeSame(401);
    }

    public function testInvalidInputIsRejected(): void
    {
        $this->send('PUT', 'notes/'.self::ID, $this->note(['text' => str_repeat('a', 10001)]));
        self::assertResponseStatusCodeSame(422);
        $this->send('PUT', 'notes/'.self::ID, $this->note(['chapter' => '../m03']));
        self::assertResponseStatusCodeSame(422);
        $this->send('PUT', 'notes/'.self::ID, $this->note(), 'text/plain');
        self::assertResponseStatusCodeSame(415);
        $this->send('PUT', 'notes/pas-un-uuid', $this->note());
        self::assertResponseStatusCodeSame(404);
        $this->send('PUT', 'progress/n:rosee', ['status' => 'expert']);
        self::assertResponseStatusCodeSame(422);
        self::assertSame([], $this->send('GET', 'notes')['items']);
    }

    public function testProgressPersists(): void
    {
        $this->send('PUT', 'progress/m04', ['read' => true, 'favorite' => true, 'attempts' => 2, 'best' => 3, 'total' => 3, 'errors' => [['q' => 'Halo ?', 'r' => 'Stratus', 'ok' => 'Cirrostratus', 'at' => '2026-12-19T10:00:00Z']], 'lastReadAt' => '2026-12-19T10:00:00.000Z']);
        self::assertResponseStatusCodeSame(201);
        $this->send('PUT', 'progress/m04', ['read' => true, 'attempts' => 1, 'best' => 1, 'total' => 3]);
        $this->send('PUT', 'progress/n:rosee', ['status' => 'comprise']);
        $l = array_column($this->send('GET', 'progress')['items'], null, 'chapter');
        self::assertSame(3, $l['m04']['best'], 'un compteur ne recule pas');
        self::assertSame(2, $l['m04']['attempts']);
        self::assertSame('comprise', $l['n:rosee']['status']);
        $this->other();
        self::assertSame([], $this->send('GET', 'progress')['items']);
    }

    public function testPdfVolumeNeedsAccount(): void
    {
        $this->c->request('GET', '/api/pdf/volume/index.json');
        self::assertResponseIsSuccessful();
        $this->c->request('GET', '/api/pdf/volume/preparatoire.pdf');
        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('Content-Type', 'application/pdf');
        $this->c->request('GET', '/api/pdf/volume/inconnu.pdf');
        self::assertResponseStatusCodeSame(404);
        $this->c->getCookieJar()->clear();
        $this->c->request('GET', '/api/pdf/volume/preparatoire.pdf');
        self::assertResponseStatusCodeSame(401);
    }

    public function testPreferencesPropresAuCompte(): void
    {
        self::assertNull($this->send('GET', 'preferences/audio')['data']);
        $d = ['casque' => true, 'v' => ['atc' => 0.9]];
        self::assertSame($d, $this->send('PUT', 'preferences/audio', ['data' => $d])['data']);
        self::assertSame($d, $this->send('GET', 'preferences/audio')['data']);
        self::assertNull($this->send('GET', 'preferences/profil')['data']);
        $this->send('PUT', 'preferences/audio', ['data' => ['x' => str_repeat('a', 9000)]]);
        self::assertResponseStatusCodeSame(422);
        $this->send('PUT', 'preferences/audio', ['data' => 'texte']);
        self::assertResponseStatusCodeSame(422);
        $this->send('GET', 'preferences/secret');
        self::assertResponseStatusCodeSame(404);
        $this->other();
        self::assertNull($this->send('GET', 'preferences/audio')['data']);
    }
}
