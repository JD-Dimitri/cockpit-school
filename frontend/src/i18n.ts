// Traduction de l'interface (I18N, demandes de l'auteur : « go i18n », « Fais anglais » le 24/11/2026,
// « implementer les autres langues (i18n) » le 26/11/2026).
// Étape 2 : langues (fr, en, de, it, es, ja, ar ; chinois, coréen et hindi retirés le 02/12/2026) pour l'en-tête, les menus, le bandeau, le pied de page,
// l'accueil public et l'accueil connecté. Le reste (moteur du simulateur, cours, QCM, documents) suivra.
// La langue choisie est mémorisée (clé « cs-lang »). Une clé absente dans une langue retombe sur le français.
import { useEffect, useState } from 'react';
import fr from '../assets/flags/fr.svg';
import en from '../assets/flags/en.svg';
import de from '../assets/flags/de.svg';
import it from '../assets/flags/it.svg';
import es from '../assets/flags/es.svg';
import ja from '../assets/flags/ja.svg';
import ar from '../assets/flags/ar.svg';

export const LANGS = [
  { code: 'fr', name: 'Français' },
  { code: 'en', name: 'English' },
  { code: 'de', name: 'Deutsch' },
  { code: 'it', name: 'Italiano' },
  { code: 'es', name: 'Español' },
  { code: 'ja', name: '日本語' },
  { code: 'ar', name: 'العربية' },
] as const;
export type Lang = (typeof LANGS)[number]['code'];
const KEY = 'cs-lang';
const svg = (s: string) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
export const FLAGS: Record<Lang, string> = {
  fr: svg(fr), en: svg(en), de: svg(de), it: svg(it), es: svg(es), ja: svg(ja), ar: svg(ar),
};
/** Sens d'écriture : l'arabe s'écrit de droite à gauche (appliqué aux seuls textes traduits). */
export const dirOf = (l: Lang): 'rtl' | 'ltr' => (l === 'ar' ? 'rtl' : 'ltr');

const FR = {
  'nav.simulateur': 'Simulateur', 'nav.cours': 'Cours', 'nav.back': 'Retour', 'nav.dev': 'Développeur', 'nav.admin': 'Admin', 'nav.signup': 'Créer un compte', 'nav.login': 'Connexion', 'demo.user': 'Démonstration hors ligne',
  'nav.aria': 'Navigation principale', 'lang.label': 'Langue', 'lang.mt': 'Textes pas encore relus : traduits automatiquement par le navigateur (Chrome), sur l’appareil', 'loading': 'Chargement…', 'login.required': 'Connexion requise…',
  'demo': "Version de démonstration hors ligne (sans compte), réservée aux essais. En ligne, le simulateur et les cours s'ouvrent après connexion.",
  'foot': 'Simulateur pédagogique : ne pas utiliser pour la navigation réelle. Données : statuts [RÉFÉRENCÉ] / [ESTIMÉ] / [SIMULÉ] affichés là où elles servent.',
  'home.h1': 'De zéro à la licence de pilote, et au-delà',
  'home.lead': "Version Pro en construction : interface React, 3D Three.js, et bientôt les comptes élèves (Symfony). Le simulateur d'origine fonctionne déjà ici, sans perte, pendant que ses modules sont portés un par un.",
  'card.sim.t': 'Simulateur', 'card.sim.d': 'Le simulateur complet : 8 appareils, parcours guidés, contrôle aérien, pannes, examens.',
  'card.cours.t': 'Cours', 'card.cours.d': "L'Académie : du premier cours au métier de pilote de ligne, avec QCM corrigés.",
  'card.apt.t': 'Aéroports', 'card.apt.d': 'Aéroports et pistes utilisés, avec leurs coordonnées.',
  'home.meta': 'Données extraites le {d} du moteur {e}.',
  'wel.h1': 'Apprendre à piloter, du premier cours au métier de pilote',
  'wel.lead': 'COCKPIT SCHOOL - PLANE SIMULATOR est une école de pilotage en ligne : cours, parcours guidés et simulateur de vol. Créez votre compte pour y accéder.',
  'intro.replay': "Revoir l'introduction", 'intro.sound': "Activer le son", 'intro.mute': "Couper le son", 'intro.alt': "Vidéo d'introduction COCKPIT SCHOOL - PLANE SIMULATOR : « Embarquez dès maintenant »",
    'wel.signup': 'Créer un compte', 'wel.login': 'Se connecter',
  'wel.p1t': 'Des parcours de pilote complets', 'wel.p1d': "De la visite prévol à l'arrêt des moteurs, sur avions de ligne, avion d'affaires, avion école et hélicoptères.",
  'wel.p2t': 'Une école théorique', 'wel.p2d': "Des cours du premier pas jusqu'au métier de pilote de ligne, avec exercices corrigés, téléchargeables en PDF.",
  'wel.p3t': 'Un simulateur de vol 3D', 'wel.p3d': 'Poste de pilotage, contrôle aérien, météo, pannes et examens, dans le navigateur.',
  'wel.p4t': 'Des données sourcées', 'wel.p4d': 'Chaque valeur porte son statut : référencée, calculée, estimée ou simulée.',
};
export type Key = keyof typeof FR;

