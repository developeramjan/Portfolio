import { useEffect } from 'react';
import { ProjectItem } from '../data/portfolioData';
import { ResilientImage } from './ResilientImage';

interface ProjectPreviewModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onStartSimilar: (project: ProjectItem) => void;
}

export function ProjectPreviewModal({
  project,
  onClose,
  onStartSimilar,
}: ProjectPreviewModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const badgeColorClass =
    project.categoryColor === 'secondary'
      ? 'text-secondary'
      : project.categoryColor === 'tertiary'
        ? 'text-tertiary'
        : 'text-primary';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-surface-container-lowest/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-surface-container rounded-2xl shadow-2xl border border-surface-container-highest/60"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Browser Bar Mockup + Close */}
        <div className="flex items-center justify-between px-6 py-4 bg-surface-container-lowest/90 border-b border-surface-container-highest/60 sticky top-0 z-10 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <span className="material-symbols-outlined text-secondary text-xl">
              language
            </span>
            <span className="font-label-sm text-label-sm text-on-surface-variant truncate">
              https://{project.liveUrlLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="প্রিভিউ বন্ধ করুন"
            className="w-9 h-9 rounded-lg bg-surface-container-high text-on-surface hover:bg-surface-bright flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Hero Image */}
        <div className="relative h-64 sm:h-72 w-full bg-surface-container-lowest overflow-hidden">
          <ResilientImage
            src={project.image}
            alt={project.alt}
            className="w-full h-full object-cover"
            fallbackIcon="web"
            fallbackLabel={project.title}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-surface-container/30 to-transparent" />
          <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span
                className={`px-3 py-1 rounded-full bg-surface-container-lowest/90 backdrop-blur-md font-label-sm text-label-sm ${badgeColorClass} inline-block mb-2`}
              >
                {project.categoryLabel}
              </span>
              <h2
                id="modal-project-title"
                className="font-headline-md text-headline-md text-on-surface"
              >
                {project.title}
              </h2>
            </div>
            <div className="text-right font-label-sm text-label-sm text-on-surface-variant">
              <div className="text-on-surface">{project.client}</div>
              <div>সময়কাল: {project.duration}</div>
            </div>
          </div>
        </div>

        {/* Details Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
            {project.fullSummary}
          </p>

          {/* Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {project.metrics.map((metric) => (
              <div
                key={metric.label}
                className="p-4 rounded-xl bg-surface-container-low text-center"
              >
                <div className="font-headline-md text-headline-md text-secondary font-bold tabular-nums">
                  {metric.value}
                </div>
                <div className="font-label-sm text-label-sm text-on-surface-variant mt-1">
                  {metric.label}
                </div>
              </div>
            ))}
          </div>

          {/* Core Features */}
          <div>
            <h3 className="font-label-lg text-label-lg text-on-surface mb-3">
              মূল আর্কিটেকচার ও ফিচারসমূহ
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {project.features.map((feat) => (
                <div
                  key={feat}
                  className="p-3 rounded-lg bg-surface-container-low flex items-start gap-2.5"
                >
                  <span className="material-symbols-outlined text-tertiary text-lg shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface">
                    {feat}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Tech Stack + Action CTA */}
          <div className="pt-4 border-t border-surface-container-highest/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-md bg-surface-container-high font-label-sm text-label-sm text-on-surface-variant"
                >
                  {tag}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onStartSimilar(project)}
              className="px-6 py-3 rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container transition-all shadow-[0_0_20px_rgba(99,102,241,0.35)] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>একই রকম প্রজেক্ট শুরু করুন</span>
              <span className="material-symbols-outlined text-lg">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
