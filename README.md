# RegisterNow — Website, Partner Portal & Admin Dashboard

Full-stack website for **RegisterNow**: business registration, taxation and compliance services, plus a **Referral Partnership** and a **White-Label Partnership** program.

| Layer    | Tech |
|----------|------|
| Frontend | React 18 + Vite, Tailwind CSS v4, React Router, lucide icons |
| Backend  | Node.js + Express |
| Database | MySQL 8 |
| Integrations | WhatsApp (click-to-chat), Google Maps embed, Email (SMTP via Nodemailer) |

```
ClientWebistr/
├── client/   React website + partner portal + admin dashboard
└── server/   Express REST API, MySQL schema, file uploads
```

## 1. Setup

```bash
# Backend
cd server
cp .env.example .env        # set DB_USER / DB_PASSWORD, JWT_SECRET, admin login, SMTP
npm install
npm run db:init             # creates the "registernow" database, tables, services & default admin
npm run dev                 # http://localhost:5000

# Frontend (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173  (proxies /api to :5000)
```

Default admin login (from `.env`): `admin@registernow.in` / `Admin@123`. Change it at **Admin → Settings** after the first login.

## 2. Production

```bash
cd client && npm run build      # outputs client/dist
cd ../server && npm start       # serves the API and the built site on PORT
```

Put it behind Nginx / a process manager such as PM2. Set `NODE_ENV=production`, a strong `JWT_SECRET`, and `CLIENT_URL` to your domain. Update the domain in `client/public/sitemap.xml`, `robots.txt` and `client/src/components/ui.jsx` (canonical URL).

## 3. What's included

**Public website**: Home, About, Services (filter + search), Service detail (features, documents, enquiry form, WhatsApp), Referral Partnership, White-Label Partnership, Partner Registration, Contact (enquiry form + Google Map), a floating WhatsApp button, and SEO (per-page title/meta, canonical, JSON-LD, sitemap, robots). The layout is responsive for mobile, tablet and desktop.

**Referral partner portal** (`/partner`): dashboard, submit leads, track lead status, commission ledger (CSV export), support enquiries, and profile with bank/UPI details.

**White-label partner portal** (`/partner`): dashboard, client management, service requests with document upload, order tracking timeline, download of deliverables, and support enquiries.

**Admin dashboard** (`/admin`):
- Overview KPIs and a 6-month trend.
- Partner applications: approve, reject or suspend, and set the commission rate.
- Referral leads: set status and deal value. Commission is calculated automatically and can be marked paid with a UTR.
- White-label orders: set status, add notes for the partner, and upload deliverables.
- Website enquiries: set status, add notes, and call or WhatsApp the client.
- Partner enquiries: reply to partner questions.
- Services: add, edit, hide or delete.
- Website content: hero text, stats, phone, WhatsApp, address, map and social links.
- Reports: filter by date range and export CSV.

**Emails**: admins are notified of new enquiries, applications, leads, orders and partner enquiries. Partners are emailed about approval, lead and order status changes, and replies. If `SMTP_HOST` is empty, emails are only logged to the console.

## 4. Commission flow

1. A partner submits a lead. Its status is **submitted**.
2. The admin moves it to contacted, then in progress, then **converted**, and enters the deal value.
3. The commission is set to deal value × the partner's rate, and the commission status becomes **pending**.
4. The admin approves it, then marks it **paid** with a date and payment reference. The partner sees all of this in **Commissions**.

## 5. Notes

- Uploaded files are stored in `server/uploads/`. They are not public: only the owning partner and admins can download them, through authenticated routes.
- Allowed upload types: PDF, images, Word, Excel, CSV and ZIP, up to 10 MB each.
- Testimonials, team names and the office address are placeholders. Edit them in `client/src/pages/Home.jsx` and `About.jsx`, or in **Admin → Website Content**.

## 6. Images

Photos are in `client/public/images/`. They are free stock photos from [Unsplash](https://unsplash.com/license), which may be used commercially without attribution.

The team photos (`team-*.jpg`) and testimonial photos (`person-*.jpg`) show stock models, not real staff or clients. Before going live, replace them with your real team and real client reviews: keep the same file names, or update `About.jsx` and `Home.jsx`.

The home page slider's slides are set in `client/src/pages/Home.jsx` (the `HeroSlider` `slides` list).
