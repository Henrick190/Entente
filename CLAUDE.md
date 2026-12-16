# CLAUDE.md

Guide pour travailler sur ce projet. À lire avant toute modification.

## Le projet

**Entente** est une app de prise de rendez-vous avec **négociation automatique du créneau**.

- Chaque prestataire a une page publique accessible par un lien perso (`/:slug`), sur le principe d'un Linktree.
- Le client choisit un créneau libre. Le prestataire accepte ou refuse.
- En cas de refus, l'app calcule un nouveau créneau compatible avec les disponibilités et les préférences des deux parties, et le propose. Les allers-retours continuent jusqu'à un accord.
- Ce qui la différencie de Calendly ou Cal.com : la négociation après un refus.

Le cahier des charges complet de la V1 est dans le doc du projet. Ne rien ajouter hors du périmètre V1 sans le demander.

## Stack

| Partie | Outil |
| --- | --- |
| Frontend | React (Vite), Tailwind, React Router |
| Backend | NestJS |
| Base de données | PostgreSQL sur Neon |
| Auth | Better Auth (prestataires uniquement) |
| E-mails | Resend (ou équivalent) |
| IA | LLM gratuit (Groq) pour lire les préférences |
| Tâches planifiées | `@nestjs/schedule` |

Frontend et backend sont dans **un seul dépôt**, dans les dossiers `frontend/` et `backend/`. Chacun a son propre `package.json` : lancer les commandes npm depuis le dossier concerné. Ce fichier s'applique aux deux ; les sections propres à une partie le précisent.

## Utilisateurs

- **Prestataire** : a un compte et un espace admin. Gère sa page, ses disponibilités, ses créneaux bloqués, ses préférences, et répond aux demandes.
- **Client** : pas de compte. Il suit et répond à sa demande grâce à un lien unique (token) reçu par e-mail.

## Périmètre V1

1. Compte prestataire (inscription, connexion, gestion et suppression du compte) et page publique (`/:slug`).
2. Disponibilités hebdomadaires et créneaux bloqués ponctuels, découpés en créneaux selon la durée du RDV.
3. Réservation par le client, avec blocage temporaire du créneau.
4. Négociation : accepter, refuser, contre-proposition calculée par l'algorithme.
5. E-mails à chaque étape, avec un lien direct pour répondre.
6. Préférences en langage naturel, transformées en règles par l'IA.

Hors V1 (ne pas coder sans demande) : synchro Google Calendar / Outlook, notifications push, rappels, plusieurs types de RDV, liens de visio, personnalisation de la page, statistiques.

## Règles métier à ne jamais casser

### L'IA comprend, le code décide
- L'IA sert **uniquement** à transformer une préférence écrite en texte libre en règles structurées (JSON validé par un schéma).
- Le choix des créneaux est fait par un **algorithme déterministe**. Ne jamais demander au LLM de choisir ou d'inventer un créneau.
- Toujours valider la sortie du LLM. Si elle est invalide, ne pas l'enregistrer et renvoyer une erreur claire.
- Afficher les règles comprises à l'utilisateur pour qu'il les vérifie.

### Aucun double rendez-vous
- Les chevauchements sont interdits **au niveau de la base de données** : contrainte d'exclusion PostgreSQL (`EXCLUDE USING gist`) sur un `tstzrange`, avec l'extension `btree_gist`.
- La contrainte porte sur les créneaux bloqués temporairement **et** les RDV confirmés d'un même prestataire.
- Ne jamais se reposer uniquement sur une vérification dans le code.

### Blocage temporaire
- Un créneau en attente de réponse est bloqué **24 h maximum**.
- Une tâche planifiée fait expirer les demandes sans réponse et libère le créneau.

### Négociation
- Statuts d'une demande : `PENDING_PROVIDER` → `COUNTER_PROPOSED` → `PENDING_CLIENT` → `CONFIRMED` / `REFUSED` / `EXPIRED`.
- Toute transition passe par une seule fonction de service qui vérifie qu'elle est autorisée. Pas de changement de statut ailleurs.
- Après **3 contre-propositions refusées**, proposer plusieurs créneaux au choix au lieu d'une nouvelle contre-proposition.

### Adresse de la page (`/:slug`)
Le prestataire peut changer l'adresse de sa page. Le problème : ses liens déjà partagés (réseaux, cartes de visite) cesseraient de marcher, et quelqu'un d'autre pourrait reprendre l'ancienne adresse et recevoir ses clients. La solution :

