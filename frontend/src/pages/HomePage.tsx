import React, { useState, useMemo, useEffect, Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { FadeIn, ScrollReveal } from '@/components/animations';
import { useSelector } from 'react-redux';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { getFullProfile } from '@/store/slices/authSlice';
import TrendingNearYou from '@/components/client/TrendingNearYou';
import collectionsAPI from '@/services/api/collectionsAPI';
import CollectionSection from '@/components/client/CollectionSection';
import CollectionPills from '@/components/client/CollectionPills';
import BannerCarousel from '@/components/client/BannerCarousel';
import { useHomepageQuery } from '@/hooks/queries/useHomepageQuery';
import ReelsFeed from '@/components/client/ReelsFeed';
import { HomeSEO } from '@/components/common/SEO';
import { selectSocialSettings } from '@/store/slices/settingsSlice';
import type { Event as UIEvent } from '@/components/client/CollectionSection.types';
import type { Event as ApiEvent } from '../types/event';
import { getPlaceholderUrl } from '../utils/placeholderImage';

// Imported Components
import FeaturedEventsCarousel, { FeaturedEvent } from '@/components/client/home/FeaturedEventsCarousel';
import StatsSection from '@/components/client/home/StatsSection';
import HomeSkeleton from '@/components/client/home/HomeSkeleton';

// Additional Sections (Lazy Loaded)
const ReviewCarouselSwiper = lazy(() => import('@/components/client/ReviewCarouselKeen'));
const GoogleReviewsCarousel = lazy(() => import('@/components/client/GoogleReviewsCarousel'));
const FeaturedBlogsSection = lazy(() => import('@/components/sections/FeaturedBlogsSection'));
const WhyChooseUs = lazy(() => import('@/components/sections/WhyChooseUs'));
const HomepageFAQs = lazy(() => import('@/components/sections/HomepageFAQs'));
const GiftCardPromo = lazy(() => import('@/components/sections/GiftCardPromo'));
const CitiesSection = lazy(() => import('@/components/sections/CitiesSection'));
const FeaturedInstructors = lazy(() => import('@/components/sections/FeaturedInstructors'));
const NewsletterSubscribe = lazy(() => import('@/components/client/NewsletterSubscribe'));

// Imported Utils
import { mapToUIEvent, mockEvents } from '@/utils/homePageUtils';

const HomePage: React.FC = () => {
  const socialSettings = useSelector(selectSocialSettings);
  const dispatch = useAppDispatch();

  // Single homepage query replaces 6 separate queries (400-600ms savings!)
  const { data: homepageData, isLoading: homepageLoading, error: homepageError } = useHomepageQuery();

  // "Trending Near You" needs the user's saved city — lazily fetch the full
  // profile only when logged in and it isn't already in the store (avoids an
  // extra request for guests / users who never touch this section).
  const { isAuthenticated, userProfile, isProfileLoading } = useAppSelector((s) => s.auth);
  useEffect(() => {
    if (isAuthenticated && !userProfile && !isProfileLoading) {
      dispatch(getFullProfile());
    }
  }, [isAuthenticated, userProfile, isProfileLoading, dispatch]);
  const nearYouCity = userProfile?.addresses?.find((a) => a.isDefault)?.city
    || userProfile?.addresses?.[0]?.city;

  // Only block on homepage query (critical data)
  const isLoading = homepageLoading;

  const [outdoorEvents, setOutdoorEvents] = useState<any[]>([]);

  useEffect(() => {
    collectionsAPI
      .getCollectionById('outdoor-experiences')
      .then((res) => {
        const list = res?.collection?.events || [];
        setOutdoorEvents(Array.isArray(list) ? list.slice(0, 9) : []);
      })
      .catch(() => setOutdoorEvents([]));
  }, []);

  // Extract data from combined response with fallbacks
  // Cast to ApiEvent[] because useHomepageQuery returns API shape
  const apiEvents = (homepageData?.events || (homepageError ? mockEvents : [])) as unknown as ApiEvent[];

  // Transform API events to UI events
  const events: UIEvent[] = apiEvents.map(mapToUIEvent);

  const featuredEventsRaw = homepageData?.featuredEvents || [];
  const featuredBlogs = homepageData?.featuredBlogs || [];
  const reels = homepageData?.reels || [];
  const bannersData = { banners: homepageData?.banners || [] };
  const statsData = homepageData?.stats;
  const seoContentData = { seoContent: homepageData?.seoContent || null };
  const collectionsData = homepageData?.collections || [];

  // Transform featured events using the same mapper for consistency, but cast to FeaturedEvent
  const featuredEvents: FeaturedEvent[] = featuredEventsRaw.slice(0, 6).map((event: any) => ({
    ...mapToUIEvent(event), // Use helper first to get standard UI fields properly mapped
    buttonLabel: 'View Details',
    image: event.images?.[0] || getPlaceholderUrl('eventCard', event.title || ''),
  }));

  const stats = statsData || {
    totalEvents: Number(import.meta.env.VITE_STATS_TOTAL_EVENTS) || 2500,
    totalVendors: Number(import.meta.env.VITE_STATS_TOTAL_VENDORS) || 750,
    totalVenues: Number(import.meta.env.VITE_STATS_TOTAL_VENUES) || 500,
    totalReviews: Number(import.meta.env.VITE_STATS_TOTAL_REVIEWS) || 10000,
    totalBookings: Number(import.meta.env.VITE_STATS_TOTAL_BOOKINGS) || 50000,
    averageRating: Number(import.meta.env.VITE_STATS_AVERAGE_RATING) || 4.8
  };

  // Load Handpicked Experiences from collection data, fallback to top events by views
  const handpickedEvents = useMemo(() => {
    const handpickedCollection = collectionsData.find(
      (c: any) => c.slug === 'handpicked-experience' || c.slug === 'handpicked-experiences'
    );
    if (handpickedCollection?.events?.length) {
      return [...handpickedCollection.events]
        .map(mapToUIEvent)
        .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
        .slice(0, 16);
    }
    const featured = events.filter(e => e.isFeatured || (e.rating && e.rating >= 4.5));
    if (featured.length >= 8) {
      return featured.sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0)).slice(0, 16);
    }
    return [...events]
      .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
      .slice(0, 16);
  }, [collectionsData, events]);
  const apiBestPriceEvents = (homepageData?.bestPriceEvents || (homepageError ? mockEvents : [])) as unknown as ApiEvent[];
  const bestPriceEventsRaw = apiBestPriceEvents.map(mapToUIEvent);

  const bestPriceEvents = useMemo(
    () => bestPriceEventsRaw.slice(0, 12),
    [bestPriceEventsRaw]
  );
  // Trending: use backend-sorted trendingEvents (viewsCount desc) — no client re-sort
  const trendingEventsRaw = (homepageData?.trendingEvents || []) as unknown as ApiEvent[];
  const trendingEvents = useMemo(
    () => trendingEventsRaw.map(mapToUIEvent),
    [trendingEventsRaw]
  );
  // Fetch Teaching Events from Homepage Data
  const teachingEventsData = homepageData?.teachingEvents || [];

  const teachingEvents = teachingEventsData.map(te => ({
    id: te._id,
    title: te.title,
    description: te.description,
    image: te.images?.[0] || (te as any).imageAssets?.[0]?.url || getPlaceholderUrl('eventCard', te.title),
    price: te.price,
    currency: te.currency,
    category: te.category,
    date: te.dateSchedule?.[0]?.startDate || te.dateSchedule?.[0]?.date,
    location: {
      city: te.location?.city || 'Online',
      address: te.location?.address
    },
    isFeatured: te.isFeatured,
    rating: 0,
    reviewsCount: 0,
    // Custom link to teaching event detail
    customLink: `/teaching-events/${te.slug || te._id}`
  }));

  if (isLoading) {
    return (
      <FadeIn>
        <HomeSkeleton />
      </FadeIn>
    );
  }

  // Extract first banner image for LCP preload optimization
  // Must match BannerCarousel's own URL selection (directUrl || url) or the
  // preloaded resource won't be the one actually rendered.
  const firstBannerAsset = bannersData?.banners?.[0]?.imageAsset;
  const firstBannerImage = firstBannerAsset?.directUrl || firstBannerAsset?.url;

  return (
    <>
      <HomeSEO
        socialSettings={socialSettings}
        seoContent={seoContentData?.seoContent ?? undefined}
        stats={statsData}
        firstBannerImage={firstBannerImage}
      />
      <div className="w-full bg-gray-50">
        {/* Hero is image-only; the page still needs one <h1> for SEO and screen readers */}
        <h1 className="sr-only">Kidrove – events, classes and activities for kids</h1>
        {/* Homepage Banner Carousel - No ScrollReveal for LCP */}
        {bannersData?.banners && bannersData.banners.length > 0 && (
          <BannerCarousel banners={bannersData.banners} />
        )}

        {/* Collections Pills */}
        <CollectionPills collections={collectionsData as any} />

        {/* Featured Events Carousel */}
        <FeaturedEventsCarousel
          featuredEvents={featuredEvents}
        />

        {/* Explore By City */}
        <Suspense fallback={<div className="h-40" />}>
          <CitiesSection />
        </Suspense>

        {/* Grid Layout - Handpicked Experiences */}
        {handpickedEvents.length > 0 && (
          <CollectionSection
            badge="Handpicked"
            title="Handpicked Experiences"
            subtitle="Curated by our team of experts - only the best activities for your family"
            events={handpickedEvents}
            layout="grid"
            eventCardVariant="default"
            maxItems={16}
            enablePagination={true}
            viewAllLink="/collections/handpicked-experience"
            showPrice={true}
            showLocation={true}
            showAgeGroup={true}
            showWishlist={false}
          />
        )}

        {/* Outdoor Experiences Showcase (replaces Recommended For You) */}
        {outdoorEvents.length > 0 && (
          <section className="py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <span className="inline-block text-xs font-bold tracking-widest uppercase text-sky-700 bg-sky-100 px-3 py-1 rounded-full border border-sky-200 mb-2">
                    Open-Air Adventures
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    🌿 Beyond the Classroom
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Curated outdoor camps, nature trails, and active weekend experiences
                  </p>
                </div>
                <Link
                  to="/collections/outdoor-experiences"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-700 hover:text-sky-800 whitespace-nowrap"
                >
                  View All →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {outdoorEvents.map((ev: any, index: number) => {
                  const img =
                    Array.isArray(ev.images) && ev.images[0]
                      ? ev.images[0]
                      : ev.featuredImage || 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=80';
                  const url = `/events/${ev.slug || ev._id}`;
                  return (
                    <a
                      key={ev._id || index}
                      href={url}
                      className="group bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-sky-300 transition-all duration-300 overflow-hidden flex flex-col justify-between h-full"
                    >
                      <div className="relative h-48 overflow-hidden bg-slate-100">
                        <img
                          src={img}
                          alt={ev.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                          <span className="text-white text-xs font-bold flex items-center gap-1.5">
                            View Event Page →
                          </span>
                        </div>
                      </div>
                      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                        <div>
                          <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-md border bg-sky-50 text-sky-800 border-sky-200">
                            {ev.category || 'Adventure'}
                          </span>
                          <h3 className="font-extrabold text-slate-800 text-lg mt-3 group-hover:text-sky-600 transition-colors leading-snug line-clamp-2">
                            {ev.title}
                          </h3>
                        </div>
                        <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-2">
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
                            <span>{ev.location?.city || 'UAE'}</span>
                          </div>
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Trending Near You — only for logged-in users with a saved city */}
        {nearYouCity && <TrendingNearYou city={nearYouCity} />}

        {/* Reels Slider */}
        {reels && reels.length > 0 && (
          <ReelsFeed reels={reels} variant="slider" title="Trending Reels" />
        )}

        {/* Classes & Courses - Teaching Events */}
        {teachingEvents.length > 0 && (
          <CollectionSection
            badge="Education"
            badgeColor="rgba(var(--color-primary-500), 0.1)"
            title="📚 Classes & Courses"
            subtitle="Learn something new with expert-led classes and workshops"
            events={teachingEvents as any[]}
            layout="grid"
            eventCardVariant="default"
            maxItems={4}
            viewAllLink="/search?type=class" // Ideally search page supports filtering by teaching events
            showPrice={true}
            showLocation={true}
            showAgeGroup={true}
            showWishlist={false}
          />
        )}

        {/* Featured Instructors */}
        <Suspense fallback={<div className="h-40" />}>
          <FeaturedInstructors />
        </Suspense>

        {/* Carousel Layout - Best Price Tickets */}
        <CollectionSection
          badge="Best Price"
          badgeColor="rgba(var(--color-primary-500), 0.1)"
          title="☀️ Best-Price Tickets to Make the Most of the Sunshine!"
          subtitle="Sunshine's out, fun's in! Grab best-price e-tickets now and make the most of this glorious weather."
          events={bestPriceEvents}
          layout="carousel"
          eventCardVariant="overlay"
          autoplay={true}
          autoplayInterval={5000}
          showNavigation={true}
          showDots={true}
          viewAllLink="/search?sortBy=price&sortOrder=asc"
          showPrice={true}
          showLocation={true}
          showWishlist={false}
          showAgeGroup={true}
        />

        {/* Horizontal Scroll Layout - Trending Now */}
        <CollectionSection
          badge="Trending"
          title="🔥 Trending Now"
          subtitle="What's popular right now in Dubai and UAE"
          events={trendingEvents}
          layout="horizontal-scroll"
          eventCardVariant="compact"
          maxItems={12}
          viewAllLink="/search?sort=trending"
          showPrice={true}
          showLocation={true}
          showStats={true}
          showWishlist={false}
          showAgeGroup={true}
        />

        {/* Why Choose Us */}
        <ScrollReveal>
          <Suspense fallback={<div className="h-40" />}>
            <WhyChooseUs />
          </Suspense>
        </ScrollReveal>

        {/* Customer Reviews */}
        <ScrollReveal>
          <Suspense fallback={<div className="h-64" />}>
            <ReviewCarouselSwiper />
          </Suspense>
        </ScrollReveal>

        {/* Google Reviews Carousel — renders nothing when empty */}
        <ScrollReveal>
          <Suspense fallback={<div className="h-64" />}>
            <GoogleReviewsCarousel />
          </Suspense>
        </ScrollReveal>

        {/* Latest Blogs */}
        {featuredBlogs && featuredBlogs.length > 0 && (
          <ScrollReveal>
            <Suspense fallback={<div className="h-64" />}>
              <FeaturedBlogsSection blogs={featuredBlogs} />
            </Suspense>
          </ScrollReveal>
        )}

        {/* FAQs */}
        <ScrollReveal>
          <Suspense fallback={<div className="h-64" />}>
            <HomepageFAQs faqItems={seoContentData?.seoContent?.faqItems} />
          </Suspense>
        </ScrollReveal>

        {/* Gift Card Promo */}
        <ScrollReveal>
          <Suspense fallback={<div className="h-40" />}>
            <GiftCardPromo />
          </Suspense>
        </ScrollReveal>

        {/* Stats Section */}
        <ScrollReveal>
          <StatsSection stats={stats} />
        </ScrollReveal>

        {/* Newsletter Subscribe */}
        <ScrollReveal>
          <Suspense fallback={<div className="h-40" />}>
            <NewsletterSubscribe />
          </Suspense>
        </ScrollReveal>
      </div>
    </>
  );
};

export default HomePage;