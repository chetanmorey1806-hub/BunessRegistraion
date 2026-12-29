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

## 7. WhatsApp wallet & templates (admin)

- **WhatsApp Wallet** (`/admin/whatsapp`, and the green ₹ balance in the admin header): every WhatsApp message sent from the admin panel is listed with the person's name, number, date & time, purpose, the message, who sent it and its cost. Filter by name/number, purpose and dates; export CSV; see the wallet history (money added / messages).
- The wallet starts at **₹30,000**. Each message takes **₹0.20** (change with `WHATSAPP_MESSAGE_PRICE` in `server/.env`). Use **Add money** to recharge. When the balance can't pay for a message, sending is refused.
- **WhatsApp Templates** (`/admin/whatsapp-templates`): ready-made messages with blanks like `{{name}}`, `{{service}}`, `{{order_no}}` that are filled in automatically.
- Green WhatsApp buttons on Website Enquiries, Partner Applications, Referral Leads, White-Label Orders (list and detail) and Partner Enquiries open the send dialog. Sending saves the message, takes ₹0.20 and opens WhatsApp (Web or app) with the message ready — press send in WhatsApp.
- Tables: `whatsapp_templates`, `whatsapp_messages`, `whatsapp_wallet_txns` (created by `npm run db:init`; safe to run again).

## 8. Login with Google

The admin and partner login pages show a **Sign in with Google** button once a Google Client ID is set.

1. Open Google Cloud Console, then **APIs & Services → Credentials → Create credentials → OAuth client ID**, and choose **Web application**.
2. Under **Authorised JavaScript origins**, add every address the site is opened from, for example `http://localhost:5173` and `https://registernow.in`.
3. Put the Client ID in `server/.env` as `GOOGLE_CLIENT_ID=...` and restart the API. No client secret is needed.

Who can sign in:

- **Admins:** a Google account whose email matches an admin account.
- **Partners:** a Google account whose email matches an approved partner account. Pending or inactive partners get the same message as with a password.
- If a partner's Google email isn't registered yet, they are taken to the registration form with their name and email filled in.

## 9. Articles (blog) and customer accounts

**Articles**
- Public pages: `/articles` (search, category filter, featured article) and `/articles/:slug`.
- Admin → **Articles**: write, edit, publish or keep as draft, schedule with a future date, mark as featured, choose a cover image. Writing format: empty line = new paragraph, `## ` = heading, `- ` = bullet, `**bold**`, `[text](/services)` = link.
- Six starter articles are added by `npm run db:init`.

**Customer accounts**
- Navbar has **Customer Login** and **Register** (`/customer/login`, `/customer/register`); Google sign-in works here too and creates the account on first use.
- Customers get **My Account** (`/account`): request a service, follow its status (Received → Expert assigned → Work in progress), edit profile, change password.
- A customer's request is saved as a website enquiry (source `customer`), so it appears in Admin → Website Enquiries. Admin → **Customers** lists all accounts and can disable one.
- After updating an existing installation, run `npm run db:init` once to create the new `customers` and `articles` tables.

## 10. Tools (calendars & calculators)

- Navbar → **Tools**: `/tools` hub, `/tools/compliance-calendar`, `/tools/gst-calendar`, `/tools/income-tax-calendar`, `/tools/company-calendar`, and `/tools/calculators/{gst|income-tax|hra|emi}`.
- Calendars show each month's due dates with countdowns, "Coming up next", Add to Google Calendar, and a month download (.ics).
- Due-date rules live in `client/src/lib/compliance.js`; tax slabs and calculator formulas in `client/src/lib/taxcalc.js` (income tax: FY 2025-26). Update these files when the government extends a date or changes slabs.

## 11. Payments, status updates, pricing, FAQ & SEO

**Online payments (Razorpay)**
- Admin → Website Enquiries → **Documents · Payment** on a request: set the total fee. The customer then sees Fee / Paid / Balance and a **Pay online** button on their request (UPI, card, net banking, wallets).
- Each payment gets a receipt number (`RN-2026-00001`) and a printable receipt (Print / Save as PDF) in My Account. The customer and the admin get an email.
- Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and (recommended) `RAZORPAY_WEBHOOK_SECRET` in `server/.env`. Without them the payment card shows "Online payment will be available soon".

**Automatic status updates**
- When the admin changes a request's status, the customer gets an email with a link to the request. With the WhatsApp Cloud API variables set (see `.env.example`), a WhatsApp template message is sent too and recorded in the WhatsApp wallet.

**Pricing & FAQ**
- `/pricing`: packages for company registration, GST and ITR, from `client/src/lib/packages.js`. **Check the prices there before going live.**
- `/faq`: questions from `client/src/lib/faqs.js`, with FAQ structured data for Google.

**Google reviews**
- Set `GOOGLE_PLACES_API_KEY` and `GOOGLE_PLACE_ID` in `server/.env`. Reviews are cached for 6 hours. Without them the home page shows your own testimonials.

**Google Analytics & Search Console**
- Set `VITE_GA_ID` and/or `VITE_GSC_VERIFICATION` (see `client/.env.example`) and rebuild. Then submit `https://www.registernow.in/sitemap.xml` in Search Console.

**Marathi & Hindi**
- Menus, footer and main headings use hand-checked Marathi/Hindi words from `client/src/lib/i18n.jsx` when a visitor picks मराठी or हिन्दी; the rest of the page is translated by Google. Add more lines there to hand-translate more text.

**Static hosting (Vercel without the API)**
- Services and articles fall back to built-in copies (`client/src/data/services.json`, `client/src/data/articles.json`) so those pages still work. Forms, login, payments and admin need the API to be hosted too (for example Render or Railway with MySQL) and `VITE_API_URL` (client) set to its address, with the Vercel URL added to `CLIENT_URL` (server).
