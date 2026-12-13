import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';

interface BlogPageProps {
  articleSlug?: string;
  navigate: (path: string) => void;
}

export function BlogPage({ articleSlug, navigate }: BlogPageProps) {
  const { blogPosts } = useApp();
  const [queryText, setQueryText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(blogPosts.map((b) => b.category)))],
    [blogPosts],
  );

  const selectedArticle = articleSlug
    ? blogPosts.find((post) => post.slug === articleSlug)
    : null;

  const filteredPosts = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return blogPosts.filter((post) => {
      const catMatch = selectedCategory === 'All' || post.category === selectedCategory;
      const textMatch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [blogPosts, queryText, selectedCategory]);

  if (articleSlug && selectedArticle) {
    return (
      <>
        <SeoHead
          pageSlug={`blog-${selectedArticle.slug}`}
          title={selectedArticle.seoTitle || selectedArticle.title}
          description={selectedArticle.seoDescription || selectedArticle.excerpt}
          ogType="article"
        />

        <article className="py-12 lg:py-16 bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => navigate('/blog')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-800 mb-6"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Knowledge Centre</span>
            </button>

            <p className="text-xs text-slate-500 mb-3">
              {selectedArticle.category} · {selectedArticle.publishedDate} · {selectedArticle.readTime}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
              {selectedArticle.title}
            </h1>
            <p className="mt-3 text-sm text-slate-600">By {selectedArticle.author}</p>

            <div className="mt-8 aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <SafeImage
                src={selectedArticle.coverImage}
                alt={selectedArticle.title}
                className="w-full h-full object-cover"
                fallbackTitle={selectedArticle.category}
              />
            </div>

            <div className="mt-8 space-y-5 text-base text-slate-700 leading-relaxed whitespace-pre-line">
              {selectedArticle.content}
            </div>

            <div className="mt-12 p-6 sm:p-8 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Need Help Implementing This?</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Speak with an Anprish Technology engineer about your office environment.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 whitespace-nowrap shrink-0"
              >
                <span>Schedule Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </article>
      </>
    );
  }

  return (
    <>
      <SeoHead
        pageSlug="blog"
        title="Blog & IT Knowledge Centre | Anprish Technology"
        description="Practical cybersecurity checklists, Managed IT guides, Microsoft 365 governance tips, and business technology articles from Anprish Technology."
      />

      <section className="bg-[#0A1628] text-white py-16 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-blue-400 mb-2">Knowledge Centre</p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white max-w-3xl">
            Practical Guides for Business IT, Security &amp; Cloud
          </h1>
          <p className="mt-4 text-base text-slate-300 max-w-2xl leading-relaxed">
            Actionable articles written for business owners, operations leads, and IT teams.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <div className="relative max-w-sm w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search articles..."
                aria-label="Search knowledge centre articles"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#112340] border border-slate-700 rounded-lg text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 p-1 bg-[#112340] border border-slate-700 rounded-lg w-fit">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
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
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filteredPosts.length === 0 ? (
            <div className="text-center py-16 border border-slate-200 rounded-xl bg-slate-50">
              <p className="text-base font-semibold text-slate-900">No matching articles found</p>
              <p className="text-sm text-slate-600 mt-1">
                Clear your search filter to view all Knowledge Centre guides.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                      <SafeImage
                        src={post.coverImage}
                        alt={post.title}
                        className="w-full h-full object-cover"
                        fallbackTitle={post.category}
                      />
                    </div>
                    <div className="p-6">
                      <p className="text-xs text-slate-500 mb-2">
                        {post.category} · {post.publishedDate} · {post.readTime}
                      </p>
                      <h2 className="text-lg font-bold text-slate-900 leading-snug">{post.title}</h2>
                      <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{post.excerpt}</p>
                    </div>
                  </div>
                  <div className="px-6 pb-6">
                    <button
                      type="button"
                      onClick={() => navigate(`/blog/${post.slug}`)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                      <span>Read Article</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
