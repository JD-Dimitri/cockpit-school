<?php

namespace App\Controller;

use App\Entity\FlightLog;
use App\Entity\FlightReport;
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
use Symfony\Component\Validator\Validator\ValidatorInterface;
use Twig\Environment;

/**
 * Parcours horodatés, comptes rendus d'accident et enseignements (20/12/2026).
 * Chacun ne voit que les siens. L'e-mail part seulement vers l'adresse du compte connecté : le serveur ne peut pas servir à écrire à des tiers.
 */
#[Route('/api/v1')]
final class FlightController
{
    private const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
    private const HEADERS = ['Cache-Control' => 'no-store, private'];
    private const MAX_FLIGHTS = 5000;
    private const MAX_REPORTS = 300;
    private const MAX_REPORT_BYTES = 1_500_000;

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
        foreach (\array_slice(\is_array($b['lessons'] ?? null) ? $b['lessons'] : [], 0, 40) as $l) {
            if (\is_array($l) && \is_string($l['procedure'] ?? null) && \is_string($l['texte'] ?? null)) {
                $r->lessons[] = ['procedure' => mb_substr($l['procedure'], 0, 120), 'texte' => mb_substr($l['texte'], 0, 600)];
            }
        }

        return $this->save($r, true, $r->toArray(...));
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

    /** Envoi réel par le serveur (Symfony Mailer), à l'adresse du compte connecté seulement. */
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
        try {
            $mailer->send((new Email())->from($from)->to($user->getEmail())
                ->subject('COCKPIT SCHOOL — '.$r->title)
                ->text("Bonjour {$user->getName()},\n\nVoici le compte rendu de votre exercice sur simulateur du ".$r->occurredAt->format('d/m/Y à H:i')." (UTC).\nIl est joint en PDF.\n\nCOCKPIT SCHOOL - PLANE SIMULATOR")
                ->attach($this->render($r), self::name($r), 'application/pdf'));
        } catch (\Throwable) {
            return self::json(['message' => 'L\'e-mail n\'a pas pu partir. Réessayez plus tard.'], Response::HTTP_BAD_GATEWAY);
        }

        return self::json(['message' => 'E-mail envoyé à '.$user->getEmail().'.']);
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