const T: Record<Lang, Partial<Record<Key, string>>> = {
  fr: FR,
  en: {
    'nav.simulateur': 'Simulator', 'nav.cours': 'Courses', 'nav.back': 'Back', 'nav.dev': 'Developer', 'nav.admin': 'Admin', 'nav.signup': 'Create an account', 'nav.login': 'Log in', 'demo.user': 'Offline demo',
    'nav.aria': 'Main navigation', 'lang.label': 'Language', 'lang.mt': 'Texts not yet reviewed: translated automatically by the browser (Chrome), on the device', 'loading': 'Loading…', 'login.required': 'Login required…',
    'demo': 'Offline demonstration version (no account), for testing only. Online, the simulator and the courses open after logging in.',
    'foot': 'Training simulator: not for real-world navigation. Data: [REFERENCED] / [ESTIMATED] / [SIMULATED] status shown where it is used.',
    'home.h1': "From zero to a pilot's licence, and beyond",
    'home.lead': 'Pro version under construction: React interface, Three.js 3D, and soon student accounts (Symfony). The original simulator already runs here, with nothing lost, while its modules are ported one by one.',
    'card.sim.t': 'Simulator', 'card.sim.d': 'The full simulator: 8 aircraft, guided flights, air traffic control, failures, exams.',
    'card.cours.t': 'Courses', 'card.cours.d': 'The Academy: from the first lesson to airline pilot, with corrected quizzes.',
    'card.apt.t': 'Airports', 'card.apt.d': 'Airports and runways used, with their coordinates.',
    'home.meta': 'Data extracted on {d} from engine {e}.',
    'wel.h1': 'Learn to fly, from the first lesson to a pilot career',
    'wel.lead': 'COCKPIT SCHOOL - PLANE SIMULATOR is an online flight school: courses, guided flights and a flight simulator. Create your account to get access.',
    'intro.replay': "Replay the intro", 'intro.sound': "Sound on", 'intro.mute': "Sound off", 'intro.alt': "COCKPIT SCHOOL - PLANE SIMULATOR intro video: “Board now”",
    'wel.signup': 'Create an account', 'wel.login': 'Log in',
    'wel.p1t': 'Complete pilot journeys', 'wel.p1d': 'From the pre-flight walkaround to engine shutdown, on airliners, a business jet, a trainer and helicopters.',
    'wel.p2t': 'A ground school', 'wel.p2d': 'Courses from the very first step to airline pilot, with corrected exercises, downloadable as PDF.',
    'wel.p3t': 'A 3D flight simulator', 'wel.p3d': 'Cockpit, air traffic control, weather, failures and exams, in the browser.',
    'wel.p4t': 'Sourced data', 'wel.p4d': 'Every value carries its status: referenced, calculated, estimated or simulated.',
  },
  de: {
    'nav.simulateur': 'Simulator', 'nav.cours': 'Kurse', 'nav.back': 'Zurück', 'nav.dev': 'Entwickler', 'nav.admin': 'Admin', 'nav.signup': 'Konto erstellen', 'nav.login': 'Anmelden', 'demo.user': 'Offline-Demo',
    'nav.aria': 'Hauptnavigation', 'lang.label': 'Sprache', 'lang.mt': 'Noch nicht geprüfte Texte: automatisch vom Browser (Chrome) auf dem Gerät übersetzt', 'loading': 'Wird geladen…', 'login.required': 'Anmeldung erforderlich…',
    'demo': 'Offline-Demoversion (ohne Konto), nur zum Testen. Online öffnen sich Simulator und Kurse nach der Anmeldung.',
    'foot': 'Lernsimulator: nicht für die reale Navigation verwenden. Daten: Status [BELEGT] / [GESCHÄTZT] / [SIMULIERT] wird dort angezeigt, wo sie verwendet werden.',
    'home.h1': 'Von null zur Pilotenlizenz – und darüber hinaus',
    'home.lead': 'Pro-Version im Aufbau: React-Oberfläche, 3D mit Three.js und bald Schülerkonten (Symfony). Der ursprüngliche Simulator läuft hier bereits vollständig, während seine Module nach und nach portiert werden.',
    'card.sim.t': 'Simulator', 'card.sim.d': 'Der komplette Simulator: 8 Luftfahrzeuge, geführte Flüge, Flugsicherung, Störungen, Prüfungen.',
    'card.cours.t': 'Kurse', 'card.cours.d': 'Die Akademie: von der ersten Lektion bis zum Linienpiloten, mit korrigierten Tests.',
    'card.apt.t': 'Flughäfen', 'card.apt.d': 'Verwendete Flughäfen und Pisten mit ihren Koordinaten.',
    'home.meta': 'Daten vom {d} aus dem Simulator {e} übernommen.',
    'wel.h1': 'Fliegen lernen – von der ersten Lektion bis zum Pilotenberuf',
    'wel.lead': 'COCKPIT SCHOOL - PLANE SIMULATOR ist eine Online-Flugschule: Kurse, geführte Flüge und Flugsimulator. Erstellen Sie Ihr Konto, um Zugang zu erhalten.',
    'intro.replay': "Intro erneut abspielen", 'intro.sound': "Ton an", 'intro.mute': "Ton aus", 'intro.alt': "Einführungsvideo von COCKPIT SCHOOL - PLANE SIMULATOR",
    'wel.signup': 'Konto erstellen', 'wel.login': 'Anmelden',
    'wel.p1t': 'Vollständige Pilotenabläufe', 'wel.p1d': 'Vom Vorflug-Check bis zum Abstellen der Triebwerke, auf Verkehrsflugzeugen, Businessjet, Schulflugzeug und Hubschraubern.',
    'wel.p2t': 'Eine Theorieschule', 'wel.p2d': 'Kurse vom ersten Schritt bis zum Linienpiloten, mit korrigierten Übungen, als PDF herunterladbar.',
    'wel.p3t': 'Ein 3D-Flugsimulator', 'wel.p3d': 'Cockpit, Flugsicherung, Wetter, Störungen und Prüfungen – im Browser.',
    'wel.p4t': 'Belegte Daten', 'wel.p4d': 'Jeder Wert trägt seinen Status: belegt, berechnet, geschätzt oder simuliert.',
  },
  it: {
    'nav.simulateur': 'Simulatore', 'nav.cours': 'Corsi', 'nav.back': 'Indietro', 'nav.dev': 'Sviluppatore', 'nav.admin': 'Admin', 'nav.signup': 'Crea un account', 'nav.login': 'Accedi', 'demo.user': 'Demo offline',
    'nav.aria': 'Navigazione principale', 'lang.label': 'Lingua', 'lang.mt': 'Testi non ancora revisionati: tradotti automaticamente dal browser (Chrome), sul dispositivo', 'loading': 'Caricamento…', 'login.required': 'Accesso richiesto…',
    'demo': "Versione dimostrativa offline (senza account), riservata alle prove. Online, il simulatore e i corsi si aprono dopo l'accesso.",
    'foot': 'Simulatore didattico: non usare per la navigazione reale. Dati: stato [REFERENZIATO] / [STIMATO] / [SIMULATO] indicato dove vengono usati.',
    'home.h1': 'Da zero alla licenza di pilota, e oltre',
    'home.lead': "Versione Pro in costruzione: interfaccia React, 3D Three.js e presto gli account studente (Symfony). Il simulatore originale funziona già qui, senza perdite, mentre i suoi moduli vengono portati uno alla volta.",
    'card.sim.t': 'Simulatore', 'card.sim.d': 'Il simulatore completo: 8 velivoli, percorsi guidati, controllo del traffico aereo, avarie, esami.',
    'card.cours.t': 'Corsi', 'card.cours.d': "L'Accademia: dalla prima lezione al mestiere di pilota di linea, con quiz corretti.",
    'card.apt.t': 'Aeroporti', 'card.apt.d': 'Aeroporti e piste utilizzati, con le loro coordinate.',
    'home.meta': 'Dati estratti il {d} dal motore {e}.',
    'wel.h1': 'Imparare a pilotare, dalla prima lezione al mestiere di pilota',
    'wel.lead': "COCKPIT SCHOOL - PLANE SIMULATOR è una scuola di volo online: corsi, percorsi guidati e simulatore di volo. Crea il tuo account per accedervi.",
    'intro.replay': "Rivedi l'introduzione", 'intro.sound': "Attiva l'audio", 'intro.mute': "Disattiva l'audio", 'intro.alt': "Video introduttivo di COCKPIT SCHOOL - PLANE SIMULATOR",
    'wel.signup': 'Crea un account', 'wel.login': 'Accedi',
    'wel.p1t': 'Percorsi completi da pilota', 'wel.p1d': "Dal giro d'ispezione prevolo allo spegnimento dei motori, su aerei di linea, business jet, aereo scuola ed elicotteri.",
    'wel.p2t': 'Una scuola teorica', 'wel.p2d': 'Corsi dal primo passo al mestiere di pilota di linea, con esercizi corretti, scaricabili in PDF.',
    'wel.p3t': 'Un simulatore di volo 3D', 'wel.p3d': 'Cabina di pilotaggio, controllo del traffico aereo, meteo, avarie ed esami, nel browser.',
    'wel.p4t': 'Dati con fonti', 'wel.p4d': 'Ogni valore riporta il suo stato: referenziato, calcolato, stimato o simulato.',
  },
  es: {
    'nav.simulateur': 'Simulador', 'nav.cours': 'Cursos', 'nav.back': 'Volver', 'nav.dev': 'Desarrollador', 'nav.admin': 'Admin', 'nav.signup': 'Crear una cuenta', 'nav.login': 'Iniciar sesión', 'demo.user': 'Demo sin conexión',
    'nav.aria': 'Navegación principal', 'lang.label': 'Idioma', 'lang.mt': 'Textos aún no revisados: traducidos automáticamente por el navegador (Chrome), en el dispositivo', 'loading': 'Cargando…', 'login.required': 'Se requiere iniciar sesión…',
    'demo': 'Versión de demostración sin conexión (sin cuenta), solo para pruebas. En línea, el simulador y los cursos se abren tras iniciar sesión.',
    'foot': 'Simulador didáctico: no usar para la navegación real. Datos: estado [REFERENCIADO] / [ESTIMADO] / [SIMULADO] indicado donde se usan.',
    'home.h1': 'De cero a la licencia de piloto, y más allá',
    'home.lead': 'Versión Pro en construcción: interfaz React, 3D con Three.js y pronto las cuentas de alumno (Symfony). El simulador original ya funciona aquí, sin pérdidas, mientras sus módulos se migran uno a uno.',
    'card.sim.t': 'Simulador', 'card.sim.d': 'El simulador completo: 8 aeronaves, recorridos guiados, control aéreo, averías, exámenes.',
    'card.cours.t': 'Cursos', 'card.cours.d': 'La Academia: de la primera clase al oficio de piloto de línea aérea, con cuestionarios corregidos.',
    'card.apt.t': 'Aeropuertos', 'card.apt.d': 'Aeropuertos y pistas utilizados, con sus coordenadas.',
    'home.meta': 'Datos extraídos el {d} del motor {e}.',
    'wel.h1': 'Aprender a pilotar, de la primera clase al oficio de piloto',
    'wel.lead': 'COCKPIT SCHOOL - PLANE SIMULATOR es una escuela de vuelo en línea: cursos, recorridos guiados y simulador de vuelo. Cree su cuenta para acceder.',
    'intro.replay': "Ver de nuevo la introducción", 'intro.sound': "Activar sonido", 'intro.mute': "Silenciar", 'intro.alt': "Vídeo de introducción de COCKPIT SCHOOL - PLANE SIMULATOR",
    'wel.signup': 'Crear una cuenta', 'wel.login': 'Iniciar sesión',
    'wel.p1t': 'Recorridos de piloto completos', 'wel.p1d': 'De la inspección prevuelo a la parada de motores, en aviones de línea, avión de negocios, avión escuela y helicópteros.',
    'wel.p2t': 'Una escuela teórica', 'wel.p2d': 'Cursos desde el primer paso hasta piloto de línea aérea, con ejercicios corregidos, descargables en PDF.',
    'wel.p3t': 'Un simulador de vuelo 3D', 'wel.p3d': 'Cabina, control aéreo, meteorología, averías y exámenes, en el navegador.',
    'wel.p4t': 'Datos con fuentes', 'wel.p4d': 'Cada valor indica su estado: referenciado, calculado, estimado o simulado.',
  },
  ja: {
    'nav.simulateur': 'シミュレーター', 'nav.cours': 'コース', 'nav.back': '戻る', 'nav.dev': '開発者', 'nav.admin': '管理', 'nav.signup': 'アカウント作成', 'nav.login': 'ログイン', 'demo.user': 'オフラインデモ',
    'nav.aria': 'メインナビゲーション', 'lang.label': '言語', 'lang.mt': '未校閲のテキスト：ブラウザ（Chrome）が端末上で自動翻訳しています', 'loading': '読み込み中…', 'login.required': 'ログインが必要です…',
    'demo': 'オフラインのデモ版（アカウント不要）で、試用専用です。オンラインでは、シミュレーターとコースはログイン後に開きます。',
    'foot': '教育用シミュレーターです。実際の航法には使用しないでください。データ：使用箇所に [出典あり] / [推定] / [シミュレーション] の区分を表示しています。',
    'home.h1': 'ゼロからパイロットライセンスへ、そしてその先へ',
    'home.lead': 'Pro 版を構築中：React インターフェース、Three.js による 3D、まもなく生徒アカウント（Symfony）。元のシミュレーターはすでにここで欠けることなく動作しており、各モジュールを順次移植しています。',
    'card.sim.t': 'シミュレーター', 'card.sim.d': '完全なシミュレーター：8 機種、ガイド付きフライト、航空管制、故障、試験。',
    'card.cours.t': 'コース', 'card.cours.d': 'アカデミー：最初の授業からエアラインパイロットまで、採点付きクイズ付き。',
    'card.apt.t': '空港', 'card.apt.d': '使用している空港と滑走路、その座標。',
    'home.meta': '{d} にエンジン {e} から抽出したデータ。',
    'wel.h1': '最初の授業からパイロットの仕事まで、操縦を学ぶ',
    'wel.lead': 'COCKPIT SCHOOL - PLANE SIMULATOR はオンラインの飛行学校です：コース、ガイド付きフライト、フライトシミュレーター。アカウントを作成して利用できます。',
    'intro.replay': "イントロをもう一度見る", 'intro.sound': "音声オン", 'intro.mute': "音声オフ", 'intro.alt': "COCKPIT SCHOOL - PLANE SIMULATOR の紹介動画",
    'wel.signup': 'アカウント作成', 'wel.login': 'ログイン',
    'wel.p1t': '完全なパイロット手順', 'wel.p1d': '飛行前点検からエンジン停止まで。旅客機、ビジネスジェット、練習機、ヘリコプター。',
    'wel.p2t': '学科スクール', 'wel.p2d': '最初の一歩からエアラインパイロットまでのコース。採点付き演習、PDF でダウンロード可能。',
    'wel.p3t': '3D フライトシミュレーター', 'wel.p3d': 'コックピット、航空管制、気象、故障、試験をブラウザで。',
    'wel.p4t': '出典のあるデータ', 'wel.p4d': 'すべての値に区分を表示：出典あり、計算、推定、シミュレーション。',
  },
  ar: {
    'nav.simulateur': 'المحاكي', 'nav.cours': 'الدروس', 'nav.back': 'رجوع', 'nav.dev': 'المطوّر', 'nav.admin': 'الإدارة', 'nav.signup': 'إنشاء حساب', 'nav.login': 'تسجيل الدخول', 'demo.user': 'عرض تجريبي دون اتصال',
    'nav.aria': 'التنقل الرئيسي', 'lang.label': 'اللغة', 'lang.mt': 'نصوص لم تُراجع بعد: يترجمها المتصفح (Chrome) تلقائيًا على الجهاز', 'loading': 'جارٍ التحميل…', 'login.required': 'يلزم تسجيل الدخول…',
    'demo': 'نسخة تجريبية دون اتصال (بلا حساب)، مخصصة للتجربة فقط. عبر الإنترنت، يُفتح المحاكي والدروس بعد تسجيل الدخول.',
    'foot': 'محاكٍ تعليمي: لا يُستخدم للملاحة الفعلية. البيانات: تُعرض الحالة [موثّق] / [تقديري] / [محاكى] حيث تُستخدم.',
    'home.h1': 'من الصفر إلى رخصة الطيار، وما بعدها',
    'home.lead': 'النسخة الاحترافية قيد الإنشاء: واجهة React، وثلاثي الأبعاد Three.js، وقريبًا حسابات الطلاب (Symfony). المحاكي الأصلي يعمل هنا بالفعل كاملًا، بينما تُنقل وحداته واحدة تلو الأخرى.',
    'card.sim.t': 'المحاكي', 'card.sim.d': 'المحاكي الكامل: 8 طائرات، رحلات موجّهة، مراقبة جوية، أعطال، امتحانات.',
    'card.cours.t': 'الدروس', 'card.cours.d': 'الأكاديمية: من الدرس الأول إلى مهنة طيار الخطوط الجوية، مع اختبارات مصحّحة.',
    'card.apt.t': 'المطارات', 'card.apt.d': 'المطارات والمدارج المستخدمة مع إحداثياتها.',
    'home.meta': 'بيانات مستخرجة في {d} من المحرك {e}.',
    'wel.h1': 'تعلّم الطيران، من الدرس الأول إلى مهنة الطيار',
    'wel.lead': 'COCKPIT SCHOOL - PLANE SIMULATOR مدرسة طيران عبر الإنترنت: دروس ورحلات موجّهة ومحاكي طيران. أنشئ حسابك للوصول إليها.',
    'intro.replay': "إعادة المقدمة", 'intro.sound': "تشغيل الصوت", 'intro.mute': "كتم الصوت", 'intro.alt': "فيديو تعريفي لـ COCKPIT SCHOOL - PLANE SIMULATOR",
    'wel.signup': 'إنشاء حساب', 'wel.login': 'تسجيل الدخول',
    'wel.p1t': 'مسارات طيار كاملة', 'wel.p1d': 'من الفحص قبل الطيران إلى إيقاف المحركات، على طائرات الركاب وطائرة رجال الأعمال وطائرة التدريب والمروحيات.',
    'wel.p2t': 'مدرسة نظرية', 'wel.p2d': 'دروس من الخطوة الأولى إلى طيار الخطوط الجوية، مع تمارين مصحّحة، قابلة للتنزيل بصيغة PDF.',
    'wel.p3t': 'محاكي طيران ثلاثي الأبعاد', 'wel.p3d': 'قمرة القيادة والمراقبة الجوية والطقس والأعطال والامتحانات، في المتصفح.',
    'wel.p4t': 'بيانات موثّقة المصدر', 'wel.p4d': 'كل قيمة تحمل حالتها: موثّقة أو محسوبة أو تقديرية أو محاكاة.',
  },
};

