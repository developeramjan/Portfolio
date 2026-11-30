/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import {
  InquirySubmission,
  PageRoute,
  PricingPlan,
  ProjectItem,
} from './data/portfolioData';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ProjectPreviewModal } from './components/ProjectPreviewModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeView } from './views/HomeView';
import { ServicesView } from './views/ServicesView';
import { ProjectsView } from './views/ProjectsView';
import { SkillsView } from './views/SkillsView';
import { ContactView, InquiryPreset } from './views/ContactView';
import { AdminView } from './views/AdminView';
import { DEFAULT_SITE_CONTENT, SiteContent } from './data/siteContent';
import { subscribeToSiteContent } from './services/siteContentService';
import { RawInquiryInput } from './utils/inquiryValidation';
import {
  isVerifiedAdminUser,
  submitInquiryToFirestore,
} from './services/inquiryService';

const VALID_ROUTES: PageRoute[] = [
  'home',
  'services',
  'projects',
  'skills',
  'contact',
  'admin',
];
const INQUIRY_STORAGE_KEY = 'sayed_portfolio_inquiries_v1';

function getInitialRoute(): PageRoute {
  const hash = window.location.hash.replace('#', '') as PageRoute;
  return VALID_ROUTES.includes(hash) ? hash : 'home';
}

function PortfolioApp() {
  const [activeRoute, setActiveRoute] = useState<PageRoute>(getInitialRoute);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [inquiryPreset, setInquiryPreset] = useState<InquiryPreset | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [isCustomContent, setIsCustomContent] = useState(false);
  const [submissions, setSubmissions] = useState<InquirySubmission[]>([]);

  useEffect(() => {
    try {
      localStorage.removeItem(INQUIRY_STORAGE_KEY);
    } catch {
      // ignore storage access restrictions
    }
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToSiteContent((content, custom) => {
      setSiteContent(content);
      setIsCustomContent(custom);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as PageRoute;
      if (VALID_ROUTES.includes(hash)) {
        setActiveRoute(hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((route: PageRoute) => {
    setActiveRoute(route);
    window.history.replaceState(null, '', `#${route}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectPlan = useCallback(
    (plan: PricingPlan) => {
      setInquiryPreset({
        projectType: plan.projectTypeValue,
        budget: plan.budgetValue,
        note: `নির্বাচিত প্যাকেজ: ${plan.name} (${plan.price}) — `,
      });
      navigate('contact');
      showToast(`${plan.name} প্যাকেজটি ইনকোয়ারি ফর্মে নির্বাচিত হয়েছে`);
    },
    [navigate, showToast],
  );

  const handleStartSimilarProject = useCallback(
    (project: ProjectItem) => {
      setSelectedProject(null);
      setInquiryPreset({
        projectType: project.inquiryTypeValue,
        note: `"${project.title}" এর মতো একটি প্রজেক্ট তৈরি করতে চাই। `,
      });
      navigate('contact');
    },
    [navigate],
  );

  const handleAddSubmission = useCallback(
    async (input: RawInquiryInput): Promise<void> => {
      const { id, encrypted } = await submitInquiryToFirestore(input);
      const entry: InquirySubmission = {
        id,
        name: input.name.trim(),
        contact: input.contact.trim(),
        projectType: input.projectType,
        budget: input.budget,
        timeline: input.timeline,
        details: input.details.trim(),
        submittedAt: new Date().toLocaleTimeString('bn-BD', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setSubmissions((prev) => [entry, ...prev].slice(0, 5));
      showToast(
        encrypted
          ? 'আপনার প্রজেক্ট ব্রিফ এন্ড-টু-এন্ড এনক্রিপ্ট হয়ে ডাটাবেজে সংরক্ষিত হয়েছে'
          : 'আপনার প্রজেক্ট ব্রিফ ডাটাবেজে সফলভাবে সংরক্ষিত হয়েছে',
      );
    },
    [showToast],
  );

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface text-on-surface">
      <Header
        activeRoute={activeRoute}
        onNavigate={navigate}
        isAdminSignedIn={isVerifiedAdminUser(authUser)}
        siteContent={siteContent}
      />

      <main className="w-full pt-20 bg-surface flex-1">
        {activeRoute === 'home' && (
          <HomeView
            siteContent={siteContent}
            onNavigate={navigate}
            onSelectProject={setSelectedProject}
            onQuickInquirySubmit={handleAddSubmission}
          />
        )}
        {activeRoute === 'services' && (
          <ServicesView
            siteContent={siteContent}
            onNavigate={navigate}
            onSelectPlan={handleSelectPlan}
          />
        )}
        {activeRoute === 'projects' && (
          <ProjectsView
            siteContent={siteContent}
            onNavigate={navigate}
            onSelectProject={setSelectedProject}
          />
        )}
        {activeRoute === 'skills' && (
          <SkillsView siteContent={siteContent} onNavigate={navigate} />
        )}
        {activeRoute === 'contact' && (
          <ContactView
            siteContent={siteContent}
            preset={inquiryPreset}
            recentSubmissions={submissions}
            onSubmitInquiry={handleAddSubmission}
            onNavigate={navigate}
            onNotify={showToast}
          />
        )}
        {activeRoute === 'admin' && (
          <AdminView
            user={authUser}
            authReady={authReady}
            siteContent={siteContent}
            isCustomContent={isCustomContent}
            onNavigate={navigate}
            onNotify={showToast}
          />
        )}
      </main>

      <Footer siteContent={siteContent} onNavigate={navigate} onNotify={showToast} />

      <ProjectPreviewModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onStartSimilar={handleStartSimilarProject}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-xl bg-surface-container-highest text-on-surface shadow-2xl border border-secondary/30 flex items-center gap-3 backdrop-blur-xl"
        >
          <span className="material-symbols-outlined text-tertiary text-xl">check_circle</span>
          <span className="font-label-md text-label-md">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortfolioApp />
    </ErrorBoundary>
  );
}
