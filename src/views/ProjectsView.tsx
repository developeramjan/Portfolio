import { useState } from 'react';
import { PageRoute, ProjectItem } from '../data/portfolioData';
import { SiteContent } from '../data/siteContent';
import { ResilientImage } from '../components/ResilientImage';

interface ProjectsViewProps {
  siteContent: SiteContent;
  onNavigate: (route: PageRoute) => void;
  onSelectProject: (project: ProjectItem) => void;
}

type CategoryFilter = 'all' | 'ecommerce' | 'saas' | 'corporate';

export function ProjectsView({ siteContent, onNavigate, onSelectProject }: ProjectsViewProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all');

  const visibleProjects = siteContent.projects.filter((p) => {
    if (filter === 'all') return true;
    return p.category === filter;
  });

  return (
    <div className="flex flex-col w-full relative overflow-hidden">
      {/* Ambient glows */}
      <div className="absolute top-12 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[130px] pointer-events-none -z-10" />
      <div className="absolute top-80 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-[140px] pointer-events-none -z-10" />

      {/* Header Banner */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 pt-12 pb-12 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container-high text-primary font-label-sm text-label-sm mb-3">
              <span className="material-symbols-outlined text-sm">rocket_launch</span>
              <span>সম্পূর্ণ পোর্টফোলিও ও কেস স্টাডি</span>
            </div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">
              নির্বাচিত প্রজেক্ট শোকেস
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant mt-2">
              ই-কমার্স, SaaS এবং কর্পোরেট সেক্টরে নির্মিত বাস্তবসম্মত ও উচ্চ-পারফরম্যান্স ওয়েব সল্যুশনসমূহ। প্রতিটি প্রজেক্টে ক্লিক করে বিস্তারিত আর্কিটেকচার ও ফলাফল দেখুন।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-surface-container-low shadow-md">
            {[
              { key: 'all' as CategoryFilter, label: 'সকল প্রজেক্ট' },
              { key: 'ecommerce' as CategoryFilter, label: 'ই-কমার্স' },
              { key: 'saas' as CategoryFilter, label: 'SaaS' },
              { key: 'corporate' as CategoryFilter, label: 'কর্পোরেট' },
            ].map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`px-4 py-2 rounded-lg font-label-md text-label-md transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 pb-16 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {visibleProjects.map((project) => {
            const catColor =
              project.categoryColor === 'secondary'
                ? 'text-secondary'
                : project.categoryColor === 'tertiary'
                  ? 'text-tertiary'
                  : 'text-primary';

            return (
              <div
                key={project.id}
                className="bg-surface-container-low/90 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col group"
              >
                <div className="relative w-full h-56 bg-surface-container overflow-hidden">
                  <ResilientImage
                    src={project.image}
                    alt={project.alt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    fallbackIcon="web"
                    fallbackLabel={project.title}
                  />
                  <div className="absolute top-4 left-4">
                    <span
                      className={`px-3 py-1 rounded-full bg-surface-container-lowest/80 backdrop-blur-md font-label-sm text-label-sm ${catColor}`}
                    >
                      {project.categoryLabel}
                    </span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div>
                    <div className="flex items-center justify-between text-label-sm text-on-surface-variant mb-2">
                      <span>{project.client}</span>
                      <span>{project.duration}</span>
                    </div>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-secondary transition-colors">
                      {project.title}
                    </h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-2 leading-relaxed">
                      {project.fullSummary}
                    </p>
                  </div>

                  {/* Mini Impact Metrics */}
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    {project.metrics.map((metric) => (
                      <div
                        key={metric.label}
                        className="p-2.5 rounded-lg bg-surface-container text-center"
                      >
                        <div className="font-label-lg text-label-lg text-secondary font-bold tabular-nums">
                          {metric.value}
                        </div>
                        <div className="text-[11px] text-on-surface-variant leading-tight mt-0.5">
                          {metric.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-0.5 rounded-md bg-surface-container-high font-label-sm text-label-sm text-on-surface-variant"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="w-full py-2.5 px-4 rounded-lg bg-surface-container-high hover:bg-primary hover:text-on-primary text-primary font-label-md text-label-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>লাইভ প্রিভিউ ও বিস্তারিত দেখুন</span>
                      <span className="material-symbols-outlined text-base">open_in_new</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA Strip */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 pb-20 w-full">
        <div className="p-space-xl rounded-xl bg-surface-container-low backdrop-blur-2xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-space-lg">
          <div className="flex flex-col gap-2 max-w-xl">
            <span className="font-label-sm text-label-sm text-secondary uppercase tracking-wider">
              আপনার আইডিয়া বাস্তবায়ন করুন
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface">
              আপনার ব্যবসার জন্যও কি এমন প্রফেশনাল প্ল্যাটফর্ম প্রয়োজন?
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant">
              বাজেট ও টাইমলাইন অনুযায়ী আপনার প্রজেক্টের জন্য সেরা সমাধান নির্ধারণ করতে আজই কথা বলুন।
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="flex items-center gap-2 px-6 py-3.5 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg hover:bg-primary-container transition-all shadow-[0_0_20px_rgba(99,102,241,0.35)] cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>ফ্রি প্রজেক্ট আলোচনা শুরু করুন</span>
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </button>
        </div>
      </section>
    </div>
  );
}
