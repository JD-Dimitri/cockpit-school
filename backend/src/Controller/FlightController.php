<?php

namespace App\Controller;

use App\Entity\FlightEvent;
use App\Entity\FlightLog;
use App\Entity\FlightReport;
use App\Entity\FlightTelemetry;
use App\Entity\MailDelivery;
use App\Entity\SafetyLesson;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Dompdf\Dompdf;
use Dompdf\Options;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Component\HttpFoundation\HeaderUtils;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;
use Symfony\Component\RateLimiter\RateLimiterFactory;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;
use Symfony\Component\Validator\Constraints\Email as EmailRule;
use Symfony\Component\Validator\Validator\ValidatorInterface;
use Twig\Environment;

/**
 * Parcours horodatés, comptes rendus d'accident et enseignements (20/12/2026).
 * Chacun ne voit que les siens. L'e-mail part vers l'adresse saisie et confirmée par l'élève : envois limités et suivis, jamais vers une autorité ou un service de secours.
 */
#[Route('/api/v1')]
final class FlightController
{
    private const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
    private const HEADERS = ['Cache-Control' => 'no-store, private'];
    private const MAX_FLIGHTS = 5000;
    private const MAX_REPORTS = 300;
    private const MAX_REPORT_BYTES = 1_500_000;
    private const MAX_EVENTS = 20000;
    private const MAX_BLOCKS = 1200;   // 20 heures de vol par blocs d'une minute
    private const MAX_BLOCK_BYTES = 400_000;
    /** Domaines d'autorités et de services publics : un exercice ne doit jamais leur parvenir. */
    private const FORBIDDEN = '/(^|\\.)(bea\\.aero|ntsb\\.gov|faa\\.gov|easa\\.europa\\.eu|icao\\.int|gouv\\.fr|gov|mil|gov\\.[a-z]{2}|aaib\\.gov\\.uk|sdis\\d*\\.fr|police\\.[a-z.]+)$/i';

    public function __construct(private readonly EntityManagerInterface $em, private readonly ValidatorInterface $validator, private readonly Environment $twig)
    {
    }

