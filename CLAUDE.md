# CLAUDE.md

Guide pour travailler sur ce projet. À lire avant toute modification.

## Le projet

App de prise de rendez-vous avec **négociation automatique du créneau** (nom à définir).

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

1. Compte prestataire et page publique (`/:slug`).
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

### Police (Google Fonts)

Une seule police dans toute l'interface : **Geist** (400, 500, 600), via le token `font-sans` appliqué sur `body`. Ne pas en ajouter d'autre, ni pour les titres ni pour les horaires.

| Usage | Style |
| --- | --- |
| Titres | `font-medium tracking-tight` : la hiérarchie vient de la taille et de la graisse |
| Texte, formulaires | `font-normal` |
| Boutons, libellés | `font-medium` |
| Horaires et dates | `tabular-nums` (chiffres alignés dans le calendrier) |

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
@import url("https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap");
@import "tailwindcss";

@theme {
  --font-sans: "Geist", system-ui, sans-serif;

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
