import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Palette,
  Sparkles,
  Award,
  School,
  MapPin,
  Filter,
  X,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  Image as ImageIcon,
  Loader2,
  Search,
  Star,
  Heart,
  Users,
} from 'lucide-react';
import nationalDayAPI, { NationalDayGalleryItem } from '../../services/api/nationalDayAPI';
import { EID_AL_COMPETITION_GROUPS } from '../../constants/eidAlCompetitionWinners';

const CATEGORIES = [
  { value: 'all', label: 'All Categories' },
  { value: 'Little Artists', label: 'Little Artists (KG – Grade 2)' },
  { value: 'Young Creators', label: 'Young Creators (Grades 3–5)' },
  { value: 'Creative Visionaries', label: 'Creative Visionaries (Grades 6–8)' },
  { value: 'Emerging Artists', label: 'Emerging Artists (Grades 9–12)' },
];

const GRADES = [
  { value: 'all', label: 'All Grades' },
  { value: 'Kindergarten', label: 'Kindergarten' },
  { value: 'Grade 1', label: 'Grade 1' },
  { value: 'Grade 2', label: 'Grade 2' },
  { value: 'Grade 3', label: 'Grade 3' },
  { value: 'Grade 4', label: 'Grade 4' },
  { value: 'Grade 5', label: 'Grade 5' },
  { value: 'Grade 6', label: 'Grade 6' },
  { value: 'Grade 7', label: 'Grade 7' },
  { value: 'Grade 8', label: 'Grade 8' },
  { value: 'Grade 9', label: 'Grade 9' },
  { value: 'Grade 10', label: 'Grade 10' },
  { value: 'Grade 11', label: 'Grade 11' },
  { value: 'Grade 12', label: 'Grade 12' },
];

const MEDAL_LABELS: Record<string, { label: string; badgeClass: string }> = {
  overall_best: { label: 'Trophy Winner', badgeClass: 'bg-amber-500 text-white' },
  trophy: { label: 'Trophy Winner', badgeClass: 'bg-amber-500 text-white' },
  gold: { label: 'Gold Medal Winner', badgeClass: 'bg-yellow-500 text-white' },
  silver: { label: 'Silver Medal Winner', badgeClass: 'bg-slate-500 text-white' },
  bronze: { label: 'Bronze Medal Winner', badgeClass: 'bg-amber-700 text-white' },
  special_recognition: { label: 'Special Recognition', badgeClass: 'bg-emerald-600 text-white' },
};

const getWinnerAwardFromConstants = (item: NationalDayGalleryItem): string | null => {
  if (!item.nameDisplayed || !item.studentName || item.studentName === 'Anonymous Artist') {
    return null;
  }
  const normalized = item.studentName.trim().toLowerCase();
  const awardKeys: Array<'trophy' | 'gold' | 'silver' | 'bronze'> = [
    'trophy',
    'gold',
    'silver',
    'bronze',
  ];
  for (const key of awardKeys) {
    const list = EID_AL_COMPETITION_GROUPS[key] || [];
    if (list.some((w) => w.name.trim().toLowerCase() === normalized)) {
      return key;
    }
  }
  return null;
};

const isRotatedArtwork = (item: NationalDayGalleryItem) =>
  item.studentName?.trim().toLowerCase() === 'amaan khan pathan' &&
  item.title?.trim().toLowerCase() === 'uae - a land of dreams';

const isPdfAsset = (item: NationalDayGalleryItem) =>
  item.artworkMimetype?.toLowerCase().includes('pdf') ||
  item.artworkUrl?.toLowerCase().endsWith('.pdf');