- **Une adresse utilisée n'est jamais réattribuée.** Une table `provider_slugs` garde toutes les adresses, actuelles et anciennes. `slug` y est unique **au niveau de la base de données**, et un index unique partiel garantit une seule adresse actuelle par prestataire.
- **Les anciennes adresses redirigent** vers l'adresse actuelle. L'API renvoie toujours l'adresse actuelle ; le frontend remplace l'URL.
- **Un changement tous les 30 jours au maximum**, vérifié côté backend. Le prestataire peut reprendre une de ses anciennes adresses.
- **Le slug est aussi le nom d'utilisateur** pour se connecter. Après un changement, seul le nouveau permet de se connecter : une ancienne adresse redirige les clients, mais ne sert plus d'identifiant. L'e-mail marche toujours. L'interface doit le dire partout où on choisit ce nom.
- **Confirmation d'identité** avant le changement : mot de passe, ou nouvelle connexion Google si le compte n'a pas de mot de passe.
- **E-mail d'alerte** au prestataire après chaque changement.
- **Changement atomique** : ancienne et nouvelle adresse sont mises à jour dans une même transaction. Si deux personnes demandent la même adresse, c'est la contrainte d'unicité qui tranche.
- **Adresses réservées** : aucun slug ne peut masquer une page du site (`connexion`, `compte`...). Toute nouvelle route à la racine doit être ajoutée à `RESERVED_SLUGS` ; un test le vérifie.
- Format : 3 à 30 caractères, minuscules sans accent, chiffres et tirets. Normaliser et valider côté backend aussi.
- **Ne jamais utiliser le slug comme référence** : les demandes et les RDV pointent vers l'identifiant du prestataire, et le lien client repose sur son token.
- Après la suppression d'un compte, ses adresses restent bloquées, mais sans lien avec la personne (RGPD).

### Mots de passe
On mise sur la longueur et le refus des mots de passe devinables, sans imposer majuscule, chiffre ou symbole : ces règles mènent à « Motdepasse1! ».

- 12 caractères au minimum, 128 au maximum. Tous les caractères sont acceptés, espaces compris.
- Refusés : ceux qui contiennent le nom ou l'e-mail, les mots de passe courants, les suites et les répétitions (`src/auth/passwordRules.ts`).
- **Le backend refait toutes ces vérifications** : celles du frontend servent seulement à guider.
- Le backend refuse aussi les mots de passe déjà présents dans des fuites de données (plugin « Have I Been Pwned » de Better Auth, qui n'envoie que le début de l'empreinte).
- Ces règles s'appliquent à la création et au changement, **jamais à la connexion**.
- Nombre d'essais de connexion limité par compte et par adresse IP.
- Après un changement de mot de passe : déconnecter les autres appareils et prévenir par e-mail.
- Ne jamais enregistrer ni journaliser un mot de passe en clair.

### Dates et fuseaux horaires
- Tout est stocké en **UTC** (`timestamptz`).
- L'affichage se fait dans le fuseau de chaque utilisateur (France, US, Antilles).
- Chaque prestataire a un fuseau horaire enregistré ; ses disponibilités hebdomadaires sont interprétées dans ce fuseau.

## Conventions de code

- TypeScript strict dans le frontend et le backend. Pas de `any`.
- Backend : un module NestJS par domaine (`auth`, `providers`, `availability`, `bookings`, `negotiation`, `preferences`, `mail`).
- Validation des entrées avec des DTO (`class-validator`) côté backend.
- La logique de calcul des créneaux est isolée dans des fonctions pures, faciles à tester.
- Tests unitaires obligatoires pour : le découpage des créneaux, le calcul des contre-propositions, les transitions de statut.
- Noms de code (variables, fonctions, fichiers) en anglais ; textes affichés à l'utilisateur en français.
- Secrets uniquement dans `.env`, jamais dans le code. Tenir `.env.example` à jour.

## Direction artistique (frontend)

Couleurs « Forêt », police unique Geist. Tous les tokens sont définis dans `src/index.css` via `@theme` (Tailwind v4). Ne jamais utiliser de couleur ou de police en dur dans les composants : toujours passer par ces tokens.

### Police

Une seule police dans toute l'interface : **Geist** (400, 500, 600), via le token `font-sans` appliqué sur `body`. Ne pas en ajouter d'autre, ni pour les titres ni pour les horaires. Elle est hébergée dans le projet (paquet `@fontsource-variable/geist`) : ne pas la charger depuis Google Fonts, qui recevrait l'adresse IP des visiteurs (RGPD).

