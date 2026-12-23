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
  category ENUM('Business Registration','Taxation','Compliance','Licenses & IP') NOT NULL,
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
('hero_title', 'Start, Register & Grow Your Business — The Right Way'),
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

INSERT IGNORE INTO services (slug, title, category, icon, short_desc, description, features, documents, price_from, timeline, sort_order) VALUES
('private-limited-company', 'Private Limited Company Registration', 'Business Registration', 'Building2',
 'Register your Pvt Ltd company with MCA — ideal for startups planning to raise funds.',
 'A Private Limited Company is the most popular legal structure for startups and growing businesses in India. It offers limited liability, separate legal identity and easy access to funding. We handle name approval, DSC, DIN, MOA/AOA drafting, SPICe+ filing, PAN, TAN and bank account opening support.',
 '["Name reservation (RUN / SPICe+)","2 Digital Signature Certificates","DIN for 2 directors","MOA & AOA drafting","Certificate of Incorporation","Company PAN & TAN","EPF & ESIC registration"]',
 '["PAN card of directors","Aadhaar card of directors","Passport size photos","Address proof of registered office","NOC from property owner","Latest bank statement / utility bill"]',
 6999, '7–10 working days', 1),
('llp-registration', 'LLP Registration', 'Business Registration', 'Users',
 'Limited Liability Partnership with lower compliance and flexible management.',
 'An LLP combines the flexibility of a partnership with the limited liability of a company. It is ideal for professional firms and small businesses that want lower compliance costs.',
 '["Name approval","DSC for 2 partners","DPIN","LLP agreement drafting","Certificate of Incorporation","LLP PAN & TAN"]',
 '["PAN & Aadhaar of partners","Photographs","Office address proof","NOC from owner"]',
 5999, '10–15 working days', 2),
('one-person-company', 'One Person Company (OPC)', 'Business Registration', 'User',
 'Start a company as a single founder with limited liability.',
 'An OPC lets a single entrepreneur enjoy the benefits of a company structure — limited liability and a separate legal entity — without needing a co-founder.',
 '["Name approval","1 DSC & DIN","MOA & AOA","Incorporation certificate","PAN & TAN"]',
 '["PAN & Aadhaar of director and nominee","Photograph","Office address proof"]',
 5499, '7–10 working days', 3),
('partnership-firm', 'Partnership Firm Registration', 'Business Registration', 'Handshake',
 'Draft a partnership deed and register your firm with the Registrar of Firms.',
 'A partnership firm is a simple structure for two or more people doing business together. We draft the deed, get it notarised and register it with the Registrar of Firms.',
 '["Partnership deed drafting","Stamp duty & notarisation","Firm PAN","Registration with RoF"]',
 '["PAN & Aadhaar of partners","Office address proof","Photographs"]',
 3999, '7–12 working days', 4),
('proprietorship', 'Sole Proprietorship Registration', 'Business Registration', 'Store',
 'The quickest way to start a small business in your own name.',
 'A sole proprietorship is the simplest business form. We help you get the registrations you need — GST, Udyam and Shop Act — to operate and open a current account.',
 '["GST registration","Udyam (MSME) registration","Shop & Establishment licence","Current account support"]',
 '["PAN & Aadhaar","Photograph","Business address proof"]',
 1999, '3–5 working days', 5),
('gst-registration', 'GST Registration', 'Taxation', 'Receipt',
 'Get your GSTIN quickly with expert document checks and filing.',
 'GST registration is mandatory for businesses above the turnover threshold and for inter-state and e-commerce sellers. We prepare and file your application and respond to any department queries.',
 '["Eligibility check","Application filing","Query / clarification handling","GSTIN certificate"]',
 '["PAN of business / owner","Aadhaar","Photograph","Address proof","Bank statement / cancelled cheque"]',
 999, '3–7 working days', 6),
('gst-return-filing', 'GST Return Filing', 'Taxation', 'FileSpreadsheet',
 'Monthly / quarterly GSTR-1, GSTR-3B and annual returns filed on time.',
 'Avoid late fees and notices. A dedicated accountant reconciles your sales and purchases, claims eligible input tax credit and files your GST returns on time.',
 '["GSTR-1 & GSTR-3B","Input tax credit reconciliation","GSTR-9 annual return","Dedicated accountant"]',
 '["Sales & purchase invoices","GST login credentials","Bank statement"]',
 1499, 'Monthly', 7),
