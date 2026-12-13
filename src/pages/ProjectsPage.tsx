import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';

interface ProjectsPageProps {
  navigate: (path: string) => void;
}

export function ProjectsPage({ navigate }: ProjectsPageProps) {
  const { projects } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeId, setActiveId] = useState<string | null>(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(projects.map((p) => p.serviceCategory)))],
    [projects],
  );

  const filtered = useMemo(
    () =>
      selectedCategory === 'All'
        ? projects
        : projects.filter((p) => p.serviceCategory === selectedCategory),
    [projects, selectedCategory],
  );

  const selectedProject = projects.find((p) => p.id === activeId) || null;

  return (
    <>
      <SeoHead
        pageSlug="projects"
        title="Our Projects & Solution Blueprints | Anprish Technology"
        description="Explore infrastructure, networking, Microsoft 365, cybersecurity, and custom software case studies delivered by Anprish Technology."
      />

      <section className="bg-[#0A1628] text-white py-16 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-blue-400 mb-2">Portfolio &amp; Architecture</p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white max-w-3xl">
            Projects &amp; Reference Implementations
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Real-world IT infrastructure, cloud migration, cybersecurity hardening, and custom web
            engineering solutions designed for reliability and maintainability.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-1.5 p-1 bg-[#112340] border border-slate-700 rounded-lg w-fit">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {selectedProject && (
            <div className="p-6 sm:p-8 rounded-xl border border-blue-200 bg-slate-50">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs text-slate-500 mb-1">
                    {selectedProject.serviceCategory} · {selectedProject.clientSector}
                  </p>
                  <h2 className="text-2xl font-bold text-slate-900">{selectedProject.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 whitespace-nowrap shrink-0"
                >
                  Close Details
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-sm text-slate-700">
                <div className="bg-white p-5 rounded-lg border border-slate-200">
                  <h3 className="font-bold text-slate-900 mb-2">Business Challenge</h3>
                  <p className="leading-relaxed">{selectedProject.challenge}</p>
                </div>
                <div className="bg-white p-5 rounded-lg border border-slate-200">
                  <h3 className="font-bold text-slate-900 mb-2">Technical Solution</h3>
                  <p className="leading-relaxed">{selectedProject.solution}</p>
                </div>
                <div className="bg-white p-5 rounded-lg border border-slate-200">
                  <h3 className="font-bold text-slate-900 mb-2">Operational Outcome</h3>
                  <p className="leading-relaxed">{selectedProject.outcome}</p>
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-5 border-t border-slate-200">
                <div className="flex flex-wrap gap-4">
                  {selectedProject.deliverables.map((del) => (
                    <span key={del} className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-blue-600" />
                      <span>{del}</span>
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/request-quote?service=${encodeURIComponent(selectedProject.serviceCategory)}`)
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 whitespace-nowrap shrink-0"
                >
                  <span>Request Similar Solution</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((proj) => (
              <article
                key={proj.id}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                    <SafeImage
                      src={proj.imageUrl}
                      alt={proj.title}
                      className="w-full h-full object-cover"
                      fallbackTitle={proj.serviceCategory}
                    />
                  </div>
                  <div className="p-6">
                    <p className="text-xs text-slate-500 mb-2">
                      {proj.serviceCategory} · {proj.clientSector}
                    </p>
                    <h2 className="text-lg font-bold text-slate-900">{proj.title}</h2>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{proj.summary}</p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <button
                    type="button"
                    onClick={() => setActiveId(proj.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800"
                  >
                    <span>Inspect Architecture</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
