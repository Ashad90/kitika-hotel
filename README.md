# Kitika Hotel - Site Web Officiel

Refonte complète du site du **Kitika Hotel** (Bangui, République Centrafricaine). Architecture moderne, design premium, performances optimisées. Ce projet a été réalisé par Christ Redemona alias Ashad (Pseudo Dev).

## Structure du projet

```
kitika-hotel/
├── frontend/     # Site public (Next.js, React 18, Tailwind, Framer Motion)
└── backend/      # API + Dashboard Admin (Next.js, Drizzle, Better Auth)
```

## Technologies

### Frontend
- **Next.js 15** (App Router)
- **React 18** + TypeScript
- **Tailwind CSS 4**
- **Framer Motion** (animations)
- **Bun** (gestionnaire de paquets)

### Backend
- **Next.js 15**
- **Drizzle ORM** + Neon PostgreSQL
- **Better Auth** (authentification)
- **Cloudinary** (stockage images/vidéos)
- **TanStack Query**
- **pnpm** (gestionnaire de paquets)

## Démarrage rapide

### Prérequis
- Node.js 18+
- Bun (frontend)
- pnpm (backend)
- Compte Neon (PostgreSQL)
- Compte Cloudinary

### 1. Backend

```bash
cd backend
cp .env.example .env   # Configurer DATABASE_URL, CLOUDINARY_*, BETTER_AUTH_*
pnpm install
pnpm db:push          # Créer les tables
pnpm dev              # http://localhost:3001
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env   # NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
bun install
bun dev                # http://localhost:3000
```

### 3. Premier administrateur

1. Insérer manuellement un email dans la table `admin_pending` (via Drizzle Studio ou SQL)
2. Aller sur http://localhost:3001/admin/signup et créer le compte
3. Se connecter sur http://localhost:3001/admin/login
4. Accéder au Dashboard pour gérer les articles

## Pages du site

| Route | Description |
|-------|-------------|
| `/` | Accueil, widget réservation |
| `/chambres` | Catalogue chambres & suites |
| `/restauration` | Restaurant & bar |
| `/services` | Services & événements |
| `/blog` | Articles / événements publiés par l'admin (redirect `/actualites` → `/blog`) |
| `/contact` | Formulaire, POI, FAQ |

## Design system

- **Fond** : `#f9f9f9`
- **Accent or** : `#dba765`
- **Titres** : Iosevka (police technique premium)
- **Corps** : Roboto Flex
- **Bordures** : `1px solid #dba765` sur cartes et composants

## Performances (Core Web Vitals)

- LCP < 2,5s (Next.js Image optimization, formats WebP)
- CLS < 0,1 (layout stable)
- Animations Framer Motion sans impact LCP

## Licence

Propriétaire - Kitika Hotel.
