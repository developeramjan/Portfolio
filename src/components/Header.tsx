import { useState } from 'react';
import { PageRoute } from '../data/portfolioData';
import { SiteContent } from '../data/siteContent';
import { ResilientImage } from './ResilientImage';

interface HeaderProps {
  activeRoute: PageRoute;
  isAdminSignedIn?: boolean;
  siteContent: SiteContent;
  onNavigate: (route: PageRoute) => void;
}

const NAV_ITEMS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'হোম' },
  { route: 'services', label: 'সার্ভিসসমূহ' },
  { route: 'projects', label: 'প্রজেক্টস' },
  { route: 'skills', label: 'দক্ষতা' },
  { route: 'contact', label: 'যোগাযোগ' },
];

export function Header({
  activeRoute,
  isAdminSignedIn = false,
  siteContent,
  onNavigate,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { brand } = siteContent;

  const handleNavClick = (route: PageRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
  };

  return (
    <header className="fixed top-0 left-0 right-0 w-full z-50 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="h-20 max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between gap-4">
        {/* Brand Identity */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-space-sm text-left cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
        >
          <ResilientImage
            src={brand.logoUrl}
            alt={`${brand.developerName} Logo`}
            className="h-8 w-8 object-contain rounded"
            fallbackIcon="code"
          />
          <div className="flex flex-col">
            <span className="font-headline-sm text-headline-sm text-on-surface tracking-tight leading-none whitespace-nowrap">
              {brand.developerName}
            </span>
            <span className="font-label-sm text-label-sm text-secondary leading-tight mt-0.5 whitespace-nowrap">
              {brand.roleTitle}
            </span>
          </div>
        </button>

        {/* Center Navigation Pill Bar */}
        <nav
          aria-label="প্রধান নেভিগেশন"
          className="hidden lg:flex items-center gap-space-xs p-1 rounded-full bg-surface-container-lowest/60 backdrop-blur-md"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavClick(item.route)}
                className={`px-space-md py-space-xs rounded-full font-label-md text-label-md transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive
                    ? 'bg-surface-container-high text-primary font-bold'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Status & Primary CTA */}
        <div className="flex items-center gap-space-md shrink-0">
          <div className="hidden sm:flex items-center gap-2 px-space-sm py-1 rounded-full bg-surface-container-low">
            <div className="relative flex items-center justify-center">
              <div className="w-8 h-8 rounded-full overflow-hidden bg-surface-container-high">
                <ResilientImage
                  src={brand.profilePhoto}
                  alt={brand.developerName}
                  className="w-full h-full object-cover scale-[1.08]"
                  fallbackIcon="person"
                />
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-tertiary ring-2 ring-surface"></span>
            </div>
            <span className="font-label-sm text-label-sm text-tertiary pr-1.5 hidden xl:inline-block whitespace-nowrap">
              {brand.availabilityLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleNavClick('contact')}
            className="hidden sm:flex items-center gap-2 px-space-md py-2.5 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container hover:text-on-primary transition-all shadow-[0_0_20px_rgba(99,102,241,0.35)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          >
            <span>প্রজেক্ট আলোচনা করুন</span>
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </button>

          <button
            type="button"
            aria-label="অ্যাডমিন পোর্টাল"
            title="অ্যাডমিন পোর্টাল"
            onClick={() => handleNavClick('admin')}
            className={`hidden sm:flex relative w-10 h-10 rounded-lg items-center justify-center transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              activeRoute === 'admin'
                ? 'bg-surface-container-high text-primary'
                : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
            }`}
          >
            <span className="material-symbols-outlined text-xl">admin_panel_settings</span>
            {isAdminSignedIn && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-tertiary" />
            )}
          </button>

          {/* Mobile Hamburger Menu Button */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden w-11 h-11 rounded-lg bg-surface-container-low flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-2xl">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-surface-container-low/95 backdrop-blur-xl border-t border-surface-container-highest px-6 py-4 space-y-2 shadow-2xl">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNavClick(item.route)}
                  className={`w-full text-left px-4 py-3 rounded-lg font-label-md text-label-md transition-all cursor-pointer ${
                    isActive
                      ? 'bg-surface-container-high text-primary font-bold'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => handleNavClick('contact')}
            className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container transition-all cursor-pointer"
          >
            <span>প্রজেক্ট আলোচনা করুন</span>
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('admin')}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-surface-container-high text-on-surface font-label-md text-label-md hover:bg-surface-container-highest transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-base text-secondary">
              admin_panel_settings
            </span>
            <span>অ্যাডমিন পোর্টাল</span>
          </button>
        </div>
      )}
    </header>
  );
}