| Usage | Style |
| --- | --- |
| Titres | `font-medium tracking-tight` : la hiérarchie vient de la taille et de la graisse |
| Texte, formulaires | `font-normal` |
| Boutons, libellés | `font-medium` |
| Horaires et dates | `tabular-nums` (chiffres alignés dans le calendrier) |

### Logo

Le mot coupé en deux lignes, « ent » (`ink`) au-dessus de « ente » (`primary`) : deux personnes qui disent la même chose.

- Dans l'app : toujours passer par le composant `src/components/Logo.tsx`.
- Hors de l'app (réseaux sociaux, impression) : `public/logo.svg`, en tracés.
- Sous 40 px de haut environ, le mot devient illisible : utiliser le « e » blanc sur carré vert (`public/favicon.svg`).
- Ne pas changer ses couleurs, ni l'écrire sur une seule ligne. Dans les phrases, écrire « Entente ».

### Couleurs

| Token | Valeur | Usage |
| --- | --- | --- |
| `background` | `#F5F7F5` | Fond des pages |
| `surface` | `#FFFFFF` | Cartes, modales |
| `ink` | `#13201B` | Texte principal |
| `ink-muted` | `#4A5A53` | Texte secondaire |
| `line` | `#DCE3DE` | Bordures, séparateurs |
| `primary` | `#1F6B52` | Accent : bouton principal, liens, sélection |
| `primary-hover` | `#185742` | Survol du bouton principal |
| `primary-soft` | `#E3EFEA` | Fond léger (créneau sélectionné, mise en avant) |
| `amber` | `#D9932B` | Couleur secondaire, avec parcimonie |

### Statuts (badges uniquement)

| Statut | Fond | Texte |
| --- | --- | --- |
| En attente | `pending-bg` `#FAEEDA` | `pending-text` `#633806` |
| Confirmé | `confirmed-bg` `#E1F5EE` | `confirmed-text` `#085041` |
| Refusé | `refused-bg` `#FCEBEB` | `refused-text` `#791F1F` |
| Expiré | `expired-bg` `#EFEFEF` | `expired-text` `#444444` |

### Config `src/index.css`

```css
@import "@fontsource-variable/geist";
@import "tailwindcss";

@theme {
  --font-sans: "Geist Variable", system-ui, sans-serif;

  --color-background: #F5F7F5;
  --color-surface: #FFFFFF;
  --color-ink: #13201B;
  --color-ink-muted: #4A5A53;
  --color-line: #DCE3DE;

  --color-primary: #1F6B52;
  --color-primary-hover: #185742;
  --color-primary-soft: #E3EFEA;

  --color-amber: #D9932B;

  --color-pending-bg: #FAEEDA;
  --color-pending-text: #633806;
  --color-confirmed-bg: #E1F5EE;
  --color-confirmed-text: #085041;
  --color-refused-bg: #FCEBEB;
  --color-refused-text: #791F1F;
  --color-expired-bg: #EFEFEF;
  --color-expired-text: #444444;

  --ease-soft: cubic-bezier(0.22, 1, 0.36, 1);
  --animate-rise: rise 400ms var(--ease-soft) both;
  --animate-fade: fade 400ms var(--ease-soft) both;

  @keyframes rise {
    from { opacity: 0; transform: translateY(8px); }
  }
  @keyframes fade {
    from { opacity: 0; }
  }
}

body {
  @apply bg-background text-ink font-sans antialiased;
}
```

### Règles visuelles

- Un seul bouton `primary` par écran (en général « Accepter » ou « Réserver »). Les autres actions sont en bordure `line`.
- Les couleurs de statut servent uniquement aux badges, jamais à la décoration.
- Interface plate et sobre : pas de dégradés, pas d'ombres marquées, pas de lueurs, pas d'emoji dans l'interface.
- Coins arrondis : `rounded-md` pour les boutons et champs, `rounded-xl` pour les cartes.

## Façon de travailler

- Avant une modification importante, expliquer le plan et attendre la validation.
- Faire des changements petits et ciblés, un sujet à la fois.
- Expliquer les choix techniques : le but est aussi d'apprendre, pas seulement d'avoir du code qui marche.
- Ne pas ajouter de dépendance sans en expliquer l'intérêt.
- Si une demande sort du périmètre V1 ou contredit une règle ci-dessus, le signaler avant de coder.
