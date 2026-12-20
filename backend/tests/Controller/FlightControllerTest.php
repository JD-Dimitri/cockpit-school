<?php

namespace App\Tests\Controller;

use App\Entity\User;
use App\Tests\LoggedInTrait;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

/** Parcours horodatés, comptes rendus, enseignements datés, PDF et e-mail. */
final class FlightControllerTest extends WebTestCase
{
    use LoggedInTrait;

    private const ID = '0b0e7c1a-2222-4222-8333-abcdefabcdef';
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

    private function flight(array $o = []): array
    {
        return $o + ['aircraft' => 'b777', 'mission' => 'full-777-af', 'title' => 'Paris → La Réunion', 'departure' => 'LFPG', 'destination' => 'FMEE', 'status' => 'en-cours', 'startedAt' => '2026-12-20T10:00:00Z'];
    }

    private function report(array $o = []): array
    {
        return $o + ['kind' => 'accident', 'aircraft' => 'b777', 'occurredAt' => '2026-12-20T11:00:00Z', 'title' => 'Contact avec le sol, train rentré',
            'summary' => ['base' => [['Appareil', 'Boeing 777']], 'cause' => 'Train <b>rentré</b>', 'facteurs' => ['Alarme non suivie'], 'colonnes' => ['UTC'], 'fin' => [['10:59:59']], 'voix' => [['10:59', 'Avion', 'TOO LOW GEAR']]],
            'lessons' => [['procedure' => 'Après décollage', 'texte' => 'Vario positif avant de rentrer le train.']], 'recorder' => ['t' => [0, 1]]];
    }

    public function testFlightKeepsItsStartTime(): void
    {
        $this->send('PUT', 'flights/'.self::ID, $this->flight());
        self::assertResponseStatusCodeSame(201);
        $f = $this->send('PUT', 'flights/'.self::ID, $this->flight(['status' => 'accident', 'startedAt' => '2026-12-25T10:00:00Z', 'endedAt' => '2026-12-20T11:00:00Z']));
        self::assertResponseStatusCodeSame(200);
        self::assertStringStartsWith('2026-12-20T10:00:00', $f['startedAt']);
        self::assertSame('accident', $f['status']);
        self::assertCount(1, $this->send('GET', 'flights')['items']);
    }

    public function testInvalidFlightIsRefused(): void
    {
        $this->send('PUT', 'flights/'.self::ID, $this->flight(['status' => 'inconnu']));
        self::assertResponseStatusCodeSame(422);
        $this->send('PUT', 'flights/'.self::ID, $this->flight(['endedAt' => '2026-12-19T10:00:00Z']));
        self::assertResponseStatusCodeSame(422);
        $this->send('PUT', 'flights/'.self::ID, $this->flight(), 'text/plain');
        self::assertResponseStatusCodeSame(415);
    }

    public function testLessonsApplyOnlyToLaterFlights(): void
    {
        $this->send('PUT', 'reports/'.self::ID, $this->report());
        self::assertResponseStatusCodeSame(201);
        self::assertCount(0, $this->send('GET', 'reports?before=2026-12-20T10:30:00Z')['items']);
        $l = $this->send('GET', 'reports?before=2026-12-21T08:00:00Z')['items'];
        self::assertCount(1, $l);
        self::assertSame('Après décollage', $l[0]['lessons'][0]['procedure']);
        self::assertArrayNotHasKey('recorder', $l[0]);
        self::assertSame([0, 1], $this->send('GET', 'reports/'.self::ID)['recorder']['t']);
    }

    public function testReportIsFrozen(): void
    {
        $this->send('PUT', 'reports/'.self::ID, $this->report());
        $r = $this->send('PUT', 'reports/'.self::ID, $this->report(['title' => 'Autre titre']));
        self::assertResponseStatusCodeSame(200);
        self::assertSame('Contact avec le sol, train rentré', $r['title']);
    }

    public function testPdfAndMailToChosenAddress(): void
    {
        $this->send('PUT', 'reports/'.self::ID, $this->report());
        $this->c->request('GET', '/api/v1/reports/'.self::ID.'/pdf');
        self::assertResponseIsSuccessful();
        self::assertStringStartsWith('%PDF', (string) $this->c->getResponse()->getContent());
        $this->send('POST', 'reports/'.self::ID.'/mail', ['to' => 'quelqu-un@example.com']);
        self::assertResponseIsSuccessful();
        self::assertEmailCount(1);
        $m = self::getMailerMessage();
        self::assertEmailAddressContains($m, 'To', 'quelqu-un@example.com');
        self::assertEmailAttachmentCount($m, 1);
        self::assertEmailTextBodyContains($m, 'Document non officiel, sans affiliation avec le BEA, le NTSB');
        $l = $this->send('GET', 'mails')['items'];
        self::assertSame(['quelqu-un@example.com', 'accepte'], [$l[0]['recipient'], $l[0]['status']]);
    }

