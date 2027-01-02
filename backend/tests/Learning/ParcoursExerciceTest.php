<?php

namespace App\Tests\Learning;

use App\Learning\ParcoursExercice;
use PHPUnit\Framework\TestCase;

/** Règle d'ouverture des corrections : aucun raccourci, à la seconde près. */
final class ParcoursExerciceTest extends TestCase
{
    private const VIDE = ['debut' => null, 'fin' => null, 'prolonge' => false, 'suite' => false, 'ouverte' => false, 'reussi' => false, 'indice' => false, 'apresCorrection' => false];

    private function parcours(array $o = []): ParcoursExercice
    {
        return new ParcoursExercice($o + json_decode((string) file_get_contents(__DIR__.'/../../content/exercices/regles.json'), true));
    }

    public function testFullPathUntilStop(): void
    {
        $p = $this->parcours();
        self::assertSame('ferme', $p->phase(self::VIDE, 1000));
        self::assertNull($p->agir(self::VIDE, 'correction', 1000), 'pas de correction sans essai');
        $e = $p->agir(self::VIDE, 'commencer', 1000);
        self::assertSame('essai', $p->phase($e, 1599));
        self::assertNull($p->agir($e, 'correction', 1599));
        self::assertNull($p->agir($e, 'commencer', 1100), 'le compte à rebours ne repart pas de zéro');
        self::assertSame('attente', $p->phase($e, 1600), 'dix minutes sans rallonge : la correction reste fermée');
        self::assertNull($p->agir($e, 'correction', 99999));
        $e = $p->agir($e, 'prolonger', 1300);
        self::assertSame(2200, $e['fin'], 'vingt minutes en tout');
        self::assertNull($p->agir($e, 'prolonger', 1400), 'une seule rallonge');
        self::assertNull($p->agir($e, 'correction', 2199));
        self::assertSame('choix', $p->phase($e, 2200));
        self::assertTrue($p->agir($e, 'correction', 2200)['ouverte']);
        $e = $p->agir($e, 'continuer', 2210);
        self::assertSame('suite', $p->phase($e, 2509));
        self::assertNull($p->agir($e, 'correction', 2509));
        self::assertSame('stop', $p->phase($e, 2510));
        self::assertTrue($p->peutOuvrir($e, 2510));
        self::assertFalse($this->parcours(['correction_apres_stop' => false])->peutOuvrir($e, 2510), 'choix réglable');
    }

    public function testHintOnlyAfterDelay(): void
    {
        $p = $this->parcours();
        self::assertFalse($p->indicePermis(self::VIDE, 5000));
        $e = $p->agir(self::VIDE, 'commencer', 1000);
        self::assertFalse($p->indicePermis($e, 1299));
        self::assertTrue($p->indicePermis($e, 1300));
    }

    public function testAnswers(): void
    {
        $n = ['type' => 'nombre', 'attendu' => 20.0855, 'tolerance' => 0.06];
        self::assertTrue(ParcoursExercice::juger($n, 20.09));
        self::assertFalse(ParcoursExercice::juger($n, 20.2));
        self::assertFalse(ParcoursExercice::juger($n, '20.09'));
        $c = ['type' => 'choix', 'attendu' => [0, 2, 3]];
        self::assertTrue(ParcoursExercice::juger($c, [3, 0, 2, 2]));
        self::assertFalse(ParcoursExercice::juger($c, [0, 2]));
        self::assertNull(ParcoursExercice::juger(['type' => 'texte'], 'Je dérive W'));
    }

    public function testReadingACorrectionIsNeverASuccess(): void
    {
        self::assertSame('non-maitrise', ParcoursExercice::bilan(['debut' => 1, 'ouverte' => true] + self::VIDE, 3));
        self::assertSame('apres-correction', ParcoursExercice::bilan(['debut' => 1, 'ouverte' => true, 'reussi' => true, 'apresCorrection' => true] + self::VIDE, 3));
        self::assertSame('apres-indice', ParcoursExercice::bilan(['reussi' => true, 'indice' => true] + self::VIDE, 1));
        self::assertSame('autonome', ParcoursExercice::bilan(['reussi' => true] + self::VIDE, 1));
        self::assertSame('interrompu', ParcoursExercice::bilan(['debut' => 1] + self::VIDE, 0));
    }
}
