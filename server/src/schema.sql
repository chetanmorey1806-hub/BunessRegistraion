-- RegisterNow database schema (MySQL 8)

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS partners (
  id INT AUTO_INCREMENT PRIMARY KEY,
  type ENUM('referral','whitelabel') NOT NULL,
  program VARCHAR(30) NULL, -- 'coworking' for co-working space partners (a kind of referral partner)
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL,
  company VARCHAR(160),
  profession VARCHAR(120),
  city VARCHAR(80),
  state VARCHAR(80),
  address VARCHAR(255),
  gst_number VARCHAR(20),
  pan_number VARCHAR(20),
  experience_years INT,
  message TEXT,
  bank_name VARCHAR(120),
  account_number VARCHAR(40),
  ifsc VARCHAR(20),
  upi_id VARCHAR(80),
  password_hash VARCHAR(255) NOT NULL,
  status ENUM('pending','approved','rejected','suspended') NOT NULL DEFAULT 'pending',
  commission_rate DECIMAL(5,2) NOT NULL DEFAULT 10.00,
  admin_notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  title VARCHAR(160) NOT NULL,
  category VARCHAR(80) NOT NULL,
  icon VARCHAR(40) DEFAULT 'FileText',
  short_desc VARCHAR(255),
  description TEXT,
  features TEXT,      -- JSON array of strings
  documents TEXT,     -- JSON array of strings
  price_from INT,
  timeline VARCHAR(60),
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS enquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160),
  phone VARCHAR(20) NOT NULL,
  service VARCHAR(160),
  message TEXT,
  source VARCHAR(40) DEFAULT 'contact',
  status ENUM('new','contacted','converted','closed') NOT NULL DEFAULT 'new',
  admin_notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS referral_leads (
  id INT AUTO_INCREMENT PRIMARY KEY,
  partner_id INT NOT NULL,
  client_name VARCHAR(120) NOT NULL,
  client_email VARCHAR(160),
  client_phone VARCHAR(20) NOT NULL,
  client_city VARCHAR(80),
  service VARCHAR(160) NOT NULL,
  notes TEXT,
  status ENUM('submitted','contacted','in_progress','converted','rejected') NOT NULL DEFAULT 'submitted',
  deal_value DECIMAL(12,2) DEFAULT 0,
  commission_amount DECIMAL(12,2) DEFAULT 0,
  commission_status ENUM('not_eligible','pending','approved','paid') NOT NULL DEFAULT 'not_eligible',
  paid_on DATE NULL,
  payment_ref VARCHAR(120),
  admin_notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS wl_clients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  partner_id INT NOT NULL,
  name VARCHAR(120) NOT NULL,
  business_name VARCHAR(160),
  email VARCHAR(160),
  phone VARCHAR(20),
  pan_number VARCHAR(20),
  address VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS wl_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_no VARCHAR(30) UNIQUE,
  partner_id INT NOT NULL,
  client_id INT NULL,
  service VARCHAR(160) NOT NULL,
  details TEXT,
  priority ENUM('normal','urgent') NOT NULL DEFAULT 'normal',
  status ENUM('received','documents_pending','in_progress','submitted_to_govt','completed','cancelled') NOT NULL DEFAULT 'received',
  quoted_price DECIMAL(12,2) DEFAULT NULL,
  admin_notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE CASCADE,
  FOREIGN KEY (client_id) REFERENCES wl_clients(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS wl_documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  request_id INT NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  stored_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(120),
  size INT,
  uploaded_by ENUM('partner','admin') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (request_id) REFERENCES wl_requests(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS partner_enquiries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  partner_id INT NOT NULL,
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  reply TEXT,
  status ENUM('open','answered','closed') NOT NULL DEFAULT 'open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  replied_at TIMESTAMP NULL,
  FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS site_content (
  content_key VARCHAR(80) PRIMARY KEY,
  content_value TEXT
);

-- ---------- Seed data ----------

INSERT IGNORE INTO site_content (content_key, content_value) VALUES
('hero_title', 'Start. Register. Manage. Grow. — Everything Your Business Needs, All in One Place.'),
('hero_subtitle', 'Company registration, GST, income tax and compliance services handled end-to-end by experienced professionals. Fast, transparent and 100% online.'),
('phone', '+91 98765 43210'),
('whatsapp', '919876543210'),
('email', 'info@registernow.in'),
('address', 'Office No. 12, Business Hub, FC Road, Pune, Maharashtra 411004'),
('office_hours', 'Mon – Sat: 10:00 AM – 7:00 PM'),
('map_query', 'FC Road, Pune, Maharashtra'),
('about_text', 'RegisterNow is a team of Chartered Accountants, Company Secretaries and legal professionals helping entrepreneurs, startups and MSMEs launch and run compliant businesses. From your first registration to annual filings, we handle the paperwork so you can focus on growth.'),
('stat_clients', '5000+'),
('stat_services', '30+'),
('stat_partners', '250+'),
('stat_cities', '120+'),
('facebook', '#'),
('instagram', '#'),
('linkedin', '#');

-- The other sub-services are added by src/utils/migrate.js (see src/utils/serviceCatalog.js).
INSERT IGNORE INTO services (slug, title, category, icon, short_desc, description, features, documents, price_from, timeline, sort_order) VALUES
('private-limited-company', 'Private Limited Company Registration', 'Business Registration & Incorporation', 'Building2',
 'Register your Pvt Ltd company with MCA — ideal for startups planning to raise funds.',
 'A Private Limited Company is the most popular legal structure for startups and growing businesses in India. It offers limited liability, separate legal identity and easy access to funding. We handle name approval, DSC, DIN, MOA/AOA drafting, SPICe+ filing, PAN, TAN and bank account opening support.',
 '["Name reservation (RUN / SPICe+)","2 Digital Signature Certificates","DIN for 2 directors","MOA & AOA drafting","Certificate of Incorporation","Company PAN & TAN","EPF & ESIC registration"]',
 '["PAN card of directors","Aadhaar card of directors","Passport size photos","Address proof of registered office","NOC from property owner","Latest bank statement / utility bill"]',
 6999, '7–10 working days', 1),
('llp-registration', 'LLP Registration', 'Business Registration & Incorporation', 'Users',
 'Limited Liability Partnership with lower compliance and flexible management.',
 'An LLP combines the flexibility of a partnership with the limited liability of a company. It is ideal for professional firms and small businesses that want lower compliance costs.',
 '["Name approval","DSC for 2 partners","DPIN","LLP agreement drafting","Certificate of Incorporation","LLP PAN & TAN"]',
 '["PAN & Aadhaar of partners","Photographs","Office address proof","NOC from owner"]',
 5999, '10–15 working days', 2),
('one-person-company', 'One Person Company (OPC)', 'Business Registration & Incorporation', 'User',
 'Start a company as a single founder with limited liability.',
 'An OPC lets a single entrepreneur enjoy the benefits of a company structure — limited liability and a separate legal entity — without needing a co-founder.',
 '["Name approval","1 DSC & DIN","MOA & AOA","Incorporation certificate","PAN & TAN"]',
 '["PAN & Aadhaar of director and nominee","Photograph","Office address proof"]',
 5499, '7–10 working days', 3),
('partnership-firm', 'Partnership Firm Registration', 'Business Registration & Incorporation', 'Handshake',
 'Draft a partnership deed and register your firm with the Registrar of Firms.',
 'A partnership firm is a simple structure for two or more people doing business together. We draft the deed, get it notarised and register it with the Registrar of Firms.',
 '["Partnership deed drafting","Stamp duty & notarisation","Firm PAN","Registration with RoF"]',
 '["PAN & Aadhaar of partners","Office address proof","Photographs"]',
 3999, '7–12 working days', 4),
('proprietorship', 'Sole Proprietorship Registration', 'Business Registration & Incorporation', 'Store',
 'The quickest way to start a small business in your own name.',
 'A sole proprietorship is the simplest business form. We help you get the registrations you need — GST, Udyam and Shop Act — to operate and open a current account.',
 '["GST registration","Udyam (MSME) registration","Shop & Establishment licence","Current account support"]',
 '["PAN & Aadhaar","Photograph","Business address proof"]',
 1999, '3–5 working days', 5),
('gst-registration', 'GST Registration', 'GST & Indirect Taxation', 'Receipt',
 'Get your GSTIN quickly with expert document checks and filing.',
 'GST registration is mandatory for businesses above the turnover threshold and for inter-state and e-commerce sellers. We prepare and file your application and respond to any department queries.',
 '["Eligibility check","Application filing","Query / clarification handling","GSTIN certificate"]',
 '["PAN of business / owner","Aadhaar","Photograph","Address proof","Bank statement / cancelled cheque"]',
 999, '2 working hours', 6),
('gst-return-filing', 'GST Return Filing', 'GST & Indirect Taxation', 'FileSpreadsheet',
 'Monthly / quarterly GSTR-1, GSTR-3B and annual returns filed on time.',
 'Avoid late fees and notices. A dedicated accountant reconciles your sales and purchases, claims eligible input tax credit and files your GST returns on time.',
 '["GSTR-1 & GSTR-3B","Input tax credit reconciliation","GSTR-9 annual return","Dedicated accountant"]',
 '["Sales & purchase invoices","GST login credentials","Bank statement"]',
 1499, 'Monthly', 7),
('income-tax-return', 'Income Tax Return Filing', 'Income Tax & Direct Taxation', 'Calculator',
 'ITR filing for salaried people, professionals and businesses.',
 'Get your income tax return prepared and filed by experts, making sure you claim every eligible deduction while staying fully compliant.',
 '["Tax computation","Deduction planning","ITR filing & e-verification","Notice support"]',
 '["PAN & Aadhaar","Form 16 / income proofs","Bank statements","Investment proofs"]',
 799, '1–3 working days', 8),
('tds-return-filing', 'TDS Return Filing', 'Income Tax & Direct Taxation', 'Percent',
 'Quarterly TDS returns (24Q, 26Q) with Form 16/16A generation.',
 'We compute TDS, file quarterly returns and generate Form 16/16A certificates to keep your business compliant.',
 '["TDS computation","24Q / 26Q filing","Form 16 / 16A","Correction returns"]',
 '["TAN","Payment challans","Deductee details"]',
 1499, 'Quarterly', 9),
('roc-annual-filing', 'ROC Annual Compliance', 'ROC & Corporate Compliance', 'ShieldCheck',
 'AOC-4, MGT-7 and DIR-3 KYC filings for companies and LLPs.',
 'Every company and LLP must file annual returns with the MCA. We prepare your financial statements, board resolutions and statutory forms to avoid heavy penalties.',
 '["AOC-4 & MGT-7 / Form 8 & 11","DIR-3 KYC","Board resolutions","Statutory registers"]',
 '["Audited financials","Incorporation documents","Director details"]',
 7999, 'Annual', 10),
('accounting-bookkeeping', 'Accounting & Bookkeeping', 'Accounting & Bookkeeping', 'BookOpen',
 'Monthly bookkeeping, payroll and MIS reports by qualified accountants.',
 'Keep clean books all year round. We handle bookkeeping, payroll, bank reconciliation and monthly MIS so you always know where your business stands.',
 '["Bookkeeping in Tally / Zoho","Bank reconciliation","Payroll processing","Monthly MIS reports"]',
 '["Bank statements","Invoices & bills","Payroll data"]',
 2999, 'Monthly', 11),
('msme-udyam-registration', 'MSME / Udyam Registration', 'Licences & Registrations', 'BadgeCheck',
 'Get your Udyam certificate and unlock government benefits for MSMEs.',
 'Udyam registration gives MSMEs access to priority lending, subsidies, protection against delayed payments and many government schemes.',
 '["Udyam certificate","Classification check","Updating existing registration"]',
 '["Aadhaar of owner","PAN","Business details","Bank details"]',
 499, '1–2 working days', 12),
('trademark-registration', 'Trademark Registration', 'Licences & Registrations', 'Award',
 'Protect your brand name and logo with a registered trademark.',
 'A registered trademark protects your brand identity across India. We run a trademark search, select the right class, file the application and track it until registration.',
 '["Comprehensive TM search","Class selection","Application filing","Objection reply support"]',
 '["Logo / brand name","Applicant ID & address proof","Udyam certificate (for 50% fee benefit)"]',
 4999, 'Filing in 2 days', 13),
('fssai-license', 'FSSAI Food License', 'Licences & Registrations', 'Utensils',
 'Basic, state and central FSSAI registration for food businesses.',
 'Every food business — manufacturers, restaurants, cloud kitchens and traders — needs an FSSAI licence. We help you pick the right category and get licensed.',
 '["Category assessment","Application filing","Licence certificate","Renewal reminders"]',
 '["Photo ID","Address proof","List of food products","Premises proof"]',
 1999, '7–30 working days', 14),
('import-export-code', 'Import Export Code (IEC)', 'Licences & Registrations', 'Globe',
 'Get your IEC from DGFT to start importing and exporting.',
 'An IEC is mandatory for import and export businesses in India. We prepare and file your DGFT application so you can trade internationally.',
 '["DGFT application","IEC certificate","Lifetime validity","Annual update support"]',
 '["PAN","Aadhaar","Cancelled cheque","Address proof"]',
 1499, '2–3 working days', 15);

-- ============================================================================
-- WhatsApp: templates, every message sent, and the wallet that pays for them.
-- Each message costs WHATSAPP_MESSAGE_PRICE (default ₹0.20), taken from the
-- wallet. The wallet opens with ₹30,000. Balance = credits − debits.
-- ============================================================================
CREATE TABLE IF NOT EXISTS whatsapp_templates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  purpose VARCHAR(40) NOT NULL DEFAULT 'general',
  body TEXT NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_wa_tpl_name (name),
  KEY idx_wa_tpl_purpose (purpose, is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS whatsapp_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  to_number VARCHAR(20) NOT NULL,
  party_type VARCHAR(30) NULL,            -- enquiry | partner | lead | wl_order | partner_enquiry | other
  party_id INT NULL,
  party_name VARCHAR(200) NULL,
  purpose VARCHAR(40) NOT NULL DEFAULT 'general',
  template_id INT NULL,
  ref_no VARCHAR(80) NULL,
  message TEXT NOT NULL,
  channel VARCHAR(20) NOT NULL DEFAULT 'wa.me',
  cost DECIMAL(10,2) NOT NULL DEFAULT 0.20,
  sent_by INT NULL,
  sent_by_name VARCHAR(120) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_wa_msg_created (created_at),
  KEY idx_wa_msg_purpose (purpose),
  KEY idx_wa_msg_party (party_type, party_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS whatsapp_wallet_txns (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kind ENUM('credit','debit') NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  message_id INT NULL,
  note VARCHAR(255) NULL,
  created_by INT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_wa_txn_kind (kind),
  KEY idx_wa_txn_message (message_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- The opening ₹30,000, added once.
INSERT INTO whatsapp_wallet_txns (kind, amount, note)
  SELECT 'credit', 30000.00, 'Opening balance' FROM DUAL
  WHERE NOT EXISTS (SELECT 1 FROM whatsapp_wallet_txns WHERE note = 'Opening balance');

INSERT IGNORE INTO whatsapp_templates (name, purpose, body) VALUES
('Enquiry follow-up', 'enquiry_followup',
 'Hello {{name}},\n\nThank you for contacting *RegisterNow* about *{{service}}*. 🙏\n\nOur expert will call you shortly to guide you through the process, documents and fees.\n\nYou can reply to this message with any questions.\n\nRegards,\n{{admin_name}}\n*RegisterNow* — Start. Register. Grow.\n📞 {{company_phone}}'),
('Partner approved', 'partner_approved',
 'Hello {{name}},\n\nCongratulations! 🎉 Your *{{partner_type}} Partner* account with *RegisterNow* has been approved.\n\nLog in to your partner portal here:\n{{login_link}}\n\nWe look forward to growing together.\n\nRegards,\n{{admin_name}}\n*RegisterNow*'),
('Partner application update', 'partner_update',
 'Hello {{name}},\n\nThis is an update on your *RegisterNow* partner application: the status is now *{{status}}*.\n\nFor any questions, reply to this message or call {{company_phone}}.\n\nRegards,\n{{admin_name}}\n*RegisterNow*'),
('Lead status update', 'lead_update',
 'Hello {{name}},\n\nUpdate on your referred lead *{{customer}}* ({{service}}):\nStatus: *{{status}}*\nCommission: *{{amount}}*\n\nTrack all your leads in the partner portal: {{login_link}}\n\nRegards,\n*RegisterNow*'),
('Commission paid', 'commission_paid',
 'Hello {{name}},\n\nGood news! 💰 Your commission of *{{amount}}* for the lead *{{customer}}* ({{service}}) has been paid.\n\nPayment reference: {{ref_no}}\n\nThank you for partnering with *RegisterNow*.'),
('Order status update', 'order_update',
 'Hello {{name}},\n\nYour order *{{order_no}}* for client *{{customer}}* ({{service}}) is now: *{{status}}*.\n\nSee the full timeline and documents in your partner portal: {{login_link}}\n\nRegards,\n*RegisterNow*'),
('Documents pending', 'documents_pending',
 'Hello {{name}},\n\nTo continue with order *{{order_no}}* ({{service}}) for *{{customer}}*, we still need a few documents.\n\nPlease upload them in your partner portal: {{login_link}}\n\nRegards,\n*RegisterNow*'),
('Support ticket reply', 'support_reply',
 'Hello {{name}},\n\nWe have replied to your support request *{{subject}}* in the partner portal.\n\n{{reply}}\n\nRegards,\n{{admin_name}}\n*RegisterNow*'),
('General message', 'general',
 'Hello {{name}},\n\nGreetings from *RegisterNow*!\n\n\n\nRegards,\n{{admin_name}}\n*RegisterNow* — Start. Register. Grow.\n📞 {{company_phone}}');

-- ---------------------------------------------------------------
-- Customers (website users who log in to track their service requests)
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(20),
  city VARCHAR(80),
  password_hash VARCHAR(255),            -- NULL when the account was made with Google
  signup_method ENUM('email','google') NOT NULL DEFAULT 'email',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_login_at DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
-- password_resets, password_changed_at, enquiry_documents, payments and enquiries.amount_due are made by src/utils/migrate.js
-- enquiries.customer_id is added by src/utils/migrate.js (works on existing databases too)

-- ---------------------------------------------------------------
-- Articles / blog
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS articles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(180) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  excerpt VARCHAR(400),
  content MEDIUMTEXT NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT 'General',
  cover_image VARCHAR(255),
  author VARCHAR(120) NOT NULL DEFAULT 'Team RegisterNow',
  read_minutes INT NOT NULL DEFAULT 3,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  views INT NOT NULL DEFAULT 0,
  published_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_articles_pub (is_published, published_at)
);

INSERT IGNORE INTO articles (slug, title, excerpt, category, cover_image, read_minutes, is_featured, published_at, content) VALUES
('private-limited-vs-llp', 'Private Limited Company vs LLP: Which Is Right for You?',
 'Both give you limited liability, but they differ on funding, compliance cost and ownership. Here is a simple side-by-side to help you choose.',
 'Business Registration', '/images/banner-startup.jpg', 5, 1, NOW() - INTERVAL 2 DAY,
'Choosing the right structure is the first big decision for any new business. The two most popular options in India are the **Private Limited Company** and the **Limited Liability Partnership (LLP)**. Both protect your personal assets, but they suit different goals.

## When a Private Limited Company makes sense

- You plan to raise money from investors or venture capital funds
- You want to give ESOPs to your team
- You want the credibility that comes with “Pvt Ltd” in your name
- You expect to grow fast and may need more shareholders later

## When an LLP makes sense

- You are a professional firm (CA, consultants, architects, agencies)
- You do not plan to raise equity funding
- You want lower yearly compliance costs
- Partners want flexibility in sharing profits

## Compliance at a glance

A Private Limited Company must hold board meetings, appoint an auditor and file annual returns with the ROC every year, whatever its turnover. An LLP files Form 8 and Form 11 every year, and a statutory audit is needed only once turnover crosses ₹40 lakh or contribution crosses ₹25 lakh.

## Our advice

If funding is in your plan, start as a Private Limited Company, since converting later costs time and money. If you are building a steady service business with partners, an LLP keeps things simple.

Not sure yet? Talk to a RegisterNow expert and we will recommend the right structure for free.'),

('gst-registration-guide', 'GST Registration: Who Needs It and How to Apply',
 'Crossed the turnover limit or selling online? Learn when GST registration is compulsory, which documents you need and how long it takes.',
 'Taxation', '/images/slide-tax.jpg', 4, 0, NOW() - INTERVAL 5 DAY,
'GST registration gives your business a 15-digit GSTIN. It lets you collect tax, claim input tax credit and sell across states without trouble.

## Who must register?

- Businesses selling goods with turnover above **₹40 lakh** (₹20 lakh in special category states)
- Service providers with turnover above **₹20 lakh** (₹10 lakh in special category states)
- Anyone selling through e-commerce platforms like Amazon or Flipkart
- Businesses making inter-state supply of goods
- Casual taxable persons and non-resident taxable persons

## Documents you need

- PAN card of the business or proprietor
- Aadhaar card of the proprietor, partners or directors
- Photograph of the owner
- Proof of business address (electricity bill, rent agreement or NOC)
- Bank account details (cancelled cheque or bank statement)

## How long does it take?

Once documents are complete, GST registration is usually approved in **3 to 7 working days**. If the officer raises a query, we reply on your behalf so you do not lose time.

## After registration

Remember that registration is only the start. You need to file GSTR-1 and GSTR-3B regularly, even if there are no sales in a month. Late filing attracts a fee every day.

RegisterNow handles your registration and monthly returns so you can focus on business.'),

('itr-filing-checklist', 'Income Tax Return Filing: A Simple Checklist',
 'Gather these documents before you file your ITR and avoid notices, delays and missed refunds.',
 'Taxation', '/images/banner-analytics.jpg', 4, 0, NOW() - INTERVAL 9 DAY,
'Filing your Income Tax Return on time keeps you away from penalties and helps you get refunds faster. A filed ITR is also needed for loans, visas and tenders.

## Keep these ready

- PAN and Aadhaar (linked with each other)
- Form 16 from your employer, if salaried
- Form 26AS and the Annual Information Statement (AIS)
- Bank statements and interest certificates
- Proof of tax-saving investments (80C, 80D and others)
- Capital gains statements from your broker
- Rent receipts or home loan certificate, if claiming

## Old regime or new regime?

The new tax regime has lower rates but fewer deductions. If you have large deductions like home loan interest, 80C investments and health insurance, the old regime may still save you more. We compare both for you before filing.

## Common mistakes to avoid

- Not reporting interest from savings accounts and FDs
- Ignoring mismatches between AIS and your own figures
- Forgetting to e-verify the return within 30 days
- Choosing the wrong ITR form

## Due dates

For most individuals whose accounts are not audited, the due date is usually **31 July** of the assessment year. Businesses that need an audit get more time. Filing late means a late fee and loss of some benefits.

Let a RegisterNow tax expert file your return accurately and on time.'),

('msme-udyam-benefits', 'Udyam (MSME) Registration: 7 Benefits for Small Businesses',
 'Udyam registration is free and fully online. Here is why every small business should have it.',
 'Licenses & IP', '/images/banner-workspace.jpg', 3, 0, NOW() - INTERVAL 14 DAY,
'Udyam registration recognises your business as a Micro, Small or Medium Enterprise. It is free, paperless and based on your PAN and Aadhaar.

## Key benefits

- **Collateral-free loans** under government credit guarantee schemes
- **Lower interest rates** on business loans from many banks
- **Protection against delayed payments**: buyers must pay MSMEs within 45 days
- **Priority in government tenders**, with some fees waived
- **Subsidies** on patent and trademark registration
- **Concessions on electricity bills** in many states
- **Easier access** to state and central schemes

## Who can register?

Any manufacturing or service business, whether proprietorship, partnership, LLP or company, as long as it fits within the investment and turnover limits for micro, small or medium enterprises.

## How we help

We check your classification, file the application and share your Udyam certificate, usually within one or two working days.'),

('trademark-registration-steps', 'How to Protect Your Brand with Trademark Registration',
 'Your brand name and logo are valuable. Learn the trademark process in India step by step, from search to certificate.',
 'Licenses & IP', '/images/banner-professional.jpg', 5, 0, NOW() - INTERVAL 20 DAY,
'A registered trademark gives you the exclusive right to use your brand name, logo or tagline for your goods or services. It also lets you use the ® symbol and take legal action against copycats.

## Step 1: Trademark search

Before applying, we search the trademark registry to check whether a similar mark already exists. This simple step avoids most objections later.

## Step 2: Filing the application

We file the application in the right class. From the filing date, you can use the ™ symbol with your brand.

## Step 3: Examination

The registry examines your application. If an objection is raised, we draft a reply explaining why your mark should be registered.

## Step 4: Publication

Your mark is published in the Trademark Journal. Anyone can oppose it within four months.

## Step 5: Registration

If there is no opposition, the trademark is registered and you get the certificate. It is valid for **10 years** and can be renewed again and again.

## Tips

- Pick a unique, invented name rather than a common word
- File early, before you spend heavily on marketing
- Register your logo and word mark separately if budget allows

RegisterNow can run a free trademark search for your brand today.'),

('startup-compliance-calendar', 'Annual Compliance Checklist for New Companies',
 'Just registered your company? These are the yearly filings every Private Limited Company must not miss.',
 'Compliance', '/images/cat-compliance.jpg', 4, 0, NOW() - INTERVAL 27 DAY,
'Registering a company is exciting, but staying compliant matters just as much. Missing ROC filings can lead to heavy penalties and even disqualification of directors.

## In the first months

- Appoint the first auditor within 30 days of incorporation (Form ADT-1)
- Open a bank account and deposit the share capital
- File the commencement of business declaration (Form INC-20A) within 180 days
- Issue share certificates to shareholders

## Every year

- Hold at least four board meetings, with no more than 120 days between two meetings
- Hold the Annual General Meeting within six months of the financial year end
- File financial statements with the ROC in **Form AOC-4**
- File the annual return in **Form MGT-7 or MGT-7A**
- Submit Director KYC (DIR-3 KYC) for every director
- File the company income tax return

## Also keep in mind

- GST returns, if registered
- TDS returns every quarter, if you deduct tax
- MSME and deposit returns where they apply

## Stay worry-free

RegisterNow’s compliance plans track every due date, prepare the documents and file on time, so you never pay a late fee.');
