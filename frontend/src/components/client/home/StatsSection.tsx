import React from 'react';
import { FaStar } from 'react-icons/fa';
import { FadeIn, SlideIn, StaggerContainer, NumberCounter } from '@/components/animations';

interface StatsProps {
    stats: {
        totalEvents: number;
        totalVendors: number;
        totalVenues: number;
        totalClasses?: number;
        totalReviews?: number;
        totalBookings?: number;
        averageRating?: number;
    };
}

const StatsSection: React.FC<StatsProps> = ({ stats }) => {
    return (
        <section className="relative overflow-hidden w-full bg-gradient-to-br from-slate-100/80 via-sky-50/40 to-emerald-50/50 py-14 sm:py-20 px-4 sm:px-6">
            <div className="max-w-6xl mx-auto">
                <StaggerContainer className="text-center mb-12">
                    <SlideIn direction="down">
                        <div className="inline-flex items-center gap-1.5 mb-4 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-2xs">
                            <span className="text-base">💚</span>
                            <span className="text-base font-bold uppercase tracking-wider">Our Impact</span>
                        </div>
                    </SlideIn>
                    <FadeIn delay={0.1}>
                        <h2 className="text-3xl sm:text-5xl font-black text-[#0a1a38] tracking-tight mb-3">
                            Trusted by families across{' '}
                            <span className="relative inline-block text-emerald-600">
                                UAE
                                <svg
                                    className="absolute -bottom-2.5 left-0 w-full h-3 text-emerald-500"
                                    viewBox="0 0 120 12"
                                    fill="none"
                                    preserveAspectRatio="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M2 8.5C35 2.5 85 2.5 118 8.5"
                                        stroke="currentColor"
                                        strokeWidth="3.5"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </span>
                        </h2>
                    </FadeIn>
                    <FadeIn delay={0.2}>
                        <p className="text-sm sm:text-base font-semibold text-slate-700 max-w-2xl mx-auto">
                            Helping parents discover and book the best activities for their children since 2017
                        </p>
                    </FadeIn>
                </StaggerContainer>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    {/* Trusted Partners Card */}
                    <div className="relative overflow-hidden bg-white rounded-2xl shadow-md hover:shadow-lg p-5 sm:p-8 flex flex-col items-center text-center transition-all duration-300 border border-slate-200/80">
                        <div className="pointer-events-none absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-amber-100/60" />
                        <div className="w-20 h-20 rounded-2xl mb-4 flex items-center justify-center bg-amber-50 text-amber-500">
                            <div className="relative">
                                <FaStar size={38} />
                                <FaStar className="absolute -top-1.5 -right-2 text-xs" size={13} />
                            </div>
                        </div>
                        <p className="text-sm sm:text-base font-extrabold text-[#0a1a38] mb-0.5">
                            Trusted by over
                        </p>
                        <p className="text-3xl sm:text-4xl font-black text-amber-500 mb-1">
                            <NumberCounter to={stats?.totalVendors || 750} suffix="+" />
                        </p>
                        <p className="text-xs sm:text-sm text-slate-800 font-bold">partners since 2017</p>
                    </div>

                    {/* Experiences Card */}
                    <div className="relative overflow-hidden bg-white rounded-2xl shadow-md hover:shadow-lg p-5 sm:p-8 flex flex-col items-center text-center transition-all duration-300 border border-slate-200/80">
                        <div className="pointer-events-none absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-rose-100/60" />
                        <div className="w-20 h-20 rounded-2xl mb-4 flex items-center justify-center bg-rose-50">
                            <span className="text-5xl">🎯</span>
                        </div>
                        <p className="text-3xl sm:text-4xl font-black text-rose-600 mb-1">
                            <NumberCounter to={stats?.totalEvents || 2500} suffix="+" />
                        </p>
                        <p className="text-xs sm:text-sm text-slate-800 font-bold">Experiences</p>
                    </div>

                    {/* Venue & Events Card */}
                    <div className="relative overflow-hidden bg-white rounded-2xl shadow-md hover:shadow-lg p-5 sm:p-8 flex flex-col items-center text-center transition-all duration-300 border border-slate-200/80">
                        <div className="pointer-events-none absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-sky-100/60" />
                        <div className="w-20 h-20 rounded-2xl mb-4 flex items-center justify-center bg-sky-50">
                            <span className="text-5xl">🏢</span>
                        </div>
                        <p className="text-3xl sm:text-4xl font-black text-blue-900 mb-1">
                            <NumberCounter to={stats?.totalVenues || 500} suffix="+" />
                        </p>
                        <p className="text-xs sm:text-sm text-slate-800 font-bold">Venue &amp; Events</p>
                    </div>

                    {/* Classes Card */}
                    <div className="relative overflow-hidden bg-white rounded-2xl shadow-md hover:shadow-lg p-5 sm:p-8 flex flex-col items-center text-center transition-all duration-300 border border-slate-200/80">
                        <div className="pointer-events-none absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-emerald-100/70" />
                        <div className="w-20 h-20 rounded-2xl mb-4 flex items-center justify-center bg-emerald-50">
                            <span className="text-5xl">🎓</span>
                        </div>
                        <p className="text-3xl sm:text-4xl font-black text-emerald-700 mb-1">
                            <NumberCounter to={stats?.totalClasses || stats?.totalEvents || 1000} suffix="+" />
                        </p>
                        <p className="text-xs sm:text-sm text-slate-800 font-bold">Classes</p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default StatsSection;
