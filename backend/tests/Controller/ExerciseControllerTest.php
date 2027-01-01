<?php

namespace App\Tests\Controller;

use App\Entity\ExerciseAttempt;
use App\Entity\User;
use App\Tests\LoggedInTrait;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

/** Corrections protégées : rien ne part avant l'heure, rien ne passe d'un élève à l'autre. */
final class ExerciseControllerTest extends WebTestCase
{
    use LoggedInTrait;

    private KernelBrowser $c;
    private User $u;

    protected function setUp(): void
    {
        $this->c = static::createClient();
        $this->u = self::loggedIn($this->c);
    }

    private function send(string $m, string $id, ?array $b = null): array
    {
        $this->c->request($m, '/api/v1/exercices'.$id, server: ['CONTENT_TYPE' => 'application/json'], content: null === $b ? null : json_encode($b));

        return json_decode((string) $this->c->getResponse()->getContent(), true) ?? [];
    }

    /** Recule le début et la fin, comme si le temps avait passé. */
    private function passer(string $id, int $s): void
    {
        $em = static::getContainer()->get(EntityManagerInterface::class);
        $em->clear();
        $a = $em->find(ExerciseAttempt::class, ['user' => $this->u->getId(), 'exercice' => $id]);
        $a->debut -= $s;
        $a->fin -= $s;
        $em->flush();
    }

    public function testCorrectionNeverLeavesEarly(): void
    {
        $secret = ['correction', 'indice', 'attendu', 'tolerance', 'notions'];
        foreach ([null, ['geste' => 'commencer'], ['geste' => 'correction'], ['geste' => 'indice'], ['geste' => 'repondre', 'reponse' => 1]] as $b) {
            $r = $this->send($b ? 'POST' : 'GET', '/wr-1', $b);
            self::assertSame([], array_intersect($secret, array_keys($r)));
            self::assertStringNotContainsString('e^(3x)', (string) $this->c->getResponse()->getContent());
        }
        self::assertStringContainsString('no-store', (string) $this->c->getResponse()->headers->get('Cache-Control'));
        $this->passer('wr-1', 600);
        $this->send('POST', '/wr-1', ['geste' => 'correction']);
        self::assertResponseStatusCodeSame(409);
        $this->send('POST', '/wr-1', ['geste' => 'prolonger']);
        $this->passer('wr-1', 600);
        $r = $this->send('GET', '/wr-1');
        self::assertSame('choix', $r['phase']);
        self::assertArrayNotHasKey('correction', $r);
        $r = $this->send('POST', '/wr-1', ['geste' => 'correction']);
        self::assertSame('ouverte', $r['phase']);
        self::assertNotEmpty($r['correction']);
        self::assertSame('non-maitrise', $r['bilan']);
        $r = $this->send('POST', '/wr-1', ['geste' => 'repondre', 'reponse' => 20.09]);
        self::assertSame('apres-correction', $r['bilan']);
    }

    public function testRightAnswerOpensTheCorrection(): void
    {
        $r = $this->send('POST', '/wr-3', ['geste' => 'repondre', 'reponse' => 0.406]);
        self::assertSame('ouverte', $r['phase']);
        self::assertSame('autonome', $r['bilan']);
    }

    public function testWorkIsPrivateAndCanBeErased(): void
    {
        $this->send('POST', '/wr-7', ['geste' => 'blocage', 'texte' => 'Je ne sais pas dériver W', 'difficultes' => ['calcul']]);
        self::assertSame('Je ne sais pas dériver W', $this->send('GET', '')['items'][0]['blocage']);
        $em = static::getContainer()->get(EntityManagerInterface::class);
        $o = (new User())->setEmail('autre@example.org')->setName('Autre');
        $o->setPassword('non-utilise');
        $em->persist($o);
        $em->flush();
        $this->c->loginUser($o);
        self::assertSame([], $this->send('GET', '')['items']);
        self::assertSame('', $this->send('GET', '/wr-7')['blocage']);
        $this->c->loginUser($this->u);
        $this->send('DELETE', '/wr-7');
        self::assertResponseStatusCodeSame(204);
        self::assertSame([], $this->send('GET', '')['items']);
    }

    public function testBadRequests(): void
    {
        $this->send('GET', '/wr-99');
        self::assertResponseStatusCodeSame(404);
        $this->send('POST', '/wr-1', ['geste' => 'ouvrir-tout']);
        self::assertResponseStatusCodeSame(409);
        $this->send('POST', '/wr-1', ['geste' => 'repondre', 'reponse' => ['x' => 1]]);
        self::assertResponseStatusCodeSame(422);
        $this->send('POST', '/wr-1', ['geste' => 'blocage', 'texte' => str_repeat('a', 4001)]);
        self::assertResponseStatusCodeSame(422);
        $this->send('POST', '/wr-1', ['geste' => 'blocage', 'texte' => '', 'difficultes' => ['autre']]);
        self::assertResponseStatusCodeSame(422);
    }

    public function testNeedsAnAccount(): void
    {
        $this->c->restart();
        $this->c->request('GET', '/api/v1/exercices/wr-1');
        self::assertResponseStatusCodeSame(401);
    }
}
