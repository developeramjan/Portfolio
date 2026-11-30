import { PageRoute } from '../data/portfolioData';
import { SiteContent } from '../data/siteContent';
import { ResilientImage } from './ResilientImage';

interface FooterProps {
  siteContent: SiteContent;
  onNavigate: (route: PageRoute) => void;
  onNotify: (message: string) => void;
}

export function Footer({ siteContent, onNavigate, onNotify }: FooterProps) {
  const { brand, contact } = siteContent;

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(contact.officialEmail).catch(() => {});
    onNotify(`ইমেইল ঠিকানা (${contact.officialEmail}) কপি করা হয়েছে`);
  };

  return (
    <footer className="w-full bg-surface-container-lowest py-space-xl relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-space-lg">
        <div className="flex flex-col items-center md:items-start gap-1">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 cursor-pointer"
          >
            <ResilientImage
              src={brand.logoUrl}
              alt={`${brand.developerName} Logo`}
              className="h-6 w-6 object-contain rounded"
              fallbackIcon="code"
            />
            <span className="font-headline-sm text-headline-sm text-on-surface">
              {brand.developerName}
            </span>
          </button>
          <p className="font-body-sm text-body-sm text-on-surface-variant text-center md:text-left">
            {brand.footerCopyright}
          </p>
        </div>

        <div className="flex items-center gap-space-sm">
          <button
            type="button"
            aria-label="GitHub ও প্রযুক্তি"
            onClick={() => onNavigate('skills')}
            className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-secondary hover:bg-surface-container-high transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-xl">terminal</span>
          </button>
          <button
            type="button"
            aria-label="প্রজেক্টসমূহ"
            onClick={() => onNavigate('projects')}
            className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-secondary hover:bg-surface-container-high transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-xl">work</span>
          </button>
          <button
            type="button"
            aria-label="সার্ভিসসমূহ"
            onClick={() => onNavigate('services')}
            className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-secondary hover:bg-surface-container-high transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-xl">public</span>
          </button>
          <button
            type="button"
            aria-label="হোয়াটসঅ্যাপ ও যোগাযোগ"
            onClick={() => onNavigate('contact')}
            className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-secondary hover:bg-surface-container-high transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-xl">chat</span>
          </button>
          <button
            type="button"
            aria-label="ইমেইল কপি করুন"
            onClick={handleCopyEmail}
            className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-secondary hover:bg-surface-container-high transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-xl">mail</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="px-3.5 h-10 rounded-full bg-surface-container-low flex items-center gap-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-all font-label-sm text-label-sm cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-base">admin_panel_settings</span>
            <span>অ্যাডমিন পোর্টাল</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