function stored(): Lang {
  try { const v = localStorage.getItem(KEY); return (LANGS.find((x) => x.code === v)?.code ?? 'fr') as Lang; } catch { return 'fr'; }
}
let current: Lang = stored();
const subs = new Set<(l: Lang) => void>();
/** Langue active (hors React). */
export const getLang = () => current;
/** Abonnement hors React au changement de langue (traducteur TRADTOT). */
export function onLang(f: (l: Lang) => void) { subs.add(f); return () => { subs.delete(f); }; }

export function setLang(l: Lang) {
  current = l;
  try { localStorage.setItem(KEY, l); } catch { /* mémoire seulement */ }
  document.documentElement.lang = l;
  subs.forEach((f) => f(l));
}
/** Langue active + fonction de traduction ; le composant se redessine quand la langue change. */
export function useLang(): [Lang, (k: Key, v?: Record<string, string>) => string] {
  const [l, set] = useState<Lang>(current);
  useEffect(() => { subs.add(set); document.documentElement.lang = current; return () => { subs.delete(set); }; }, []);
  return [l, (k: Key, v?: Record<string, string>) => {
    let s = T[l][k] ?? FR[k];
    if (v) for (const [a, b] of Object.entries(v)) s = s.split('{' + a + '}').join(b);
    return s;
  }];
}
/** Format de date propre à la langue (accueil). */
export const LOCALE: Record<Lang, string> = { fr: 'fr-FR', en: 'en-GB', de: 'de-DE', it: 'it-IT', es: 'es-ES', ja: 'ja-JP', ar: 'ar' };