('income-tax-return', 'Income Tax Return Filing', 'Taxation', 'Calculator',
 'ITR filing for salaried people, professionals and businesses.',
 'Get your income tax return prepared and filed by experts, making sure you claim every eligible deduction while staying fully compliant.',
 '["Tax computation","Deduction planning","ITR filing & e-verification","Notice support"]',
 '["PAN & Aadhaar","Form 16 / income proofs","Bank statements","Investment proofs"]',
 799, '1–3 working days', 8),
('tds-return-filing', 'TDS Return Filing', 'Taxation', 'Percent',
 'Quarterly TDS returns (24Q, 26Q) with Form 16/16A generation.',
 'We compute TDS, file quarterly returns and generate Form 16/16A certificates to keep your business compliant.',
 '["TDS computation","24Q / 26Q filing","Form 16 / 16A","Correction returns"]',
 '["TAN","Payment challans","Deductee details"]',
 1499, 'Quarterly', 9),
('roc-annual-filing', 'ROC Annual Compliance', 'Compliance', 'ShieldCheck',
 'AOC-4, MGT-7 and DIR-3 KYC filings for companies and LLPs.',
 'Every company and LLP must file annual returns with the MCA. We prepare your financial statements, board resolutions and statutory forms to avoid heavy penalties.',
 '["AOC-4 & MGT-7 / Form 8 & 11","DIR-3 KYC","Board resolutions","Statutory registers"]',
 '["Audited financials","Incorporation documents","Director details"]',
 7999, 'Annual', 10),
('accounting-bookkeeping', 'Accounting & Bookkeeping', 'Compliance', 'BookOpen',
 'Monthly bookkeeping, payroll and MIS reports by qualified accountants.',
 'Keep clean books all year round. We handle bookkeeping, payroll, bank reconciliation and monthly MIS so you always know where your business stands.',
 '["Bookkeeping in Tally / Zoho","Bank reconciliation","Payroll processing","Monthly MIS reports"]',
 '["Bank statements","Invoices & bills","Payroll data"]',
 2999, 'Monthly', 11),
('msme-udyam-registration', 'MSME / Udyam Registration', 'Licenses & IP', 'BadgeCheck',
 'Get your Udyam certificate and unlock government benefits for MSMEs.',
 'Udyam registration gives MSMEs access to priority lending, subsidies, protection against delayed payments and many government schemes.',
 '["Udyam certificate","Classification check","Updating existing registration"]',
 '["Aadhaar of owner","PAN","Business details","Bank details"]',
 499, '1–2 working days', 12),
('trademark-registration', 'Trademark Registration', 'Licenses & IP', 'Award',
 'Protect your brand name and logo with a registered trademark.',
 'A registered trademark protects your brand identity across India. We run a trademark search, select the right class, file the application and track it until registration.',
 '["Comprehensive TM search","Class selection","Application filing","Objection reply support"]',
 '["Logo / brand name","Applicant ID & address proof","Udyam certificate (for 50% fee benefit)"]',
 4999, 'Filing in 2 days', 13),
('fssai-license', 'FSSAI Food License', 'Licenses & IP', 'Utensils',
 'Basic, state and central FSSAI registration for food businesses.',
 'Every food business — manufacturers, restaurants, cloud kitchens and traders — needs an FSSAI licence. We help you pick the right category and get licensed.',
 '["Category assessment","Application filing","Licence certificate","Renewal reminders"]',
 '["Photo ID","Address proof","List of food products","Premises proof"]',
 1999, '7–30 working days', 14),
('import-export-code', 'Import Export Code (IEC)', 'Licenses & IP', 'Globe',
 'Get your IEC from DGFT to start importing and exporting.',
 'An IEC is mandatory for import and export businesses in India. We prepare and file your DGFT application so you can trade internationally.',
 '["DGFT application","IEC certificate","Lifetime validity","Annual update support"]',
 '["PAN","Aadhaar","Cancelled cheque","Address proof"]',
 1499, '2–3 working days', 15);
