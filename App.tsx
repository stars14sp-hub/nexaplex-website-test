import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import DigitalCardPage from './pages/DigitalCardPage';
import PortfolioPage from './pages/PortfolioPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import PackagesPage from './pages/PackagesPage';
import TermsConditionsPage from './pages/TermsConditionsPage';
import ScrollToTop from './components/ScrollToTop';
import AmbientWave from './components/AmbientWave';
import SeoManager from './components/SeoManager';

const restoreSpaPath = () => {
  const params = new URLSearchParams(window.location.search);
  const encodedPath = params.get('p');
  if (!encodedPath) return;

  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const restoredPath = decodeURIComponent(encodedPath);
  const restoredQuery = params.get('q');
  const query = restoredQuery ? `?${decodeURIComponent(restoredQuery)}` : '';

  window.history.replaceState(null, '', `${base}${restoredPath}${query}${window.location.hash}`);
};

restoreSpaPath();

const PageAmbientWave: React.FC = () => {
  const { pathname } = useLocation();
  if (pathname === '/contact') return null;
  return <AmbientWave variant={pathname === '/case-studies' ? 'case-studies' : 'global'} />;
};

const guideChoices = [
  { id: 'employee-portal', label: 'Give staff one place to find updates and resources', name: 'Employee Portal Launch', price: 'From $8,500', detail: 'A SharePoint intranet for news, policies, and staff resources.' },
  { id: 'workflow-automation', label: 'Stop chasing approvals and requests by email', name: 'Workflow Automation Starter', price: 'From $2,500', detail: 'Automate a repeatable approval, request, or tracking process.' },
  { id: 'document-management', label: 'Organize files and control who can access them', name: 'Document Management Foundation', price: 'From $4,500', detail: 'Make important files easier to find, with clear access and ownership.' },
  { id: 'microsoft-365-support', label: 'Get ongoing help with Microsoft 365', name: 'Monthly Microsoft 365 Support', price: '$750/month for up to 5 hours, or $1,250/month for up to 10 hours', detail: 'Get help with everyday administration, SharePoint updates, and existing workflows. New builds and migrations are quoted separately.' },
  { id: '', label: 'I’m not sure or it’s something else', name: 'Tell me what you want to accomplish', price: '', detail: 'Start with a short project inquiry. You don’t need to know which Microsoft tool to use.' },
] as const;
const PackageGuide: React.FC = () => {
  const [choice, setChoice] = React.useState<number | null>(null);
  const answer = choice === null ? null : guideChoices[choice];
  return (
    <aside className="relative z-10 bg-slate-50 px-4 pb-10 pt-2 sm:px-6" aria-label="Service guide">
      <details className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <summary className="cursor-pointer rounded font-bold text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600">Not sure what you need? Help me choose</summary>
        <p className="mb-3 mt-4 text-sm text-slate-700">Pick the closest match for your team.</p>
        <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Choose your goal">
          {guideChoices.map((entry, index) => <button type="button" key={entry.label} aria-pressed={choice === index}
            className={`rounded-lg border px-3 py-2 text-left text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 ${choice === index ? 'border-amber-600 bg-amber-50 text-slate-900' : 'border-slate-300 text-slate-800 hover:bg-slate-50'}`}
            onClick={() => setChoice(index)}>{entry.label}</button>)}
        </div>
        <div aria-live="polite">
          {answer && <section className="mt-4 rounded-lg border-l-4 border-amber-500 bg-slate-50 p-4">
            <h2 className="text-lg font-bold text-slate-900">{answer.name}</h2>
            {answer.price && <p className="mt-1 font-semibold text-slate-800">{answer.price}</p>}
            <p className="mt-2 text-sm text-slate-700">{answer.detail}</p>
            <Link className="mt-3 inline-flex rounded-lg bg-slate-900 px-3 py-2 text-sm font-bold text-white" to={answer.id ? { pathname: '/contact', search: '?package=' + answer.id } : '/contact'}
              onClick={() => window.setTimeout(() => window.scrollTo(0, 0), 0)}>{answer.id ? 'Start a project inquiry' : 'Tell me about your project'}</Link>
          </section>}
        </div>
        <p className="mt-4 text-xs text-slate-600">Test guide. It doesn’t ask for or store contact details.</p>
      </details>
    </aside>
  );
};
const GuideForCurrentPage: React.FC = () => {
  const { pathname, search } = useLocation();
  if (pathname !== '/packages' && pathname !== '/contact') return null;
  return <PackageGuide key={pathname + search} />;
};

const App: React.FC = () => {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

  return (
    <Router basename={basename}>
      <ScrollToTop />
      <SeoManager />
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="relative flex-grow overflow-x-clip">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/solutions" element={<ServicesPage />} />
            <Route path="/services" element={<Navigate to="/solutions" replace />} />
            <Route path="/services/:serviceId" element={<ServiceDetailPage />} />
            <Route path="/case-studies" element={<PortfolioPage />} />
            <Route path="/packages" element={<PackagesPage />} />
            <Route path="/portfolio" element={<Navigate to="/case-studies" replace />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/digital-card" element={<DigitalCardPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms-conditions" element={<TermsConditionsPage />} />
          </Routes>
          <GuideForCurrentPage />
          <PageAmbientWave />
        </main>
        <Footer />
      </div>
    </Router>
  );
};

export default App;