const NationalDayGalleryPage: React.FC = () => {
  const [items, setItems] = useState<NationalDayGalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [category, setCategory] = useState('all');
  const [grade, setGrade] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [selectedArtwork, setSelectedArtwork] = useState<NationalDayGalleryItem | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchGallery = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await nationalDayAPI.getGalleryArtworks({
        page,
        limit: 18,
        category,
        grade,
        search,
      });
      if (res.success && res.data) {
        setItems(res.data.items);
        setTotalPages(res.data.pagination.totalPages || 1);
        setTotal(res.data.pagination.total || 0);
      } else {
        setError('Unable to load gallery artworks.');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load gallery artworks. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [page, category, grade, search]);

  useEffect(() => {
    fetchGallery();
  }, [fetchGallery]);

  const handleFilterChange = (setter: React.Dispatch<React.SetStateAction<string>>, value: string) => {
    setter(value);
    setPage(1);
  };

  const resetFilters = () => {
    setCategory('all');
    setGrade('all');
    setSearchInput('');
    setSearch('');
    setPage(1);
  };

  const hasActiveFilters = category !== 'all' || grade !== 'all' || search !== '';

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-emerald-50/30">
      {/* Hero Banner */}
      <section
        className="relative overflow-hidden bg-cover bg-center bg-no-repeat min-h-[540px] sm:min-h-[620px] flex items-center"
        style={{ backgroundImage: "url('/assets/eidgallery.png')" }}
      >
        <div className="relative w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-28">
          <Link
            to="/competitions/national-day-art-competition"
            className="absolute top-6 left-4 sm:left-6 lg:left-8 inline-flex items-center gap-2 text-slate-800 hover:text-slate-950 text-sm sm:text-base font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to National Day Art Competition
          </Link>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFE89E] border border-amber-400 text-slate-900 text-xs sm:text-sm font-bold uppercase tracking-wider mb-6 shadow-sm">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                NATIONAL DAY ART COMPETITION
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#0F172A]">
                Student Artwork{' '}
                <span className="relative inline-block">
                  Gallery
                  <svg
                    className="absolute -top-4 -right-3 w-7 h-7 text-amber-500 pointer-events-none"
                    viewBox="0 0 28 28"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M8 14L5 6M14 12L15 3M19 16L25 11" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                  <svg
                    className="absolute left-0 -bottom-2 w-full h-3 text-amber-500 pointer-events-none"
                    viewBox="0 0 180 12"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path d="M2 8C55 3 125 3 178 7" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                  </svg>
                </span>
              </h1>
              <p className="mt-6 text-slate-700 max-w-xl text-lg sm:text-xl leading-relaxed font-medium">
                Celebrating creativity, heritage, and national pride across the UAE.
                Only artworks with parent/guardian display consent are showcased here.
              </p>

              <div className="mt-18 flex flex-wrap items-center gap-6 sm:gap-8 text-sm sm:text-base font-semibold text-slate-800">
                <div className="inline-flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-full bg-purple-500 text-white flex items-center justify-center shadow-sm">
                    <ImageIcon className="w-4 h-4" />
                  </span>
                  <span>Student Creations</span>
                </div>
                <div className="inline-flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-sm">
                    <Heart className="w-4 h-4" />
                  </span>
                  <span>Heritage &amp; Culture</span>
                </div>
                <div className="inline-flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-full bg-amber-400 text-white flex items-center justify-center shadow-sm">
                    <Users className="w-4 h-4" />
                  </span>
                  <span>Young Talent</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 relative z-10">
        <div className="bg-white rounded-2xl shadow-md border border-slate-200/80 p-4 sm:p-5">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex items-center justify-between lg:justify-start gap-3 shrink-0">
              <div className="flex items-center gap-2 text-slate-700 font-semibold text-sm">
                <Filter className="w-4 h-4 text-amber-500" />
                Filter Gallery
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-slate-800 lg:hidden">
                <span>Top Entries</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by student name..."
                  aria-label="Search by student name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <select
                value={category}
                onChange={(e) => handleFilterChange(setCategory, e.target.value)}
                aria-label="Filter by category"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>

              <select
                value={grade}
                onChange={(e) => handleFilterChange(setGrade, e.target.value)}
                aria-label="Filter by grade"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {GRADES.map((g) => (
                  <option key={g.value} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
                Reset
              </button>
            )}

            <div className="hidden lg:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs sm:text-sm font-bold text-slate-800 shrink-0">
              <ImageIcon className="w-4 h-4 text-amber-600" />
              <span>Top Entries</span>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-500">
            <Loader2 className="w-10 h-10 animate-spin text-emerald-700 mb-3" />
            <p className="text-sm font-medium">Loading consented student artworks...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="text-red-700 font-medium">{error}</p>
            <button
              type="button"
              onClick={fetchGallery}
              className="mt-4 px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <ImageIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-800">No Artworks Found</h2>
            <p className="mt-2 text-slate-500 max-w-md mx-auto text-sm">
              {hasActiveFilters
                ? 'No consented artworks match the selected filters. Try clearing your filters to view more submissions.'
                : 'No consented artworks have been published to the gallery yet. Check back soon!'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((item) => {
                const matchedAward = getWinnerAwardFromConstants(item) || item.medal;
                const medalInfo = matchedAward ? MEDAL_LABELS[matchedAward] : null;
                const pdf = isPdfAsset(item);

                return (
                  <article
                    key={item._id}
                    onClick={() => setSelectedArtwork(item)}
                    className="group cursor-pointer rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col"
                  >
                    <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                      {pdf ? (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50 to-slate-100 text-slate-600 p-6">
                          <FileText className="w-12 h-12 text-emerald-700 mb-2" />
                          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                            PDF Artwork Submission
                          </span>
                          <span className="text-xs text-slate-500 mt-1">Click to preview</span>
                        </div>
                      ) : (
                        <img
                          src={item.artworkUrl}
                          alt={item.title}
                          loading="lazy"
                          className={
                            isRotatedArtwork(item)
                              ? 'w-full h-full object-contain -rotate-90 scale-125 group-hover:scale-[1.3] transition-transform duration-300'
                              : 'w-full h-full object-cover group-hover:scale-105 transition-transform duration-300'
                          }
                        />
                      )}

                      {medalInfo && (
                        <span
                          className={`absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm ${medalInfo.badgeClass}`}
                        >
                          <Award className="w-3.5 h-3.5" />
                          {medalInfo.label}
                        </span>
                      )}

                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 text-slate-900 text-xs font-semibold shadow">
                          <Eye className="w-3.5 h-3.5" />
                          View Artwork
                        </span>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-slate-900 text-lg leading-snug line-clamp-1">
                          {item.title}
                        </h3>
                      </div>

                      <p className="mt-1 text-sm font-medium text-emerald-700">
                        {item.studentName}
                        {item.grade ? ` • ${item.grade}` : ''}
                      </p>

                      {item.description && (
                        <p className="mt-2 text-sm text-slate-600 line-clamp-2">
                          {item.description}
                        </p>
                      )}

                      <div className="mt-auto pt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        {item.category && (
                          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
                            {item.category}
                          </span>
                        )}
                        {item.themePillar && (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 font-medium">
                            {item.themePillar}
                          </span>
                        )}
                      </div>

                      {(item.schoolName || item.schoolEmirate) && (
                        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 gap-2">
                          <span className="inline-flex items-center gap-1 truncate">
                            <School className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                            <span className="truncate">{item.schoolName}</span>
                          </span>
                          {item.schoolEmirate && (
                            <span className="inline-flex items-center gap-1 shrink-0">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              {item.schoolEmirate}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>
                <span className="text-sm text-slate-600 font-medium">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Artwork Detail Modal */}
      {selectedArtwork && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedArtwork(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl grid grid-cols-1 md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-950 flex items-center justify-center min-h-[280px] md:min-h-[420px] p-4">
              {isPdfAsset(selectedArtwork) ? (
                <div className="text-center text-white p-6">
                  <FileText className="w-16 h-16 text-emerald-400 mx-auto mb-3" />
                  <p className="text-sm text-slate-300 mb-4">
                    This submission was uploaded as a PDF document.
                  </p>
                  <a
                    href={selectedArtwork.artworkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors"
                  >
                    Open PDF in New Tab
                  </a>
                </div>
              ) : (
                <img
                  src={selectedArtwork.artworkUrl}
                  alt={selectedArtwork.title}
                  className={
                    isRotatedArtwork(selectedArtwork)
                      ? 'max-h-[75vh] w-auto object-contain rounded-lg -rotate-90'
                      : 'max-h-[75vh] w-auto object-contain rounded-lg'
                  }
                />
              )}
            </div>

            <div className="p-6 flex flex-col">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">{selectedArtwork.title}</h2>
                  <p className="mt-1 text-emerald-700 font-semibold">
                    {selectedArtwork.studentName}
                    {selectedArtwork.grade ? ` • ${selectedArtwork.grade}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedArtwork(null)}
                  aria-label="Close modal"
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {selectedArtwork.description && (
                <p className="mt-4 text-sm text-slate-600 leading-relaxed">
                  {selectedArtwork.description}
                </p>
              )}

              <dl className="mt-6 space-y-3 text-sm border-t border-slate-100 pt-4">
                {selectedArtwork.category && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Category</dt>
                    <dd className="font-medium text-slate-800 text-right">{selectedArtwork.category}</dd>
                  </div>
                )}
                {selectedArtwork.themePillar && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Theme Pillar</dt>
                    <dd className="font-medium text-slate-800 text-right">{selectedArtwork.themePillar}</dd>
                  </div>
                )}
                {selectedArtwork.medium && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500 flex items-center gap-1">
                      <Palette className="w-3.5 h-3.5" /> Medium
                    </dt>
                    <dd className="font-medium text-slate-800 text-right">{selectedArtwork.medium}</dd>
                  </div>
                )}
                {selectedArtwork.schoolName && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">School</dt>
                    <dd className="font-medium text-slate-800 text-right">{selectedArtwork.schoolName}</dd>
                  </div>
                )}
                {selectedArtwork.schoolEmirate && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Emirate</dt>
                    <dd className="font-medium text-slate-800 text-right">{selectedArtwork.schoolEmirate}</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NationalDayGalleryPage;
