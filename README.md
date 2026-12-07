# Nombre Cars — plateforme de location de véhicules

Site public de Nombre Cars, agence basée à Agadir (FR / EN / AR, RTL inclus),
panneau d'administration et API, en Next.js 16 (App Router) avec Prisma 7 sur SQLite.

## Ce qui est dans le dépôt

| Emplacement | Rôle |
| --- | --- |
| `app/[lang]/(public)/` | pages publiques : accueil, catalogue, détail, réservation, contenu |
| `app/[lang]/admin/` | panneau d'administration (flotte, réservations, factures, payements, paramètres…) |
| `app/api/` | API publique (`/api/booking`) et API d'administration (`/api/admin/...`) |
| `lib/` | règles métier : disponibilité, prix, factures, rôles, paramètres |
| `i18n/` | dictionnaires des trois langues, dont les messages d'erreur API |
| `prisma/schema.prisma` | modèle de données |
| `scripts/backup.js` | sauvegarde vérifiée de la base |

La base de travail est le fichier indiqué par `DATABASE_URL` dans `.env`
(`file:./dev.db`, donc `dev.db` **à la racine** du projet).

## Installation

```bash
npm install
cp .env.example .env        # puis renseigner les valeurs réelles
npx prisma generate         # régénère le client Prisma
npx prisma db push          # crée la base à partir de prisma/schema.prisma
node scripts/bootstrap-admin.mjs   # crée le premier compte SUPER_ADMIN
npm run dev                 # http://localhost:3000
```

`.env` est ignoré par git : aucun mot de passe ni clé n'entre dans le dépôt.
`ADMIN_EMAIL` et `ADMIN_PASSWORD` servent uniquement à `bootstrap-admin.mjs`
(à relancer avec `--reset` pour réaligner le mot de passe du compte existant) :
il n'existe aucune inscription publique d'administrateur. Les comptes
supplémentaires se créent depuis `/admin/staff`.

`NEXT_PUBLIC_SITE_URL` alimente `sitemap.xml`, `robots.txt` et les URLs
absolues : en production, remplacez `http://localhost:3000` par le domaine
public avant de compiler.

## Migrations

L'état actuel du projet : `prisma/dev.db` a été obtenu avec `prisma db push`
et `prisma/migrations/` ne contient encore aucun fichier.

- **Passer sous migrations** (une fois, après sauvegarde) : modifier le
  schéma si besoin puis `npx prisma migrate dev --name init`. Si Prisma
  annonce une base non alignée, sauvegarder d'abord puis valider avec
  `npx prisma migrate resolve` — une réinitialisation (`reset`) efface les
  données.
- **Après chaque modification de schéma** : `npx prisma migrate dev --name
  <nom>` crée `prisma/migrations/<horodatage>_<nom>/migration.sql` et
  l'applique. Le fichier est ensuite commité ; on ne modifie jamais une
  migration déjà appliquée.
- **En production** : `npx prisma migrate deploy` applique les migrations en
  attente sans jamais proposer de réinitialisation ; `npx prisma migrate
  status` indique ce qui reste à appliquer.

## Sauvegarde et restauration

```bash
npm run backup                                        # -> backups/nombre-cars-<horodatage>.db
node scripts/backup.js --verify backups/<fichier>.db  # contrôle sans rien modifier
node scripts/backup.js --out D:\sauvegardes           # autre destination
```

La copie est faite avec l'API de sauvegarde en ligne de SQLite : le serveur
peut rester démarré. Le script échoue (code de sortie non nul) si le fichier
copié ne passe pas `PRAGMA quick_check`, s'il ne contient aucune table, ou si
le nombre de lignes d'une table change pendant la copie — auquel cas il faut
reprendre la sauvegarde. `backups/` est ignoré par git.

**Restaurer** :

1. arrêter `npm run dev` ;
2. renommer le `dev.db` en place (il sert de filet si la restauration échoue) ;
3. copier le fichier de sauvegarde à l'emplacement de `DATABASE_URL` ;
4. `node scripts/backup.js --verify <chemine_restauré>` puis relancer le
   serveur et ouvrir une page qui lit réellement la base (catalogue, liste des
   réservations).

**Quand sauvegarder** : avant toute `migrate`, avant une modification de
paramètres en production, et quotidiennement en production. Une copie doit
exister hors de la machine.

## Vérification

Le projet n'embarque pas de suite de tests automatisée dans le dépôt. Les
contrôles mis au point pendant le développement sont des scripts Node
exécutés localement depuis `_scratch/` (dossier ignoré par git) ; ils
supposent un serveur démarré et, pour ceux qui pilotent un vrai navigateur, un
Chrome lancé en mode débogage :

```bash
npm run dev                            # ou le script de démarrage habituel
npx tsc --noEmit                       # types
node _scratch/site-flows.js            # parcours du site public
node _scratch/admin-invoices.js        # facturation (API + navigateur)
node _scratch/backup-restore.js        # sauvegarde et restauration
CDP_PORT=9335 node _scratch/admin-contrast.js   # lisibilité du panneau
```

## Rôles de l'administration

`SUPER_ADMIN`, `MANAGER`, `AGENT`, `FINANCE`, `FLEET_MANAGER`. La matrice
rôles → modules se lit dans [`lib/access.ts`](lib/access.ts) ; chaque page et
chaque route d'administration vérifie le module concerné, et un compte sans
droit est renvoyé vers `/admin/forbidden` (réponses `403 FORBIDDEN` pour l'API).