    #[Route('/flights', name: 'api_v1_flights', methods: ['GET'])]
    public function flights(#[CurrentUser] User $user): JsonResponse
    {
        $l = $this->em->getRepository(FlightLog::class)->findBy(['user' => $user], ['startedAt' => 'DESC'], 200);

        return self::json(['items' => array_map(static fn (FlightLog $f) => $f->toArray(), $l)]);
    }

    #[Route('/flights/{id}', name: 'api_v1_flight_put', methods: ['PUT'], requirements: ['id' => self::UUID])]
    public function putFlight(string $id, Request $request, #[CurrentUser] User $user): JsonResponse
    {
        $b = self::body($request, 8192);
        if ($b instanceof JsonResponse) {
            return $b;
        }
        $f = $this->em->find(FlightLog::class, ['user' => $user->getId(), 'id' => $id]);
        $new = null === $f;
        if ($new) {
            if ($this->em->getRepository(FlightLog::class)->count(['user' => $user]) >= self::MAX_FLIGHTS) {
                return self::json(['message' => 'Nombre maximal de vols atteint.'], Response::HTTP_UNPROCESSABLE_ENTITY);
            }
            $f = new FlightLog($user, $id);
        }
        foreach (['aircraft', 'mission', 'title', 'status'] as $k) {
            $f->$k = \is_string($b[$k] ?? null) ? $b[$k] : '';
        }
        $f->departure = \is_string($b['departure'] ?? null) && '' !== $b['departure'] ? $b['departure'] : null;
        $f->destination = \is_string($b['destination'] ?? null) && '' !== $b['destination'] ? $b['destination'] : null;
        $start = self::date($b['startedAt'] ?? null);
        $end = self::date($b['endedAt'] ?? null);
        if ($new && null === $start) {
            return self::json(['message' => 'Date de départ attendue.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
        if ($new) {
            $f->startedAt = $start;   // l'heure de départ ne change plus ensuite
        }
        $f->endedAt = $end;
        if (null !== $end && $end < $f->startedAt) {
            return self::json(['message' => 'Fin avant le départ.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        return $this->save($f, $new, $f->toArray(...));
    }

    #[Route('/flights/{id}/telemetry/{n}', name: 'api_v1_telemetry_put', methods: ['PUT'], requirements: ['id' => self::UUID, 'n' => '\d{1,4}'])]
    public function putTelemetry(string $id, int $n, Request $request, #[CurrentUser] User $user): JsonResponse
    {
        $b = self::body($request, self::MAX_BLOCK_BYTES);
        if ($b instanceof JsonResponse) {
            return $b;
        }
        if (null === $this->em->find(FlightLog::class, ['user' => $user->getId(), 'id' => $id])) {
            return self::json(['message' => 'Vol introuvable.'], Response::HTTP_NOT_FOUND);
        }
        if ($n >= self::MAX_BLOCKS) {
            return self::json(['message' => 'Enregistrement trop long.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
        if (null === $this->em->find(FlightTelemetry::class, ['user' => $user->getId(), 'flightId' => $id, 'block' => $n])) {
            $this->em->persist(new FlightTelemetry($user, $id, $n, $request->getContent()));   // un bloc reçu n'est jamais réécrit
            $this->em->flush();

            return self::json(['block' => $n], Response::HTTP_CREATED);
        }

        return self::json(['block' => $n]);
    }

    #[Route('/flights/{id}/telemetry', name: 'api_v1_telemetry', methods: ['GET'], requirements: ['id' => self::UUID])]
    public function telemetry(string $id, Request $request, #[CurrentUser] User $user): JsonResponse
    {
        $from = max(0, $request->query->getInt('from'));
        $l = $this->em->createQueryBuilder()->select('t')->from(FlightTelemetry::class, 't')->where('t.user = :u AND t.flightId = :f AND t.block >= :n')
            ->setParameters(new \Doctrine\Common\Collections\ArrayCollection([new \Doctrine\ORM\Query\Parameter('u', $user), new \Doctrine\ORM\Query\Parameter('f', $id), new \Doctrine\ORM\Query\Parameter('n', $from)]))
            ->orderBy('t.block', 'ASC')->setMaxResults(21)->getQuery()->getResult();

        return self::json(['items' => array_map(static fn (FlightTelemetry $t) => $t->toArray(), \array_slice($l, 0, 20)), 'more' => \count($l) > 20]);
    }

    #[Route('/events', name: 'api_v1_events', methods: ['GET'])]
    public function events(#[CurrentUser] User $user): JsonResponse
    {
        $l = $this->em->getRepository(FlightEvent::class)->findBy(['user' => $user], ['occurredAt' => 'DESC'], 300);

        return self::json(['items' => array_map(static fn (FlightEvent $e) => $e->toArray(), $l)]);
    }

    #[Route('/events/{id}', name: 'api_v1_event_put', methods: ['PUT'], requirements: ['id' => self::UUID])]
    public function putEvent(string $id, Request $request, #[CurrentUser] User $user): JsonResponse
    {
        $b = self::body($request, 4096);
        if ($b instanceof JsonResponse) {
            return $b;
        }
        $e = $this->em->find(FlightEvent::class, ['user' => $user->getId(), 'id' => $id]);
        if (null !== $e) {
            return self::json($e->toArray());
        }
        $at = self::date($b['occurredAt'] ?? null);
        if (null === $at || !\is_string($b['flightId'] ?? null) || !preg_match('/^'.self::UUID.'$/', $b['flightId'])) {
            return self::json(['message' => 'Événement incomplet.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
        if ($this->em->getRepository(FlightEvent::class)->count(['user' => $user]) >= self::MAX_EVENTS) {
            return self::json(['message' => 'Nombre maximal d\'événements atteint.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
        $e = new FlightEvent($user, $id);
        foreach (['flightId', 'category', 'severity', 'phase', 'title'] as $k) {
            $e->$k = \is_string($b[$k] ?? null) ? $b[$k] : '';
        }
        $e->occurredAt = $at;
        $e->simulatedAt = self::date($b['simulatedAt'] ?? null);
        $e->elapsedMs = \is_int($b['elapsedMs'] ?? null) ? $b['elapsedMs'] : 0;

        return $this->save($e, true, $e->toArray(...));
    }

    /** Enseignements. Avec ?before=, seulement ceux applicables à un vol commencé à cette date. */
    #[Route('/lessons', name: 'api_v1_lessons', methods: ['GET'])]
    public function lessons(Request $request, #[CurrentUser] User $user): JsonResponse
    {
        $q = $this->em->createQueryBuilder()->select('l')->from(SafetyLesson::class, 'l')->where('l.user = :u')->setParameter('u', $user)->orderBy('l.proposedAt', 'DESC')->setMaxResults(500);
        if (null !== $before = self::date($request->query->get('before'))) {
            $q->andWhere("l.status = 'applicable' AND l.effectiveAt < :b")->setParameter('b', $before);
        }

        return self::json(['items' => array_map(static fn (SafetyLesson $l) => $l->toArray(), $q->getQuery()->getResult())]);
    }

    #[Route('/lessons/{id}', name: 'api_v1_lesson_put', methods: ['PUT'], requirements: ['id' => self::UUID])]
    public function putLesson(string $id, Request $request, #[CurrentUser] User $user): JsonResponse
    {
        $b = self::body($request, 512);
        if ($b instanceof JsonResponse) {
            return $b;
        }
        $l = $this->em->find(SafetyLesson::class, ['user' => $user->getId(), 'id' => $id]);
        if (null === $l) {
            return self::json(['message' => 'Enseignement introuvable.'], Response::HTTP_NOT_FOUND);
        }
        $to = $b['status'] ?? null;
        $err = \in_array($to, SafetyLesson::STATUSES, true) ? $l->move($to) : 'Statut inconnu.';
        if (null !== $err) {
            return self::json(['message' => $err], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
        $this->em->flush();

        return self::json($l->toArray());
    }

    #[Route('/mails', name: 'api_v1_mails', methods: ['GET'])]
    public function mails(#[CurrentUser] User $user): JsonResponse
    {
        $l = $this->em->getRepository(MailDelivery::class)->findBy(['user' => $user], ['createdAt' => 'DESC'], 100);

        return self::json(['items' => array_map(static fn (MailDelivery $m) => $m->toArray(), $l)]);
    }

    #[Route('/reports', name: 'api_v1_reports', methods: ['GET'])]
    public function reports(Request $request, #[CurrentUser] User $user): JsonResponse
    {
        $q = $this->em->createQueryBuilder()->select('r')->from(FlightReport::class, 'r')->where('r.user = :u')->setParameter('u', $user)->orderBy('r.occurredAt', 'DESC')->setMaxResults(self::MAX_REPORTS);
        if (null !== $before = self::date($request->query->get('before'))) {
            $q->andWhere('r.occurredAt < :b')->setParameter('b', $before);   // bilan valable pour un vol commencé à cette date
        }

        return self::json(['items' => array_map(static fn (FlightReport $r) => $r->toArray(), $q->getQuery()->getResult())]);
    }

    #[Route('/reports/{id}', name: 'api_v1_report', methods: ['GET'], requirements: ['id' => self::UUID])]
    public function report(string $id, #[CurrentUser] User $user): JsonResponse
    {
        $r = $this->find($id, $user);

        return $r instanceof FlightReport ? self::json($r->toArray(true)) : $r;
    }

    #[Route('/reports/{id}', name: 'api_v1_report_put', methods: ['PUT'], requirements: ['id' => self::UUID])]
    public function putReport(string $id, Request $request, #[CurrentUser] User $user): JsonResponse
    {
        $b = self::body($request, self::MAX_REPORT_BYTES);
        if ($b instanceof JsonResponse) {
            return $b;
        }
        $r = $this->em->find(FlightReport::class, ['user' => $user->getId(), 'id' => $id]);
        if (null !== $r) {
            return self::json($r->toArray());   // un compte rendu est figé : renvoyé deux fois (réseau coupé), il n'est pas réécrit
        }
        if ($this->em->getRepository(FlightReport::class)->count(['user' => $user]) >= self::MAX_REPORTS) {
            return self::json(['message' => 'Nombre maximal de comptes rendus atteint.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
        $r = new FlightReport($user, $id);
        foreach (['kind', 'aircraft', 'title'] as $k) {
            $r->$k = \is_string($b[$k] ?? null) ? $b[$k] : '';
        }
        $at = self::date($b['occurredAt'] ?? null);
        if (null === $at || !\is_array($b['summary'] ?? null) || !\is_array($b['recorder'] ?? null)) {
            return self::json(['message' => 'Compte rendu incomplet.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
        $r->occurredAt = $at;
        $r->summary = $b['summary'];
        $r->recorder = $b['recorder'];
        $r->sha256 = hash('sha256', $request->getContent());
        $lessons = [];
        foreach (\array_slice(\is_array($b['lessons'] ?? null) ? $b['lessons'] : [], 0, 40) as $l) {
            if (\is_array($l) && \is_string($l['procedure'] ?? null) && \is_string($l['texte'] ?? null)) {
$l = ['id' => \is_string($l['id'] ?? null) && preg_match('/^'.self::UUID.'$/', $l['id']) ? $l['id'] : self::uuid(), 'procedure' => mb_substr($l['procedure'], 0, 120),
                    'texte' => mb_substr($l['texte'], 0, 600), 'nature' => \in_array($l['nature'] ?? null, ['rappel', 'hypothese', 'exercice'], true) ? $l['nature'] : 'rappel'];
                $r->lessons[] = $l;
                if (isset($lessons[$l['id']]) || null !== $this->em->find(SafetyLesson::class, ['user' => $user->getId(), 'id' => $l['id']])) {
                    continue;
                }
                $s = $lessons[$l['id']] = new SafetyLesson($user, $l['id']);
                $s->reportId = $id;
                $s->aircraft = $r->aircraft;
                $s->procedure = $l['procedure'];
                $s->text = $l['texte'];
                $s->nature = $l['nature'];
            }
        }

        $saved = $this->save($r, true, $r->toArray(...));
        if (Response::HTTP_CREATED === $saved->getStatusCode()) {
            array_map($this->em->persist(...), array_values($lessons));
            $this->em->flush();
        }

        return $saved;
    }

    #[Route('/reports/{id}/pdf', name: 'api_v1_report_pdf', methods: ['GET'], requirements: ['id' => self::UUID])]
    public function pdf(string $id, #[CurrentUser] User $user): Response
    {
        $r = $this->find($id, $user);
        if (!$r instanceof FlightReport) {
            return $r;
        }

        return new Response($this->render($r), 200, self::HEADERS + ['Content-Type' => 'application/pdf',
            'Content-Disposition' => HeaderUtils::makeDisposition(HeaderUtils::DISPOSITION_ATTACHMENT, self::name($r))]);
    }

    /** Envoi réel (Symfony Mailer) à l'adresse saisie par l'élève, ou à la sienne. Le statut dit seulement ce que le serveur de messagerie a répondu. */
    #[Route('/reports/{id}/mail', name: 'api_v1_report_mail', methods: ['POST'], requirements: ['id' => self::UUID])]
    public function mail(
        string $id,
        Request $request,
        #[CurrentUser] User $user,
        MailerInterface $mailer,
        #[Autowire('%env(MAILER_FROM)%')] string $from,
        #[Autowire('%env(MAILER_DSN)%')] string $dsn,
        #[Autowire('%kernel.environment%')] string $env,
        #[Autowire(service: 'limiter.report_mail')] RateLimiterFactory $limiter,
    ): JsonResponse {
        $b = self::body($request, 1024);
        if ($b instanceof JsonResponse) {
            return $b;
        }
        $r = $this->find($id, $user);
        if (!$r instanceof FlightReport) {
            return $r;
        }
        if ('test' !== $env && str_starts_with($dsn, 'null:')) {
            return self::json(['message' => 'L\'envoi d\'e-mails n\'est pas encore configuré sur ce serveur (MAILER_DSN).'], Response::HTTP_SERVICE_UNAVAILABLE);
        }
        if (!$limiter->create((string) $user->getId())->consume()->isAccepted()) {
            return self::json(['message' => 'Trop d\'envois. Réessayez dans une heure.'], Response::HTTP_TOO_MANY_REQUESTS);
        }
        $to = \is_string($b['to'] ?? null) && '' !== trim($b['to']) ? trim($b['to']) : (string) $user->getEmail();
        if (\strlen($to) > 180 || \count($this->validator->validate($to, [new EmailRule(mode: EmailRule::VALIDATION_MODE_HTML5)])) > 0) {
            return self::json(['message' => 'Adresse e-mail invalide.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
        if (preg_match(self::FORBIDDEN, substr((string) strrchr($to, '@'), 1))) {
            return self::json(['message' => 'Un rapport d\'exercice ne peut pas être envoyé à une autorité ou à un service public.'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
        $m = new MailDelivery($user, self::uuid());
        $m->reportId = $r->id();
        $m->recipient = $to;
        $this->em->persist($m);
        $this->em->flush();
        try {
            $mailer->send((new Email())->from($from)->to($to)->replyTo((string) $user->getEmail())
                ->subject('COCKPIT SCHOOL SIMULATOR — Rapport pédagogique de simulation '.$r->ref())
                ->text("Bonjour,\n\n{$user->getName()} vous transmet le rapport d'un exercice sur simulateur : ".$r->title.' ('.$r->occurredAt->format('d/m/Y à H:i')." UTC).\nIl est joint en PDF.\n\nCOCKPIT SCHOOL SIMULATOR — Rapport pédagogique de simulation\nDocument non officiel, sans affiliation avec le BEA, le NTSB ou une autorité aéronautique.")
                ->attach($this->render($r), self::name($r), 'application/pdf'));
            $m->status = 'accepte';
        } catch (\Throwable) {
            $m->status = 'echec';
        }
        $this->em->flush();
        if ('echec' === $m->status) {
            return self::json(['message' => 'L\'e-mail n\'a pas pu partir. Réessayez plus tard.', 'delivery' => $m->toArray()], Response::HTTP_BAD_GATEWAY);
        }

        return self::json(['message' => 'E-mail pour '.$to.' accepté par le serveur de messagerie. La réception n\'est pas confirmée.', 'delivery' => $m->toArray()]);
    }

    private function render(FlightReport $r): string
    {
        $o = new Options();
        $o->setIsRemoteEnabled(false);
        $o->setDefaultFont('DejaVu Sans');
        $d = new Dompdf($o);
        $d->loadHtml($this->twig->render('rapport/compte_rendu.html.twig', ['r' => $r, 's' => $r->summary]), 'UTF-8');
        $d->setPaper('A4');
        $d->render();

        return (string) $d->output();
    }

    private static function name(FlightReport $r): string
    {
        return 'COCKPIT-SCHOOL-compte-rendu-'.$r->occurredAt->format('Ymd-Hi').'.pdf';
    }

    private function find(string $id, User $user): FlightReport|JsonResponse
    {
        return $this->em->find(FlightReport::class, ['user' => $user->getId(), 'id' => $id]) ?? self::json(['message' => 'Compte rendu introuvable.'], Response::HTTP_NOT_FOUND);
    }

    private function save(object $o, bool $new, \Closure $out): JsonResponse
    {
        $e = $this->validator->validate($o);
        if (\count($e) > 0) {
            return self::json(['message' => (string) $e[0]->getMessage()], Response::HTTP_UNPROCESSABLE_ENTITY);
        }
        $this->em->persist($o);
        $this->em->flush();

        return self::json($out(), $new ? Response::HTTP_CREATED : Response::HTTP_OK);
    }

    private static function uuid(): string
    {
        $b = random_bytes(16);
        $b[6] = \chr(\ord($b[6]) & 0x0F | 0x40);
        $b[8] = \chr(\ord($b[8]) & 0x3F | 0x80);

        return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($b), 4));
    }

    private static function date(mixed $v): ?\DateTimeImmutable
    {
        if (!\is_string($v) || !preg_match('/^\d{4}-\d{2}-\d{2}T/', $v)) {
            return null;
        }
        try {
            return (new \DateTimeImmutable($v))->setTimezone(new \DateTimeZone('UTC'));
        } catch (\Exception) {
            return null;
        }
    }

    private static function json(array $d, int $s = 200): JsonResponse
    {
        return new JsonResponse($d, $s, self::HEADERS);
    }

    /** JSON seulement (un formulaire d'un autre site est refusé), taille limitée. */
    private static function body(Request $r, int $max): array|JsonResponse
    {
        if ('json' !== $r->getContentTypeFormat()) {
            return self::json(['message' => 'Format attendu : application/json.'], Response::HTTP_UNSUPPORTED_MEDIA_TYPE);
        }
        if (\strlen($r->getContent()) > $max) {
            return self::json(['message' => 'Requête trop longue.'], Response::HTTP_REQUEST_ENTITY_TOO_LARGE);
        }
        $b = json_decode($r->getContent(), true);

        return \is_array($b) ? $b : self::json(['message' => 'Requête invalide.'], Response::HTTP_BAD_REQUEST);
    }
}
