import { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import WhatsAppButton from './components/WhatsAppButton';
import MobileTabBar from './components/MobileTabBar';
import ResponsiveTables from './components/ResponsiveTables';
import { PageLoader } from './components/ui';
import { RevealObserver } from './components/motion';
import { BackToTop, Ripples } from './components/Effects';
import { useAuth } from './context/AuthContext';

import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import ReferralPartner from './pages/ReferralPartner';
import WhiteLabelPartner from './pages/WhiteLabelPartner';
import CoWorkingPartner from './pages/CoWorkingPartner';
import PartnerRegister from './pages/PartnerRegister';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Articles from './pages/Articles';
import Pricing from './pages/Pricing';
import Faq from './pages/Faq';
import ArticleDetail from './pages/ArticleDetail';
import CustomerRegister from './pages/CustomerRegister';
const Tools = lazy(() => import('./pages/tools/Tools'));
const CalendarPage = lazy(() => import('./pages/tools/CalendarPage'));
const Calculators = lazy(() => import('./pages/tools/Calculators'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Policy = lazy(() => import('./pages/Policy'));
import NotFound from './pages/NotFound';

// Portal areas are lazy-loaded to keep the public website fast.
const PartnerLayout = lazy(() => import('./pages/partner/PartnerLayout'));
const PartnerDashboard = lazy(() => import('./pages/partner/PartnerDashboard'));
const PartnerLeads = lazy(() => import('./pages/partner/Leads'));
const PartnerCommissions = lazy(() => import('./pages/partner/Commissions'));
const PartnerClients = lazy(() => import('./pages/partner/Clients'));
const PartnerRequests = lazy(() => import('./pages/partner/Requests'));
const PartnerRequestDetail = lazy(() => import('./pages/partner/RequestDetail'));
const PartnerSupport = lazy(() => import('./pages/partner/Support'));
const PartnerProfile = lazy(() => import('./pages/partner/Profile'));

const CustomerLayout = lazy(() => import('./pages/customer/CustomerLayout'));
const CustomerDashboard = lazy(() => import('./pages/customer/CustomerDashboard'));
const CustomerNewRequest = lazy(() => import('./pages/customer/CustomerNewRequest'));
const CustomerRequests = lazy(() => import('./pages/customer/CustomerRequests'));
const CustomerRequestDetail = lazy(() => import('./pages/customer/CustomerRequestDetail'));
const CustomerReceipt = lazy(() => import('./pages/customer/Receipt'));
const CustomerProfile = lazy(() => import('./pages/customer/CustomerProfile'));

const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminPartners = lazy(() => import('./pages/admin/Partners'));
const AdminLeads = lazy(() => import('./pages/admin/Leads'));
const AdminRequests = lazy(() => import('./pages/admin/Requests'));
const AdminRequestDetail = lazy(() => import('./pages/admin/RequestDetail'));
const AdminEnquiries = lazy(() => import('./pages/admin/Enquiries'));
const AdminPartnerEnquiries = lazy(() => import('./pages/admin/PartnerEnquiries'));
const AdminServices = lazy(() => import('./pages/admin/Services'));
const AdminContent = lazy(() => import('./pages/admin/Content'));
const AdminImages = lazy(() => import('./pages/admin/Images'));
const AdminFollowUps = lazy(() => import('./pages/admin/FollowUps'));
const AdminActivity = lazy(() => import('./pages/admin/Activity'));
const AdminReports = lazy(() => import('./pages/admin/Reports'));
const AdminSettings = lazy(() => import('./pages/admin/Settings'));
const AdminWhatsAppWallet = lazy(() => import('./pages/admin/WhatsAppWallet'));
const AdminWhatsAppTemplates = lazy(() => import('./pages/admin/WhatsAppTemplates'));
const AdminArticles = lazy(() => import('./pages/admin/Articles'));
const AdminCustomers = lazy(() => import('./pages/admin/Customers'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

/** Sends a Google Analytics page view on every route change (only when GA is set up). */
function usePageViews(pathname) {
  useEffect(() => {
    if (!window.gtag) return undefined;
    // Small wait so the new page's <title> is in place.
    const t = setTimeout(() => window.gtag('event', 'page_view', { page_path: pathname, page_location: window.location.href, page_title: document.title }), 400);
    return () => clearTimeout(t);
  }, [pathname]);
}

function PublicLayout() {
  const { pathname } = useLocation();
  usePageViews(pathname);
  return (
    <>
      <RevealObserver />
      <Navbar />
      <main key={pathname} className="page-in"><ErrorBoundary><Outlet /></ErrorBoundary></main>
      <div className="pb-tabbar bg-[#140f36]"><Footer /></div>
      <WhatsAppButton />
      <BackToTop />
      <MobileTabBar />
    </>
  );
}

function RequireRole({ role, partnerType, children }) {
  const { user } = useAuth();
  const { pathname, search } = useLocation();
  if (!user || user.role !== role) return <Navigate to={`/${role}/login?next=${encodeURIComponent(pathname + search)}`} replace />;
  if (partnerType && user.type !== partnerType) return <Navigate to="/partner" replace />;
  return children;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <ResponsiveTables />
      <Ripples />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/services/:slug" element={<ServiceDetail />} />
            <Route path="/referral-partner" element={<ReferralPartner />} />
            <Route path="/white-label-partner" element={<WhiteLabelPartner />} />
            <Route path="/co-working-partner" element={<CoWorkingPartner />} />
            <Route path="/partner/register" element={<PartnerRegister />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/articles" element={<Articles />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/faq" element={<Faq />} />
            <Route path="/articles/:slug" element={<ArticleDetail />} />
            <Route path="/tools" element={<Tools />} />
            <Route path="/tools/calculators" element={<Calculators />} />
            <Route path="/tools/calculators/:calc" element={<Calculators />} />
            <Route path="/tools/:calendar" element={<CalendarPage />} />
            <Route path="/customer/login" element={<Login role="customer" />} />
            <Route path="/customer/register" element={<CustomerRegister />} />
            <Route path="/partner/login" element={<Login role="partner" />} />
            <Route path="/admin/login" element={<Login role="admin" />} />
            {['customer', 'partner', 'admin'].map((role) => <Route key={role} path={`/${role}/forgot-password`} element={<ForgotPassword role={role} />} />)}
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/privacy-policy" element={<Policy slug="privacy-policy" />} />
            <Route path="/terms-and-conditions" element={<Policy slug="terms-and-conditions" />} />
            <Route path="/refund-policy" element={<Policy slug="refund-policy" />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="/partner" element={<RequireRole role="partner"><PartnerLayout /></RequireRole>}>
            <Route index element={<PartnerDashboard />} />
            <Route path="leads" element={<RequireRole role="partner" partnerType="referral"><PartnerLeads /></RequireRole>} />
            <Route path="commissions" element={<RequireRole role="partner" partnerType="referral"><PartnerCommissions /></RequireRole>} />
            <Route path="clients" element={<RequireRole role="partner" partnerType="whitelabel"><PartnerClients /></RequireRole>} />
            <Route path="requests" element={<RequireRole role="partner" partnerType="whitelabel"><PartnerRequests /></RequireRole>} />
            <Route path="requests/:id" element={<RequireRole role="partner" partnerType="whitelabel"><PartnerRequestDetail /></RequireRole>} />
            <Route path="support" element={<PartnerSupport />} />
            <Route path="profile" element={<PartnerProfile />} />
          </Route>

          <Route path="/account" element={<RequireRole role="customer"><CustomerLayout /></RequireRole>}>
            <Route index element={<CustomerDashboard />} />
            <Route path="new" element={<CustomerNewRequest />} />
            <Route path="requests" element={<CustomerRequests />} />
            <Route path="requests/:id" element={<CustomerRequestDetail />} />
            <Route path="receipts/:id" element={<CustomerReceipt />} />
            <Route path="profile" element={<CustomerProfile />} />
          </Route>

          <Route path="/admin" element={<RequireRole role="admin"><AdminLayout /></RequireRole>}>
            <Route index element={<AdminDashboard />} />
            <Route path="partners" element={<AdminPartners />} />
            <Route path="leads" element={<AdminLeads />} />
            <Route path="requests" element={<AdminRequests />} />
            <Route path="requests/:id" element={<AdminRequestDetail />} />
            <Route path="enquiries" element={<AdminEnquiries />} />
            <Route path="partner-enquiries" element={<AdminPartnerEnquiries />} />
            <Route path="services" element={<AdminServices />} />
            <Route path="content" element={<AdminContent />} />
            <Route path="images" element={<AdminImages />} />
            <Route path="followups" element={<AdminFollowUps />} />
            <Route path="activity" element={<AdminActivity />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="whatsapp" element={<AdminWhatsAppWallet />} />
            <Route path="whatsapp-templates" element={<AdminWhatsAppTemplates />} />
            <Route path="articles" element={<AdminArticles />} />
            <Route path="customers" element={<AdminCustomers />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
