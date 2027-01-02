# PRA_SECURITY — audit de sécurité (GO_PRA_TOTAL § 06-08)

Premier passage, 23/12/2026, par lecture du code et outils locaux. Référentiel visé : OWASP ASVS (niveau 1 pour la mise en ligne, niveau 2 pour l'espace administrateur) — la vérification point par point reste à faire.

## Contrôles effectués

| Point | Constat | Preuve |
|---|---|---|
| Secrets dans l'historique Git | aucun motif trouvé (11 familles de motifs) | balayage `git log --all -p` |
| Secrets dans le dépôt actuel | aucun ; `.env` versionné conforme à la convention Symfony (clés sensibles vides ou valeur d'exemple) | `tools/ups/verify.py` |
| Dépendances JavaScript | 1 vulnérabilité haute (`dompurify`) → corrigée, 0 restante | `npm audit` |
| Dépendances PHP | non vérifiable ici (Packagist inaccessible) → `composer audit` ajouté à la CI | CI |
| Authentification | `json_login`, mots de passe hachés (`auto`), limitation à 5 essais par 15 min | `security.yaml` |
| Autorisations côté serveur | `access_control` : `/api/admin` = ROLE_ADMIN, `/api` = ROLE_USER, exceptions publiques listées | `security.yaml` ; tests PHPUnit 401/403 existants |
| Cookies de session | `cookie_secure: auto`, `cookie_samesite: lax` (limite le CSRF sur les requêtes POST intersites) | `framework.yaml` |
| En-têtes | nosniff, X-Frame-Options SAMEORIGIN, Referrer-Policy, Permissions-Policy, HSTS en HTTPS, `no-store` sur les routes sensibles | `public.htaccess`, `SecurityHeadersSubscriber.php` |
| CSP | absente → ajoutée en mode observation | PRA-002 |
| Double authentification | absente | PRA-003 |
| Données médicales | aucune donnée médicale réelle dans le dépôt ; résultats du laboratoire stockés seulement sur l'appareil de l'élève | directive § 29, `labo/session.ts` |

## Reste à faire

Vérification ASVS point par point ; réinitialisation de mot de passe (durée de validité du jeton, réponse identique compte existant ou non) ; upload de fichiers (à recenser) ; CORS ; journalisation des événements sensibles ; CSP bloquante ; OWASP ZAP sur un environnement de test autorisé.
