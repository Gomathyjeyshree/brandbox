# BrandBox website and CMS

The marketing website for BrandBox (events, branding, brand activation and exhibition stalls, Chennai and Coimbatore), with a built-in admin panel for managing every piece of public content.

- **Public site:** Home, About, Services, Portfolio (filterable, with project pages and a lightbox) and Contact (enquiry form, phone, WhatsApp, map). Portfolio is left out of the menu until **Admin → Contact & social → Show Portfolio in the menu** is switched on; client logos are on the home page.
- **Admin at `/admin`:** dashboard; Home, About and Contact editors; CRUD for services, projects (multi-upload gallery with drag-and-drop ordering) and clients; enquiry inbox with status history; account settings; user roles.

Stack: Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4, Motion, GSAP + ScrollTrigger, Lenis, MySQL 8 / MariaDB 10.4+ + Prisma 7, Cloudinary (optional), Zod.

---

## 1. Local setup

Requirements: Node.js 20.19+ (22 LTS recommended).

```bash
npm install
cp .env.example .env          # then fill in SESSION_SECRET and SEED_ADMIN_PASSWORD
```

Start a database. Either use your own MySQL 8 or MariaDB 10.4+ and set `DATABASE_URL`, or, on Windows with XAMPP installed, run a private copy of its MariaDB (XAMPP's own databases are not touched):

```bash
npm run db:start              # keep this terminal open; data lives in ./.mysqldata
```

In a second terminal:

```bash
npx prisma migrate deploy     # create the tables
npm run db:seed               # BrandBox content, portfolio, clients and the first admin
npm run dev                   # http://localhost:3000
```

Sign in at <http://localhost:3000/admin> with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`. Change the password under **Account** after the first sign-in.

The seed is safe to re-run. It never overwrites existing content. Page content and settings are only created if missing. Services, projects and clients are only added when their tables are empty. The admin account is only created if its email doesn't exist yet.

### Useful scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run typecheck` | Route type generation + TypeScript |
| `npm run lint` | ESLint |
| `npm run db:start` | Private MariaDB from XAMPP on port 3307 |
| `npm run db:migrate` | Create a new migration after editing `prisma/schema.prisma` |
| `npm run db:deploy` | Apply migrations (production) |
| `npm run db:seed` | Seed content |
| `npm run db:studio` | Prisma Studio |
| `npm run db:export` | Whole database as `brandbox-mysql.sql`, for phpMyAdmin |
| `npx tsx scripts/copy-from-postgres.mts` | One-off: copies the old PostgreSQL content into MySQL |

---

## 2. Content model

All public text, images, statistics and links come from the database and are edited in the admin.

| Admin page | Controls |
| --- | --- |
| Home page | Hero heading, text, video/image and buttons; about intro; statistics; event formats; featured projects; "Why BrandBox" items; closing CTA |
| About page | Intro, body text, images, highlights, process steps |
| Services | The services (title, text, image, linked project category), order and visibility |
| Projects | Title, slug, category, client, location, date, description, featured/published, gallery of images and videos |
| Clients | Logos, names, websites, order and visibility |
| Contact & social | Company name, contact person, phone, WhatsApp, email, head and branch office addresses, Google Maps links, business hours, Portfolio menu switch, footer text, social links |
| Enquiries | Contact-form submissions: search, status filter (New, Contacted, Completed), notes and history, delete |
| SEO | Title, description, keywords and share image for every page, website address, indexing switch, Google/Bing verification (sitemap.xml and robots.txt are generated) |
| Account / Users | Profile, password, and (Admins only) other admin accounts with Admin or Editor roles |

Statistics are only what the portfolio supports (services offered, clients and projects shown). Add new figures only when they are verified.

Wrap words in `*asterisks*` in headings to colour them with the accent colour.

### Caching

Public pages are rendered on the server and cached with `"use cache"` and tags (`settings`, `home`, `about`, `services`, `projects`, `clients`). Every admin save calls `updateTag(...)` for the affected tag, so changes show on the site immediately while unchanged pages stay cached. Cached entries also refresh hourly.

Unknown `/portfolio/<slug>` URLs show the custom 404 page with a `noindex` tag. Slugs that were prerendered at build time return HTTP 404. With Cache Components, slugs checked at request time keep a 200 status because the page shell has already been sent. Search engines treat these as soft 404s and don't index them. This is standard Next.js behaviour.

---

## 3. Media uploads

Uploads go through `POST /api/admin/upload`. The endpoint:

- requires a signed-in admin and a same-origin request;
- is rate limited per user;
- identifies the file by its content, not its name;
- accepts only JPG, PNG, WebP and GIF images (10 MB max) and MP4 and WebM videos (100 MB max).

- **Cloudinary (recommended for production):** set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET`. Files go to the `CLOUDINARY_FOLDER` folder, and removed files are deleted from Cloudinary.
- **Local disk (default):** files are written to `UPLOAD_DIR` and served from `/media/...`, with range requests for video. On hosts with an ephemeral filesystem (Vercel, most containers), use Cloudinary or mount a persistent volume.

Bundled portfolio images live in `public/portfolio`, `public/clients` and `public/brand`. Hero and service videos live in `public/video`. They are stock footage, so check the licence before replacing it with your own reels.

---

## 4. Security

- **Admin sessions:**
  - Signed JWTs (HS256), stored in an `httpOnly`, `SameSite=Lax` cookie (`Secure` in production) that expires after 8 hours.
  - Passwords are hashed with bcrypt (cost 12).
  - Login is rate limited: 20 attempts per IP and 5 per email every 15 minutes. Unknown emails take as long to check as known ones.
- **Access checks:**
  - `src/proxy.ts` redirects signed-out visitors away from `/admin`.
  - Every admin page and server action checks the session again in the data layer (`src/lib/auth/dal.ts`).
  - User management requires the Admin role.
- **Input and CSRF:**
  - All server inputs are validated with Zod.
  - Server actions are protected against CSRF by Next.js origin checks. The upload route checks `Origin` itself.
- **Enquiry form:** validated, rate limited (5 per hour per IP) and protected by a honeypot field.
- **Headers:** security headers are set in `next.config.ts`. Secrets are only read from environment variables. `.env` files, the local database and uploads are git-ignored.

The rate limiter is in-memory, which is fine for a single server. If you run several instances, back it with Redis or similar.

---

## 5. Deployment

You need:

1. A MySQL 8 or MariaDB 10.4+ database. In `DATABASE_URL`, write special characters in the password as percent codes (`@` is `%40`, `#` is `%23`, `/` is `%2F`).
2. The environment variables from `.env.example`, set on the host. Use a new random `SESSION_SECRET` and set `NEXT_PUBLIC_SITE_URL` to the real domain.
3. To build and start:

```bash
npm ci
npx prisma migrate deploy
npm run db:seed        # first deploy only
npm run build
npm start
```

**cPanel hosting (GoDaddy and similar):** needs Node.js 20.19+, 22.12+ or 24+. Create the database and its user in cPanel. To take the current content along, run `npm run db:export` and import the file in phpMyAdmin instead of running `migrate deploy` and `db:seed`; later updates still use `npx prisma migrate deploy`. The file contains enquiries and admin password hashes, so do not share it. Use Cloudinary for uploads, or an `UPLOAD_DIR` outside the app folder.

**Vercel:** import the repository and add the environment variables. Set the build command to `prisma migrate deploy && npm run build`. Use Cloudinary for uploads.

**VPS or Docker:** run the same commands behind a reverse proxy such as Nginx or Caddy that sets `X-Forwarded-For` and `X-Forwarded-Host`. Use Cloudinary, or keep `UPLOAD_DIR` on a persistent disk.

The local database helper (`npm run db:start`) is for development only.