    public function testReportsOfOthersAreHidden(): void
    {
        $this->send('PUT', 'reports/'.self::ID, $this->report());
        $em = static::getContainer()->get(EntityManagerInterface::class);
        $u = (new User())->setEmail('autre@example.org')->setName('Autre');
        $u->setPassword('non-utilise');
        $em->persist($u);
        $em->flush();
        $this->c->loginUser($u);
        $this->send('GET', 'reports/'.self::ID);
        self::assertResponseStatusCodeSame(404);
        $this->send('POST', 'reports/'.self::ID.'/mail', []);
        self::assertResponseStatusCodeSame(404);
        self::assertCount(0, $this->send('GET', 'reports')['items']);
    }

    public function testMailIsRefusedToAuthoritiesAndBadAddresses(): void
    {
        $this->send('PUT', 'reports/'.self::ID, $this->report());
        foreach (['contact@bea.aero', 'x@mail.ntsb.gov', 'x@interieur.gouv.fr', 'pas-une-adresse'] as $to) {
            $this->send('POST', 'reports/'.self::ID.'/mail', ['to' => $to]);
            self::assertResponseStatusCodeSame(422);
        }
        self::assertEmailCount(0);
        self::assertCount(0, $this->send('GET', 'mails')['items']);
    }

    public function testLessonMustBeValidatedBeforeItApplies(): void
    {
        $h = '0b0e7c1a-4444-4222-8333-abcdefabcdef';
        $this->send('PUT', 'reports/'.self::ID, $this->report(['lessons' => [['procedure' => 'Approche', 'texte' => 'Approche stabilisée.', 'nature' => 'rappel'], ['id' => $h, 'procedure' => 'Panne', 'texte' => 'Peut-être une panne.', 'nature' => 'hypothese']]]));
        $l = $this->send('GET', 'lessons')['items'];
        self::assertCount(2, $l);
        self::assertSame(['propose'], array_values(array_unique(array_column($l, 'status'))));
        self::assertCount(0, $this->send('GET', 'lessons?before=2099-01-01T00:00:00Z')['items']);
        $this->send('PUT', 'lessons/'.$h, ['status' => 'applicable']);
        self::assertResponseStatusCodeSame(422);
        $id = array_values(array_filter($l, static fn (array $x) => 'rappel' === $x['nature']))[0]['id'];
        self::assertNotNull($this->send('PUT', 'lessons/'.$id, ['status' => 'applicable'])['effectiveAt']);
        self::assertCount(1, $this->send('GET', 'lessons?before=2099-01-01T00:00:00Z')['items']);
        self::assertCount(0, $this->send('GET', 'lessons?before=2026-01-01T00:00:00Z')['items']);
        self::assertSame('propose', $this->send('PUT', 'reports/'.self::ID, $this->report())['lessons'] ? 'propose' : '');
        $this->send('PUT', 'lessons/'.$id, ['status' => 'propose']);
        self::assertResponseStatusCodeSame(422);
    }

    public function testEventsAndTelemetryAreFrozen(): void
    {
        $this->send('PUT', 'flights/'.self::ID, $this->flight());
        $e = ['flightId' => self::ID, 'category' => 'technique', 'severity' => 'incident', 'phase' => 'Croisière', 'title' => 'Panne hydraulique', 'occurredAt' => '2026-12-20T10:30:00Z', 'simulatedAt' => '2026-07-01T04:00:00Z', 'elapsedMs' => 1800000];
        $this->send('PUT', 'events/'.self::ID, $e);
        self::assertResponseStatusCodeSame(201);
        self::assertSame('Panne hydraulique', $this->send('PUT', 'events/'.self::ID, ['title' => 'Autre'] + $e)['title']);
        $this->send('PUT', 'events/0b0e7c1a-5555-4222-8333-abcdefabcdef', ['category' => 'inconnue'] + $e);
        self::assertResponseStatusCodeSame(422);
        $this->send('PUT', 'flights/'.self::ID.'/telemetry/0', ['P' => [[1, 2]]]);
        self::assertResponseStatusCodeSame(201);
        $this->send('PUT', 'flights/'.self::ID.'/telemetry/0', ['P' => [[9, 9]]]);
        self::assertResponseStatusCodeSame(200);
        static::getContainer()->get(EntityManagerInterface::class)->clear();
        $t = $this->send('GET', 'flights/'.self::ID.'/telemetry');
        self::assertFalse($t['more']);
        self::assertTrue($t['items'][0]['intact']);
        self::assertSame([[1, 2]], $t['items'][0]['data']['P']);
        $this->send('PUT', 'flights/0b0e7c1a-9999-4222-8333-abcdefabcdef/telemetry/0', ['P' => []]);
        self::assertResponseStatusCodeSame(404);
    }
}
