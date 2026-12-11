import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FaArrowLeft, FaExclamationTriangle, FaSearch, FaEnvelope, FaPaperPlane } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useInView } from 'react-intersection-observer';
import blogAPI from '../../services/api/blogAPI';
import { Blog, BlogCategory } from '../../types/blog';
import SEO from '../../components/common/SEO';
import { getAppNameFull, getTeamName } from '../../utils/brandConfig';

// Lazy loaded blog card with intersection observer
interface BlogCardProps {
  blog: Blog;
  getCategoryName: (category: string | BlogCategory) => string;
  formatDate: (date: string) => string;
}

const BlogCard: React.FC<BlogCardProps> = ({ blog, getCategoryName, formatDate }) => {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
    rootMargin: '50px'
  });

  return (
    <Link to={`/blog/${blog.slug}`} ref={ref} className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300 block">
      <div className="h-48 overflow-hidden">
        {inView ? (
          <img
            src={blog.featuredImage || '/assets/images/placeholder.webp'}
            alt={blog.title}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            loading="lazy"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = '/assets/images/placeholder.webp';
            }}
          />
        ) : (
          <div className="w-full h-full bg-gray-200 animate-pulse" />
        )}
      </div>
      <div className="p-6">
        <div className="flex justify-between items-center mb-2 text-sm text-gray-500">
          <span>{getCategoryName(blog.category)}</span>
          <span>{blog.readTime} min read</span>
        </div>
        <h3 className="text-xl font-semibold mb-2 hover:text-primary-600 transition-colors" style={{ color: 'var(--primary-color)' }}>
          {blog.title}
        </h3>
        <p className="text-gray-600 mb-4 line-clamp-3">{blog.excerpt}</p>
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-gray-300 mr-2 flex items-center justify-center">
              {blog.author.avatar && inView ? (
                <img
                  src={blog.author.avatar}
                  alt={blog.author.name}
                  className="w-full h-full object-cover rounded-full"
                  loading="lazy"
                />
              ) : (
                <span className="text-sm font-semibold text-gray-600">
                  {blog.author.name.charAt(0)}
                </span>
              )}
            </div>
            <span className="text-sm text-gray-600">{blog.author.name}</span>
          </div>
          <span className="text-sm text-gray-500">
            {blog.publishedAt ? formatDate(blog.publishedAt) : formatDate(blog.createdAt)}
          </span>
        </div>
      </div>
    </Link>
  );
};

const BLOGS_PER_PAGE = 12;

const BlogPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | BlogCategory>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const categoryId = selectedCategory === 'All' ? undefined
    : typeof selectedCategory === 'string' ? selectedCategory
      : (selectedCategory as BlogCategory)._id;

  // TanStack Query — caches data across navigations, no blank flash on re-visit
  const { data: categoriesData } = useQuery({
    queryKey: ['blog-categories'],
    queryFn: async () => {
      const res = await blogAPI.getBlogCategories();
      const data = res.data || res;
      return (data.categories || []) as BlogCategory[];
    },
    staleTime: 10 * 60 * 1000, // categories rarely change
  });

  const { data: blogsData, isLoading: loading, error: blogsError, refetch } = useQuery({
    queryKey: ['blogs', currentPage, categoryId, searchQuery],
    queryFn: async () => {
      const response = await blogAPI.getAllBlogs({
        page: currentPage,
        limit: BLOGS_PER_PAGE,
        sortBy: 'publishedAt',
        sortOrder: 'desc',
        ...(categoryId && { category: categoryId }),
        ...(searchQuery.trim() && { search: searchQuery.trim() }),
      });
      const data = response.data || response;
      return { blogs: (data.blogs || []) as Blog[], totalPages: data.pagination?.totalPages ?? 1 };
    },
    staleTime: 2 * 60 * 1000,     // data stays fresh for 2 min
    placeholderData: (prev) => prev, // show previous data while refetching (no blank flash)
  });

  const categories = categoriesData || [];
  const blogs = blogsData?.blogs || [];
  const totalPages = blogsData?.totalPages ?? 1;
  const error = blogsError ? (blogsError as any)?.response?.data?.message || 'Failed to load blog posts' : null;

  const paginatedBlogs = blogs;

  const handleCategoryChange = (category: string | BlogCategory) => {
    const currentId = typeof selectedCategory === 'string' ? selectedCategory : selectedCategory._id;
    const newId = typeof category === 'string' ? category : category._id;
    if (currentId !== newId) {
      setSelectedCategory(category);
      setCurrentPage(1);
    }
  };

  const handlePageChange = (page: number) => {
    if (page !== currentPage && page > 0 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getCategoryName = (categoryId: string | BlogCategory): string => {
    if (typeof categoryId === 'object') {
      return categoryId.name;
    }
    const category = categories.find(cat => cat._id === categoryId);
    return category?.name || 'Uncategorized';
  };

  const allCategories: (string | BlogCategory)[] = ['All', ...categories];

  // Generate SEO data based on current state
  const generateSEOData = () => {
    const baseUrl = import.meta.env.VITE_APP_URL || 'https://gema-events.com';
    const isFiltered = selectedCategory !== 'All';
    const categoryName = isFiltered && typeof selectedCategory !== 'string' ? selectedCategory.name : '';

    const title = isFiltered
      ? `${categoryName} Articles | Kids Activities Blog | ${getAppNameFull()}`
      : `Kids Activities Blog - Tips, Ideas & Event Guides | ${getAppNameFull()}`;

    const description = isFiltered
      ? `Discover ${categoryName.toLowerCase()} articles about kids activities, events, and family fun in the UAE. Expert tips and guides for parents.`
      : 'Explore our comprehensive blog with expert tips, activity ideas, and guides for kids events and family activities in the UAE. Stay informed with the latest parenting insights.';

    const keywords = isFiltered
      ? ['kids activities blog', categoryName.toLowerCase(), 'UAE family activities', 'parenting tips', 'children events']
      : ['kids activities blog', 'parenting tips', 'family activities', 'UAE events', 'children activities', 'kids events'];

    const canonicalUrl = isFiltered
      ? `${baseUrl}/blog?category=${encodeURIComponent(categoryName)}`
      : `${baseUrl}/blog`;

    const breadcrumbs = [
      { name: 'Home', url: '/' },
      { name: 'Blog', url: '/blog' }
    ];

    if (isFiltered) {
      breadcrumbs.push({ name: categoryName, url: `/blog?category=${encodeURIComponent(categoryName)}` });
    }

    // Generate structured data for blog listing
    const structuredData = {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: `${getAppNameFull()} Blog`,
      description: 'Expert tips and guides for kids activities, events, and family fun',
      url: `${baseUrl}/blog`,
      publisher: {
        '@type': 'Organization',
        name: getAppNameFull(),
        url: baseUrl,
        logo: {
          '@type': 'ImageObject',
          url: `${baseUrl}/assets/images/logo.png`
        }
      },
      ...(blogs.length > 0 && {
        blogPost: blogs.slice(0, 5).map(blog => ({
          '@type': 'BlogPosting',
          headline: blog.title,
          description: blog.excerpt,
          url: `${baseUrl}/blog/${blog.slug}`,
          datePublished: blog.publishedAt || blog.createdAt,
          dateModified: blog.updatedAt,
          author: {
            '@type': 'Person',
            name: blog.author?.name || getTeamName()
          },
          image: blog.featuredImage,
          wordCount: blog.content ? blog.content.split(' ').length : undefined
        }))
      })
    };

    return {
      title,
      description,
      keywords,
      canonicalUrl,
      breadcrumbs,
      structuredData
    };
  };

  const seoData = generateSEOData();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(searchInput);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title={seoData.title}
        description={seoData.description}
        keywords={seoData.keywords}
        canonicalUrl={seoData.canonicalUrl}
        breadcrumbs={seoData.breadcrumbs}
        structuredData={seoData.structuredData}
      />

      {/* Hero Section */}
      <section
        className="relative w-full bg-cover bg-center bg-no-repeat min-h-[360px] sm:min-h-[460px] lg:min-h-[520px] flex items-center justify-center px-4 sm:px-6 lg:px-8 pt-20 pb-14 sm:pt-24 sm:pb-16"
        style={{ backgroundImage: "url('/assets/blogb.png')" }}
      >
        {/* Back button */}
        <Link
          to="/"
          className="absolute top-4 left-4 sm:top-6 sm:left-8 z-20 inline-flex items-center text-slate-700 hover:text-[#00827f] transition-colors text-sm font-medium bg-white/75 backdrop-blur-sm px-3.5 py-1.5 rounded-full shadow-xs"
        >
          <FaArrowLeft className="mr-2 text-xs" />
          <span>Back to Home</span>
        </Link>

        <div className="relative z-10 w-full max-w-3xl mx-auto text-center">
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-[#0e3a3d] leading-tight tracking-tight">
            Ideas, Activities &amp; Experiences
            <br />
            for Happier Kids
          </h1>
          <p className="mt-3 sm:mt-4 text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
            Discover the latest articles, tips, and insights about kids activities,
            <br className="hidden sm:inline" /> events, and parenting advice in the UAE.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-6 sm:mt-8 max-w-xl mx-auto bg-white rounded-full shadow-lg border border-slate-100 p-1.5 sm:p-2 flex items-center gap-2"
          >
            <div className="flex items-center flex-1 pl-3 sm:pl-4 gap-2.5 min-w-0">
              <FaSearch className="text-slate-400 shrink-0 text-sm sm:text-base" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  if (e.target.value === '') {
                    setSearchQuery('');
                    setCurrentPage(1);
                  }
                }}
                placeholder="Search blog articles, guides, events..."
                className="w-full bg-transparent border-0 outline-none focus:outline-none focus:ring-0 shadow-none text-sm sm:text-base text-slate-700 placeholder-slate-400"
                aria-label="Search blog articles"
              />
            </div>
            <button
              type="submit"
              className="shrink-0 bg-[#00827f] hover:bg-[#006b68] text-white font-semibold text-sm sm:text-base px-5 sm:px-7 py-2.5 rounded-full transition-colors cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-screen-xl mx-auto">

      {/* Categories Filter */}
      <div className="flex flex-wrap justify-center gap-4 mb-12">
        {allCategories.map((category) => {
          const isAll = category === 'All';
          const categoryObj = isAll ? null : category as BlogCategory;
          const isSelected = isAll
            ? selectedCategory === 'All'
            : selectedCategory !== 'All' && (selectedCategory as BlogCategory)._id === categoryObj!._id;
          const displayName = isAll ? 'All' : categoryObj!.name;

          return (
            <button
              key={isAll ? 'All' : categoryObj!._id}
              onClick={() => handleCategoryChange(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${isSelected
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                }`}
              style={isSelected ? { backgroundColor: 'var(--primary-color)' } : {}}
            >
              {displayName}
            </button>
          );
        })}
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-lg overflow-hidden shadow-md animate-pulse">
              <div className="h-48 bg-gray-200"></div>
              <div className="p-6">
                <div className="flex justify-between mb-2">
                  <div className="h-4 w-20 bg-gray-200 rounded"></div>
                  <div className="h-4 w-16 bg-gray-200 rounded"></div>
                </div>
                <div className="h-6 w-3/4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 w-full bg-gray-200 rounded mb-1"></div>
                <div className="h-4 w-full bg-gray-200 rounded mb-1"></div>
                <div className="h-4 w-2/3 bg-gray-200 rounded mb-4"></div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-gray-200 rounded-full mr-2"></div>
                    <div className="h-4 w-20 bg-gray-200 rounded"></div>
                  </div>
                  <div className="h-4 w-16 bg-gray-200 rounded"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <FaExclamationTriangle className="mx-auto text-5xl text-red-500 mb-4" />
          <h3 className="text-xl font-semibold mb-2 text-gray-900">Unable to load blog posts</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => refetch()}
            className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
            style={{ backgroundColor: 'var(--primary-color)' }}
          >
            Try Again
          </button>
        </div>
      ) : paginatedBlogs.length === 0 ? (
        <div className="text-center py-12">
          <h3 className="text-xl font-semibold mb-2 text-gray-900">
            {selectedCategory === 'All'
              ? 'No blog posts available'
              : `No posts found in ${typeof selectedCategory === 'string' ? selectedCategory : selectedCategory.name}`}
          </h3>
          <p className="text-gray-600">Check back later for new content!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {paginatedBlogs.map((blog) => (
            <BlogCard
              key={blog._id}
              blog={blog}
              getCategoryName={getCategoryName}
              formatDate={formatDate}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="mt-14 flex justify-center">
          <nav className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5" aria-label="Pagination">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`px-5 h-10 rounded-full border text-sm font-medium transition-all ${currentPage === 1
                  ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-xs cursor-pointer'
                }`}
            >
              Previous
            </button>

            {/* Page numbers */}
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }

              const isActive = pageNum === currentPage;

              return (
                <button
                  key={pageNum}
                  onClick={() => handlePageChange(pageNum)}
                  className={`w-10 h-10 rounded-full border text-sm font-semibold flex items-center justify-center transition-all cursor-pointer ${isActive
                      ? 'bg-[#00827f] border-[#00827f] text-white shadow-sm'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-xs'
                    }`}
                >
                  {pageNum}
                </button>
              );
            })}

            {totalPages > 5 && currentPage < totalPages - 2 && (
              <span className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium text-slate-400">
                ...
              </span>
            )}

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`px-5 h-10 rounded-full border text-sm font-medium transition-all ${currentPage === totalPages
                  ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-xs cursor-pointer'
                }`}
            >
              Next
            </button>
          </nav>
        </div>
      )}

      {/* Newsletter Signup */}
      {!loading && blogs.length > 0 && (
        <div
          className="mt-16 relative overflow-hidden rounded-3xl bg-cover bg-center bg-no-repeat border border-slate-100 shadow-sm px-6 py-10 sm:px-12 sm:py-14 text-center"
          style={{ backgroundImage: "url('/assets/newsletterbg.png')" }}
        >
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0e3a3d] tracking-tight">
              Subscribe to Our Newsletter
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2.5 mb-7 max-w-xl mx-auto">
              Stay updated with our latest articles, tips, and upcoming events for kids and families.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                // TODO: Implement newsletter signup
                alert('Newsletter signup coming soon!');
              }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-lg mx-auto"
            >
              <div className="flex items-center gap-3 bg-white rounded-2xl shadow-sm border border-slate-200/80 px-4 py-3 w-full sm:flex-1">
                <FaEnvelope className="text-slate-400 shrink-0 text-base" />
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Your email address"
                  className="w-full bg-transparent border-0 outline-none focus:outline-none focus:ring-0 shadow-none text-sm sm:text-base text-slate-700 placeholder-slate-400"
                  aria-label="Email address for newsletter"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-[#00827f] hover:bg-[#006b68] text-white font-semibold text-sm sm:text-base shadow-sm transition-colors cursor-pointer"
              >
                <FaPaperPlane className="text-sm" />
                <span>Subscribe</span>
              </button>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default BlogPage;