import React, { useState, useEffect, useCallback } from 'react';
import {
    Mail,
    Bell,
    Search,
    Trash2,
    CheckCheck,
    MessageSquare,
    Eye,
    X,
    ChevronLeft,
    ChevronRight,
    Users,
    MailOpen,
    Send,
    UserCheck,
    UserX,
    RefreshCw,
    Award,
    Image as ImageIcon,
    Download,
    Snowflake
} from 'lucide-react';
import toast from 'react-hot-toast';
import { ApiService } from '@/services/api';
import adminAPI from '@/services/api/adminAPI';
import contactAPI, { Contact, ContactStats } from '@/services/api/contactAPI';
import newsletterAPI from '@/services/api/newsletterAPI';
import partnershipAPI, { Partnership, PartnershipStats } from '@/services/api/partnershipAPI';
import competitionAPI from '@/services/api/competitionAPI';
import nationalDayAPI from '@/services/api/nationalDayAPI';
import gccCompetitionAPI from '@/services/api/gccCompetitionAPI';
import reelCompetitionAPI from '@/services/api/reelCompetitionAPI';
import WinterCampTab from './WinterCampTab';
import PrivatePageSEO from '@/components/common/PrivatePageSEO';
import { API_BASE_URL } from '@/config/api';

// ─── Types ────────────────────────────────────────────────────────────────────

interface NewsletterSubscriber {
    _id: string;
    email: string;
    name?: string;
    city?: string;
    ageOfChildren?: string;
    isActive: boolean;
    source: string;
    subscriptionDate: string;
    preferences?: {
        frequency: string;
        receivePromotions: boolean;
    };
    createdAt: string;
}

interface Pagination {
    currentPage: number;
    totalPages: number;
    totalCount: number;
    limit: number;
    hasNext: boolean;
    hasPrev: boolean;
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

function ContactStatusBadge({ status }: { status: 'new' | 'read' | 'responded' }) {
    const map = {
        new: 'bg-blue-100 text-blue-800 border border-blue-200',
        read: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
        responded: 'bg-green-100 text-green-800 border border-green-200'
    };
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${map[status]}`}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    );
}

function ActiveBadge({ isActive }: { isActive: boolean }) {
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${isActive ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-gray-100 text-gray-600 border border-gray-200'
            }`}>
            {isActive ? 'Active' : 'Inactive'}
        </span>
    );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex items-center gap-4">
            <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
                {icon}
            </div>
            <div>
                <p className="text-sm text-gray-500">{label}</p>
                <p className="text-2xl font-bold text-gray-900">{value.toLocaleString()}</p>
            </div>
        </div>
    );
}

// ─── Pagination ───────────────────────────────────────────────────────────────

function PaginationBar({ pagination, onPage }: { pagination: Pagination; onPage: (p: number) => void }) {
    if (pagination.totalPages <= 1) return null;
    return (
        <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
            <span>Showing page {pagination.currentPage} of {pagination.totalPages} ({pagination.totalCount} total)</span>
            <div className="flex items-center gap-1">
                <button
                    onClick={() => onPage(pagination.currentPage - 1)}
                    disabled={!pagination.hasPrev}
                    className="p-1.5 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: Math.min(pagination.totalPages, 7) }, (_, i) => {
                    const page = i + 1;
                    return (
                        <button
                            key={page}
                            onClick={() => onPage(page)}
                            className={`px-3 py-1.5 rounded-lg border text-sm ${page === pagination.currentPage
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'border-gray-300 hover:bg-gray-50'
                                }`}
                        >
                            {page}
                        </button>
                    );
                })}
                <button
                    onClick={() => onPage(pagination.currentPage + 1)}
                    disabled={!pagination.hasNext}
                    className="p-1.5 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    <ChevronRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}

// ─── Date Range + Export ──────────────────────────────────────────────────────

function ExportControls({
    from, to, onFrom, onTo, url, filename, params
}: {
    from: string;
    to: string;
    onFrom: (v: string) => void;
    onTo: (v: string) => void;
    url: string;
    filename: string;
    params: Record<string, string | undefined>;
}) {
    const [exporting, setExporting] = useState(false);
    const inputCls = 'px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white';

    const handleExport = async () => {
        setExporting(true);
        try {
            await ApiService.download(url, `${filename}-${new Date().toISOString().split('T')[0]}.csv`, {
                params: { ...params, from: from || undefined, to: to || undefined, format: 'csv' },
            });
        } catch (err: any) {
            toast.error(err?.message || 'Export failed');
        } finally {
            setExporting(false);
        }
    };

    return (
        <>
            <label className="flex items-center gap-2 text-xs text-gray-500">
                From
                <input type="date" value={from} max={to || undefined} onChange={e => onFrom(e.target.value)} className={inputCls} />
            </label>
            <label className="flex items-center gap-2 text-xs text-gray-500">
                To
                <input type="date" value={to} min={from || undefined} onChange={e => onTo(e.target.value)} className={inputCls} />
            </label>
            <button
                onClick={handleExport}
                disabled={exporting}
                className="px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 disabled:opacity-50"
            >
                <Download className="w-4 h-4" /> {exporting ? 'Exporting…' : 'Export CSV'}
            </button>
        </>
    );
}

// ─── Contact Detail Modal ─────────────────────────────────────────────────────

function ContactDetailModal({
    contact,
    onClose,
    onMarkRead,
    onMarkResponded,
    onDelete
}: {
    contact: Contact;
    onClose: () => void;
    onMarkRead: (id: string) => Promise<void>;
    onMarkResponded: (id: string, notes: string) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
}) {
    const [notes, setNotes] = useState(contact.notes || '');
    const [loading, setLoading] = useState(false);

    const handleMarkRead = async () => {
        setLoading(true);
        await onMarkRead(contact._id);
        setLoading(false);
    };

    const handleMarkResponded = async () => {
        setLoading(true);
        await onMarkResponded(contact._id, notes);
        setLoading(false);
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this submission?')) return;
        setLoading(true);
        await onDelete(contact._id);
        setLoading(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">{contact.name}</h2>
                        <p className="text-sm text-gray-500">{contact.email}</p>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-4">
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-gray-600 w-24 flex-shrink-0">Subject</span>
                        <span className="text-sm text-gray-900 bg-gray-50 px-3 py-1.5 rounded-lg flex-1">{contact.subject}</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-gray-600 w-24 flex-shrink-0">Status</span>
                        <ContactStatusBadge status={contact.status} />
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-gray-600 w-24 flex-shrink-0">Submitted</span>
                        <span className="text-sm text-gray-900">{new Date(contact.createdAt).toLocaleString()}</span>
                    </div>
                    {contact.readAt && (
                        <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-gray-600 w-24 flex-shrink-0">Read At</span>
                            <span className="text-sm text-gray-900">{new Date(contact.readAt).toLocaleString()}</span>
                        </div>
                    )}
                    {contact.respondedAt && (
                        <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-gray-600 w-24 flex-shrink-0">Responded</span>
                            <span className="text-sm text-gray-900">{new Date(contact.respondedAt).toLocaleString()}</span>
                        </div>
                    )}

                    <div>
                        <p className="text-sm font-medium text-gray-600 mb-2">Message</p>
                        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
                            {contact.message}
                        </div>
                    </div>

                    <div>
                        <p className="text-sm font-medium text-gray-600 mb-2">Admin Notes</p>
                        <textarea
                            value={notes}
                            onChange={e => setNotes(e.target.value)}
                            rows={3}
                            placeholder="Add notes about this submission…"
                            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        />
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="flex flex-wrap gap-2 px-6 pb-6">
                    {contact.status === 'new' && (
                        <button
                            onClick={handleMarkRead}
                            disabled={loading}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                        >
                            <MailOpen className="w-4 h-4" /> Mark as Read
                        </button>
                    )}
                    {contact.status !== 'responded' && (
                        <button
                            onClick={handleMarkResponded}
                            disabled={loading}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                        >
                            <Send className="w-4 h-4" /> Mark as Responded
                        </button>
                    )}
                    <button
                        onClick={handleDelete}
                        disabled={loading}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 ml-auto"
                    >
                        <Trash2 className="w-4 h-4" /> Delete
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Contact Tab ──────────────────────────────────────────────────────────────

function ContactTab() {
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [stats, setStats] = useState<ContactStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [page, setPage] = useState(1);
    const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

    useEffect(() => {
        const t = setTimeout(() => { setSearch(searchInput); setPage(1); }, 400);
        return () => clearTimeout(t);
    }, [searchInput]);

    const fetchContacts = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await contactAPI.getAllContacts({
                page,
                limit: 20,
                status: statusFilter as any || undefined,
                search: search || undefined,
                from: from || undefined,
                to: to || undefined
            });
            setContacts(res.contacts || []);
            setPagination(res.pagination || null);
            setStats(res.stats || null);
        } catch (err: any) {
            toast.error(err.message || 'Failed to fetch contact submissions');
        } finally {
            setIsLoading(false);
        }
    }, [page, statusFilter, search, from, to]);

    useEffect(() => { fetchContacts(); }, [fetchContacts]);

    const filtered = contacts;

    const handleMarkRead = async (id: string) => {
        try {
            await contactAPI.markAsRead(id);
            toast.success('Marked as read');
            fetchContacts();
        } catch (err: any) {
            toast.error('Failed to update status');
        }
    };

    const handleMarkResponded = async (id: string, notes: string) => {
        try {
            await contactAPI.markAsResponded(id, notes);
            toast.success('Marked as responded');
            fetchContacts();
            setSelectedContact(null);
        } catch (err: any) {
            toast.error('Failed to update status');
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await contactAPI.deleteContact(id);
            toast.success('Submission deleted');
            fetchContacts();
        } catch (err: any) {
            toast.error('Failed to delete');
        }
    };

    // Build stats counts
    const total = stats?.totalCount?.[0]?.total ?? 0;
    const newCount = stats?.statusCounts?.find(s => s._id === 'new')?.count ?? 0;
    const readCount = stats?.statusCounts?.find(s => s._id === 'read')?.count ?? 0;
    const respondedCount = stats?.statusCounts?.find(s => s._id === 'responded')?.count ?? 0;

    return (
        <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={<Mail className="w-5 h-5 text-blue-600" />} label="Total" value={total} color="bg-blue-50" />
                <StatCard icon={<Bell className="w-5 h-5 text-purple-600" />} label="New" value={newCount} color="bg-purple-50" />
                <StatCard icon={<MailOpen className="w-5 h-5 text-yellow-600" />} label="Read" value={readCount} color="bg-yellow-50" />
                <StatCard icon={<CheckCheck className="w-5 h-5 text-green-600" />} label="Responded" value={respondedCount} color="bg-green-50" />
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={e => setSearchInput(e.target.value)}
                            placeholder="Search by name, email, subject…"
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
                        className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    >
                        <option value="">All Statuses</option>
                        <option value="new">New</option>
                        <option value="read">Read</option>
                        <option value="responded">Responded</option>
                    </select>
                    <ExportControls
                        from={from} to={to}
                        onFrom={v => { setFrom(v); setPage(1); }}
                        onTo={v => { setTo(v); setPage(1); }}
                        url="/contact" filename="contact-submissions"
                        params={{ status: statusFilter || undefined, search: search || undefined }}
                    />
                    <button onClick={fetchContacts} className="p-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 text-sm text-gray-600">
                        <RefreshCw className="w-4 h-4" /> Refresh
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                        <Mail className="w-12 h-12 mb-3 opacity-40" />
                        <p className="text-lg font-medium">No submissions found</p>
                        <p className="text-sm mt-1">Contact form submissions will appear here.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600">Name / Email</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600">Subject</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">Message</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600 hidden lg:table-cell">Date</th>
                                    <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filtered.map(contact => (
                                    <tr key={contact._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-gray-900">{contact.name}</p>
                                            <p className="text-gray-500 text-xs">{contact.email}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-gray-700 text-xs bg-gray-100 px-2 py-1 rounded-md">{contact.subject}</span>
                                        </td>
                                        <td className="px-4 py-3 hidden md:table-cell max-w-xs">
                                            <p className="text-gray-600 truncate">{contact.message}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <ContactStatusBadge status={contact.status} />
                                        </td>
                                        <td className="px-4 py-3 hidden lg:table-cell text-gray-500 whitespace-nowrap">
                                            {new Date(contact.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    onClick={() => setSelectedContact(contact)}
                                                    className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                                                    title="View details"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                {contact.status === 'new' && (
                                                    <button
                                                        onClick={() => handleMarkRead(contact._id)}
                                                        className="p-1.5 rounded-lg hover:bg-yellow-50 text-yellow-600 transition-colors"
                                                        title="Mark as read"
                                                    >
                                                        <MailOpen className="w-4 h-4" />
                                                    </button>
                                                )}
                                                {contact.status !== 'responded' && (
                                                    <button
                                                        onClick={() => handleMarkResponded(contact._id, '')}
                                                        className="p-1.5 rounded-lg hover:bg-green-50 text-green-600 transition-colors"
                                                        title="Mark as responded"
                                                    >
                                                        <MessageSquare className="w-4 h-4" />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={async () => {
                                                        if (!confirm('Delete this submission?')) return;
                                                        await handleDelete(contact._id);
                                                    }}
                                                    className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {pagination && !isLoading && (
                    <div className="border-t border-gray-100 px-4 py-3">
                        <PaginationBar pagination={pagination} onPage={p => setPage(p)} />
                    </div>
                )}
            </div>

            {/* Detail Modal */}
            {selectedContact && (
                <ContactDetailModal
                    contact={selectedContact}
                    onClose={() => setSelectedContact(null)}
                    onMarkRead={async (id) => { await handleMarkRead(id); setSelectedContact(null); }}
                    onMarkResponded={handleMarkResponded}
                    onDelete={handleDelete}
                />
            )}
        </div>
    );
}

// ─── Newsletter Tab ───────────────────────────────────────────────────────────

function NewsletterTab() {
    const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [stats, setStats] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [activeFilter, setActiveFilter] = useState('');
    const [sourceFilter, setSourceFilter] = useState('');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [page, setPage] = useState(1);

    const fetchSubscribers = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await newsletterAPI.admin.getSubscribers({
                page,
                limit: 20,
                search: search || undefined,
                isActive: activeFilter || undefined,
                source: sourceFilter || undefined,
                from: from || undefined,
                to: to || undefined
            });
            setSubscribers(res.subscribers || []);
            setPagination(res.pagination || null);
            setStats(res.stats || null);
        } catch (err: any) {
            toast.error(err.message || 'Failed to fetch newsletter subscribers');
        } finally {
            setIsLoading(false);
        }
    }, [page, search, activeFilter, sourceFilter, from, to]);

    useEffect(() => { fetchSubscribers(); }, [fetchSubscribers]);

    // Debounce search
    const [searchInput, setSearchInput] = useState('');
    useEffect(() => {
        const t = setTimeout(() => { setSearch(searchInput); setPage(1); }, 400);
        return () => clearTimeout(t);
    }, [searchInput]);

    const totalSubs = stats?.totalSubscribers ?? 0;
    const activeSubs = stats?.activeSubscribers ?? 0;
    const inactiveSubs = stats?.inactiveSubscribers ?? 0;

    return (
        <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatCard icon={<Users className="w-5 h-5 text-indigo-600" />} label="Total Subscribers" value={totalSubs} color="bg-indigo-50" />
                <StatCard icon={<UserCheck className="w-5 h-5 text-green-600" />} label="Active" value={activeSubs} color="bg-green-50" />
                <StatCard icon={<UserX className="w-5 h-5 text-red-500" />} label="Unsubscribed" value={inactiveSubs} color="bg-red-50" />
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={e => setSearchInput(e.target.value)}
                            placeholder="Search by email, name, city…"
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                    <select
                        value={activeFilter}
                        onChange={e => { setActiveFilter(e.target.value); setPage(1); }}
                        className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    >
                        <option value="">All Statuses</option>
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                    </select>
                    <select
                        value={sourceFilter}
                        onChange={e => { setSourceFilter(e.target.value); setPage(1); }}
                        className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    >
                        <option value="">All Sources</option>
                        <option value="blog">Blog</option>
                        <option value="footer">Footer</option>
                        <option value="popup">Popup</option>
                        <option value="checkout">Checkout</option>
                        <option value="profile">Profile</option>
                        <option value="api">API</option>
                    </select>
                    <ExportControls
                        from={from} to={to}
                        onFrom={v => { setFrom(v); setPage(1); }}
                        onTo={v => { setTo(v); setPage(1); }}
                        url="/newsletter/admin/subscribers" filename="newsletter-subscribers"
                        params={{ search: search || undefined, isActive: activeFilter || undefined, source: sourceFilter || undefined }}
                    />
                    <button onClick={fetchSubscribers} className="p-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 text-sm text-gray-600">
                        <RefreshCw className="w-4 h-4" /> Refresh
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                    </div>
                ) : subscribers.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                        <Bell className="w-12 h-12 mb-3 opacity-40" />
                        <p className="text-lg font-medium">No subscribers found</p>
                        <p className="text-sm mt-1">Newsletter sign-ups will appear here.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600">Email</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600 hidden sm:table-cell">Name</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">City</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">Children Age</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600 hidden lg:table-cell">Source</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600 hidden lg:table-cell">Frequency</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600 hidden xl:table-cell">Subscribed</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {subscribers.map(sub => (
                                    <tr key={sub._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3">
                                            <span className="font-medium text-gray-900">{sub.email}</span>
                                        </td>
                                        <td className="px-4 py-3 hidden sm:table-cell text-gray-700">
                                            {sub.name || <span className="text-gray-400 italic">—</span>}
                                        </td>
                                        <td className="px-4 py-3 hidden md:table-cell text-gray-700">
                                            {sub.city || <span className="text-gray-400 italic">—</span>}
                                        </td>
                                        <td className="px-4 py-3 hidden md:table-cell text-gray-700">
                                            {sub.ageOfChildren || <span className="text-gray-400 italic">—</span>}
                                        </td>
                                        <td className="px-4 py-3 hidden lg:table-cell">
                                            <span className="capitalize text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-md">{sub.source}</span>
                                        </td>
                                        <td className="px-4 py-3 hidden lg:table-cell">
                                            <span className="capitalize text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-md">
                                                {sub.preferences?.frequency || '—'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <ActiveBadge isActive={sub.isActive} />
                                        </td>
                                        <td className="px-4 py-3 hidden xl:table-cell text-gray-500 whitespace-nowrap">
                                            {new Date(sub.subscriptionDate || sub.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {pagination && !isLoading && (
                    <div className="border-t border-gray-100 px-4 py-3">
                        <PaginationBar pagination={pagination} onPage={p => setPage(p)} />
                    </div>
                )}
            </div>
        </div>
    );
}

// ─── Partnership Detail Modal ───────────────────────────────────────────────────

function PartnershipDetailModal({
    partnership,
    onClose,
    onUpdateStatus,
    onDelete
}: {
    partnership: Partnership;
    onClose: () => void;
    onUpdateStatus: (id: string, status: string, notes: string) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
}) {
    const [notes, setNotes] = useState(partnership.notes || '');
    const [status, setStatus] = useState(partnership.status);
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        setLoading(true);
        await onUpdateStatus(partnership._id, status, notes);
        setLoading(false);
        onClose();
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this submission?')) return;
        setLoading(true);
        await onDelete(partnership._id);
        setLoading(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">{partnership.name}</h2>
                        <p className="text-sm text-gray-500">{partnership.email}</p>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-gray-600 w-24 flex-shrink-0">Type</span>
                        <span className="text-sm text-gray-900 bg-gray-50 px-3 py-1.5 rounded-lg flex-1 capitalize">{partnership.partnershipType}</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-gray-600 w-24 flex-shrink-0">Organization</span>
                        <span className="text-sm text-gray-900">{partnership.organization || '—'}</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-gray-600 w-24 flex-shrink-0">Phone</span>
                        <span className="text-sm text-gray-900">{partnership.phone || '—'}</span>
                    </div>
                    {partnership.website && (
                        <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-gray-600 w-24 flex-shrink-0">Website</span>
                            <span className="text-sm text-blue-600 hover:underline">
                                <a href={partnership.website.startsWith('http') ? partnership.website : `https://${partnership.website}`} target="_blank" rel="noopener noreferrer">
                                    {partnership.website}
                                </a>
                            </span>
                        </div>
                    )}
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-gray-600 w-24 flex-shrink-0">Status</span>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value as any)}
                            className="bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200 text-sm focus:ring-blue-500"
                        >
                            <option value="pending">Pending</option>
                            <option value="contacted">Contacted</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                        </select>
                    </div>

                    <div>
                        <p className="text-sm font-medium text-gray-600 mb-2">Message</p>
                        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
                            {partnership.message}
                        </div>
                    </div>

                    <div>
                        <p className="text-sm font-medium text-gray-600 mb-2">Admin Notes</p>
                        <textarea
                            value={notes}
                            onChange={e => setNotes(e.target.value)}
                            rows={3}
                            placeholder="Add notes..."
                            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                    </div>
                </div>

                <div className="flex flex-wrap gap-2 px-6 pb-6">
                    <button
                        onClick={handleSave}
                        disabled={loading || (status === partnership.status && notes === partnership.notes)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                    >
                        Save Changes
                    </button>
                    <button
                        onClick={handleDelete}
                        disabled={loading}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 ml-auto"
                    >
                        <Trash2 className="w-4 h-4" /> Delete
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Partnership Tab ──────────────────────────────────────────────────────────

function PartnershipTab() {
    const [partnerships, setPartnerships] = useState<Partnership[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [stats, setStats] = useState<PartnershipStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [page, setPage] = useState(1);
    const [selectedPartnership, setSelectedPartnership] = useState<Partnership | null>(null);

    const fetchPartnerships = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await partnershipAPI.getAll({
                page,
                limit: 20,
                status: statusFilter || undefined,
                partnershipType: typeFilter || undefined,
                search: search || undefined,
                from: from || undefined,
                to: to || undefined
            });
            setPartnerships(res.partnerships || []);
            setPagination(res.pagination || null);
            setStats(res.stats || null);
        } catch (err: any) {
            toast.error(err.message || 'Failed to fetch partnerships');
        } finally {
            setIsLoading(false);
        }
    }, [page, statusFilter, typeFilter, search, from, to]);

    useEffect(() => { fetchPartnerships(); }, [fetchPartnerships]);

    const [searchInput, setSearchInput] = useState('');
    useEffect(() => {
        const t = setTimeout(() => { setSearch(searchInput); setPage(1); }, 400);
        return () => clearTimeout(t);
    }, [searchInput]);

    const handleUpdateStatus = async (id: string, status: string, notes: string) => {
        try {
            await partnershipAPI.updateStatus(id, { status, notes });
            toast.success('Partnership updated');
            fetchPartnerships();
        } catch (err: any) {
            toast.error('Failed to update partnership');
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await partnershipAPI.delete(id);
            toast.success('Partnership deleted');
            fetchPartnerships();
        } catch (err: any) {
            toast.error('Failed to delete');
        }
    };

    const total = stats?.totalCount?.[0]?.total ?? 0;
    const pendingCount = stats?.statusCounts?.find(s => s._id === 'pending')?.count ?? 0;
    const approvedCount = stats?.statusCounts?.find(s => s._id === 'approved')?.count ?? 0;
    const rejectedCount = stats?.statusCounts?.find(s => s._id === 'rejected')?.count ?? 0;

    return (
        <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={<Users className="w-5 h-5 text-blue-600" />} label="Total" value={total} color="bg-blue-50" />
                <StatCard icon={<Bell className="w-5 h-5 text-yellow-600" />} label="Pending" value={pendingCount} color="bg-yellow-50" />
                <StatCard icon={<CheckCheck className="w-5 h-5 text-green-600" />} label="Approved" value={approvedCount} color="bg-green-50" />
                <StatCard icon={<UserX className="w-5 h-5 text-red-600" />} label="Rejected" value={rejectedCount} color="bg-red-50" />
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={e => setSearchInput(e.target.value)}
                            placeholder="Search organization, name, email…"
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
                        className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    >
                        <option value="">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="contacted">Contacted</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                    </select>
                    <select
                        value={typeFilter}
                        onChange={e => { setTypeFilter(e.target.value); setPage(1); }}
                        className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    >
                        <option value="">All Types</option>
                        <option value="vendor">Vendor</option>
                        <option value="influencer">Influencer</option>
                        <option value="school">School</option>
                        <option value="affiliate">Affiliate</option>
                        <option value="other">Other</option>
                    </select>
                    <ExportControls
                        from={from} to={to}
                        onFrom={v => { setFrom(v); setPage(1); }}
                        onTo={v => { setTo(v); setPage(1); }}
                        url="/partnerships" filename="partnership-submissions"
                        params={{ status: statusFilter || undefined, partnershipType: typeFilter || undefined, search: search || undefined }}
                    />
                    <button onClick={fetchPartnerships} className="p-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 text-sm text-gray-600">
                        <RefreshCw className="w-4 h-4" /> Refresh
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                    </div>
                ) : partnerships.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                        <UserCheck className="w-12 h-12 mb-3 opacity-40" />
                        <p className="text-lg font-medium">No partnerships found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600">Organization / Name</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600">Type</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">Date</th>
                                    <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {partnerships.map(p => (
                                    <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-gray-900">{p.organization || p.name}</p>
                                            <p className="text-gray-500 text-xs">{p.email}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="capitalize text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-md">{p.partnershipType}</span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <ContactStatusBadge status={p.status as any} />
                                        </td>
                                        <td className="px-4 py-3 hidden md:table-cell text-gray-500">
                                            {new Date(p.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1">
                                                <button
                                                    onClick={() => setSelectedPartnership(p)}
                                                    className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                {pagination && !isLoading && (
                    <div className="border-t border-gray-100 px-4 py-3">
                        <PaginationBar pagination={pagination} onPage={p => setPage(p)} />
                    </div>
                )}
            </div>

            {selectedPartnership && (
                <PartnershipDetailModal
                    partnership={selectedPartnership}
                    onClose={() => setSelectedPartnership(null)}
                    onUpdateStatus={handleUpdateStatus}
                    onDelete={handleDelete}
                />
            )}
        </div>
    );
}

// ─── Competition Detail Modal ───────────────────────────────────────────────────

// ─── Competition Detail Modal ───────────────────────────────────────────────────

function CompetitionDetailModal({
    submission,
    competitionType,
    onClose,
    onUpdateStatus,
    onDelete
}: {
    submission: any;
    competitionType: 'ai-art' | 'national-day' | 'young-voices-gcc' | 'gcc-reel-challenge';
    onClose: () => void;
    onUpdateStatus: (id: string, status: string, notes: string, medal?: string, certificateTemplateId?: string, paymentStatus?: string) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
}) {
    const [notes, setNotes] = useState(submission.adminNotes || '');
    const [status, setStatus] = useState(submission.status);
    const [paymentStatus, setPaymentStatus] = useState(submission.paymentStatus || 'pending');
    const [medal, setMedal] = useState(submission.medal || '');
    const [loading, setLoading] = useState(false);
    const [templates, setTemplates] = useState<any[]>([]);
    const [selectedTemplate, setSelectedTemplate] = useState(submission.certificateTemplateId || '');

    const subRefDisplay = submission.submissionRef || (
        competitionType === 'young-voices-gcc'
            ? `GCC2027-${submission._id.slice(-8).toUpperCase()}`
            : competitionType === 'gcc-reel-challenge'
            ? `REEL2027-${submission._id.slice(-8).toUpperCase()}`
            : competitionType === 'national-day'
            ? `UAE2026-${submission._id.slice(-8).toUpperCase()}`
            : `KAC2026-${submission._id.slice(-8).toUpperCase()}`
    );

    useEffect(() => {
        adminAPI.getCertTemplates()
            .then(data => setTemplates(data))
            .catch(err => console.error('Failed to load templates', err));
    }, []);

    useEffect(() => {
        setNotes(submission.adminNotes || '');
        setStatus(submission.status);
        setPaymentStatus(submission.paymentStatus || 'pending');
        setMedal(submission.medal || '');
        setSelectedTemplate(submission.certificateTemplateId || '');
    }, [submission]);

    const handleSave = async () => {
        setLoading(true);
        try {
            await onUpdateStatus(
                submission._id,
                status,
                notes,
                status === 'winner' ? medal : undefined,
                (status === 'approved' || status === 'winner') ? selectedTemplate : undefined,
                competitionType === 'national-day' ? paymentStatus : undefined
            );
            if ((status === 'approved' || status === 'winner') && selectedTemplate) {
                if (competitionType === 'ai-art') {
                    await competitionAPI.generateCertificate(submission._id, selectedTemplate, status === 'winner' ? medal : undefined);
                } else if (competitionType === 'national-day') {
                    await nationalDayAPI.generateCertificate(submission._id, selectedTemplate, status === 'winner' ? medal : undefined);
                } else if (competitionType === 'young-voices-gcc') {
                    await gccCompetitionAPI.generateCertificate(submission._id, selectedTemplate, status === 'winner' ? medal : undefined);
                } else {
                    await reelCompetitionAPI.generateCertificate(submission._id, selectedTemplate, status === 'winner' ? medal : undefined);
                }
                toast.success('Certificate generated and emailed successfully');
            }
        } catch (err) {
            console.error('Failed to save status or generate certificate', err);
            toast.error('Error saving or generating certificate');
        }
        setLoading(false);
        onClose();
    };

    const handleSendSingleReminder = async () => {
        if (!confirm(`Send reminder email with submission link to ${submission.participant?.parentEmail}?`)) return;
        setLoading(true);
        try {
            let res: any;
            if (competitionType === 'national-day') {
                res = await nationalDayAPI.sendReminder(submission._id);
            } else if (competitionType === 'young-voices-gcc') {
                res = await gccCompetitionAPI.sendReminder(submission._id);
            } else if (competitionType === 'gcc-reel-challenge') {
                res = await reelCompetitionAPI.sendReminder(submission._id);
            }
            toast.success(res?.message || 'Reminder email sent successfully');
        } catch (err: any) {
            toast.error(err?.response?.data?.message || err?.message || 'Failed to send reminder email');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl font-bold text-gray-900">
                                {competitionType === 'gcc-reel-challenge'
                                    ? (submission.reel?.title || 'GCC Reel Challenge')
                                    : competitionType === 'young-voices-gcc'
                                    ? (submission.story?.title || 'Young Voices of the GCC')
                                    : (submission.artwork?.title || 'Submission Details')}
                            </h2>
                            {(submission.submissionRef || subRefDisplay) && (
                                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                                    {submission.submissionRef || subRefDisplay}
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                            ID: <span className="font-mono">{submission._id}</span>
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        ✕
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Competition Content Preview */}
                    <div className="bg-gray-50 rounded-xl p-4 flex flex-col items-center border border-gray-200">
                        {competitionType === 'gcc-reel-challenge' ? (
                            submission.reel?.videoDriveLink || submission.reel?.videoUrl ? (
                                <div className="w-full flex flex-col items-center justify-center p-6 bg-white rounded-lg border border-purple-200 shadow-sm text-center">
                                    <div className="w-16 h-16 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mb-3 text-3xl font-black">
                                        🎥
                                    </div>
                                    <h4 className="font-bold text-slate-900 text-base mb-1">
                                        {submission.reel?.title || 'Mobile Video Reel'}
                                    </h4>
                                    <p className="text-xs text-slate-500 mb-2">
                                        Theme: <span className="font-semibold text-slate-700">{submission.reel?.momentTheme || submission.reel?.themeIdea || 'The Moments That Make Eid Special'}</span>
                                    </p>
                                    {submission.reel?.description && (
                                        <p className="text-xs italic text-slate-600 max-w-lg mb-4">"{submission.reel.description}"</p>
                                    )}
                                    <div className="flex gap-3">
                                        <a
                                            href={submission.reel?.videoDriveLink || submission.reel?.videoUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
                                        >
                                            <span>▶️ Open & Watch Video Reel</span>
                                        </a>
                                    </div>
                                </div>
                            ) : (
                                <div className="py-10 px-6 text-center">
                                    <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-3 text-2xl">
                                        ⏳
                                    </div>
                                    <h4 className="font-bold text-slate-900 text-sm mb-1">Video Reel Link Not Yet Submitted (Phase 2 Pending)</h4>
                                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                                        Registration and entry fee (AED 50) have been confirmed. The student has not yet submitted their Google Drive / cloud video link for Phase 2.
                                    </p>
                                </div>
                            )
                        ) : competitionType === 'young-voices-gcc' ? (
                            submission.story?.storyContent || submission.storyUpload?.storyUrl || (submission as any).storyFileUrl ? (
                                <div className="w-full flex flex-col items-center justify-center p-6 bg-white rounded-lg border border-teal-200 shadow-sm text-center">
                                    <div className="w-16 h-16 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center mb-3 text-3xl font-black">
                                        ✍️
                                    </div>
                                    <h4 className="font-bold text-slate-900 text-base mb-1">
                                        {submission.story?.title || 'Short Story Manuscript'}
                                    </h4>
                                    <p className="text-xs text-slate-500 mb-3">
                                        Theme: <span className="font-semibold text-slate-700">{submission.story?.themePillar || 'Our Heritage, Our Story'}</span>
                                        {submission.story?.wordCount ? ` · ${submission.story.wordCount} words` : ''}
                                    </p>

                                    {/* Uploaded PDF / Document Banner & Buttons */}
                                    {(submission.storyUpload?.storyUrl || (submission as any).storyFileUrl) && (
                                        <div className="w-full bg-teal-50/80 rounded-xl p-4 border border-teal-200 mb-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                                            <div className="text-left flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-teal-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                                                    PDF
                                                </div>
                                                <div>
                                                    <p className="font-bold text-teal-950 text-xs truncate max-w-[260px]">
                                                        {submission.storyUpload?.storyOriginalName || 'Story Manuscript Document'}
                                                    </p>
                                                    <p className="text-[11px] text-teal-700">
                                                        {submission.storyUpload?.storySize ? `${(submission.storyUpload.storySize / 1024).toFixed(1)} KB` : 'Uploaded manuscript file'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <a
                                                    href={`${API_BASE_URL}/gcc-competition/submissions/${submission._id}/file`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
                                                >
                                                    <span>📄 View PDF</span>
                                                </a>
                                                <a
                                                    href={`${API_BASE_URL}/gcc-competition/submissions/${submission._id}/file?download=true`}
                                                    download={submission.storyUpload?.storyOriginalName || 'story-manuscript.pdf'}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-white hover:bg-teal-50 text-teal-800 border border-teal-300 text-xs font-bold rounded-lg shadow-sm transition-colors"
                                                >
                                                    <span>⬇️ Download</span>
                                                </a>
                                            </div>
                                        </div>
                                    )}

                                    {submission.story?.storyContent && (
                                        <div className="w-full text-left bg-teal-50/60 p-4 rounded-xl border border-teal-100 max-h-56 overflow-y-auto mb-1">
                                            <span className="text-[11px] font-bold text-teal-900 block mb-1">Pasted Manuscript Text:</span>
                                            <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">{submission.story.storyContent}</p>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="py-10 px-6 text-center">
                                    <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-3 text-2xl">
                                        ⏳
                                    </div>
                                    <h4 className="font-bold text-slate-900 text-sm mb-1">Story Manuscript Not Yet Submitted (Phase 2 Pending)</h4>
                                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                                        Registration and entry fee (AED 50) have been confirmed. The student has not yet submitted their story manuscript for Phase 2.
                                    </p>
                                </div>
                            )
                        ) : submission.artworkUpload?.artworkUrl ? (
                            submission.artworkUpload?.artworkMimetype === 'application/pdf' ||
                                submission.artworkUpload?.artworkUrl?.toLowerCase().endsWith('.pdf') ||
                                submission.artworkUpload?.artworkOriginalName?.toLowerCase().endsWith('.pdf') ? (
                                <div className="w-full flex flex-col items-center justify-center p-6 bg-white rounded-lg border border-red-200 mb-4 shadow-sm">
                                    <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mb-3 text-2xl font-black">
                                        PDF
                                    </div>
                                    <p className="font-semibold text-slate-900 text-sm mb-1">{submission.artworkUpload?.artworkOriginalName || 'Artwork PDF Document'}</p>
                                    <p className="text-xs text-slate-500 mb-4">{submission.artworkUpload?.artworkSize ? `${(submission.artworkUpload.artworkSize / 1024).toFixed(1)} KB` : 'PDF Template / Artwork'}</p>
                                    <div className="flex gap-3">
                                        <a
                                            href={`${API_BASE_URL}/national-day-competition/submissions/${submission._id}/artwork`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors shadow-sm"
                                        >
                                            <span>📄 View PDF in New Tab</span>
                                        </a>
                                        <a
                                            href={`${API_BASE_URL}/national-day-competition/submissions/${submission._id}/artwork?download=true`}
                                            download={submission.artworkUpload?.artworkOriginalName || 'artwork.pdf'}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors border border-slate-300"
                                        >
                                            <span>⬇️ Download PDF</span>
                                        </a>
                                    </div>
                                </div>
                            ) : (
                                <img
                                    src={submission.artworkUpload?.artworkUrl}
                                    alt={submission.artwork?.title}
                                    className="max-h-96 rounded-lg object-contain shadow-sm mb-4"
                                    onError={(e) => {
                                        (e.target as HTMLElement).style.display = 'none';
                                    }}
                                />
                            )
                        ) : (
                            <div className="py-10 px-6 text-center">
                                <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-3 text-2xl">
                                    ⏳
                                </div>
                                <h4 className="font-bold text-slate-900 text-sm mb-1">Artwork Not Yet Uploaded (Phase 2 Pending)</h4>
                                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                                    Registration and entry fee (AED 50) have been confirmed. The student has until <strong>15 December 2026</strong> to submit their completed physical artwork / colored template.
                                </p>
                            </div>
                        )}
                        {submission.artwork?.description && (
                            <p className="text-sm font-medium text-gray-700 italic text-center max-w-2xl">"{submission.artwork?.description}"</p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Participant Info */}
                        <div className="space-y-3">
                            <h3 className="font-semibold text-gray-900 border-b pb-2">Participant Details</h3>
                            <div className="text-sm">
                                <span className="font-medium text-gray-600">Student Name:</span> {submission.participant?.studentFullName}
                            </div>
                            <div className="text-sm">
                                <span className="font-medium text-gray-600">Age:</span> {submission.participant?.studentAge}
                            </div>
                            <div className="text-sm">
                                <span className="font-medium text-gray-600">Grade:</span> {submission.participant?.grade}
                            </div>
                            {submission.participant?.category && (
                                <p className="text-sm">
                                    <span className="font-medium text-gray-600">Category:</span> {submission.participant?.category}
                                </p>
                            )}
                            {submission.participant?.cohort && (
                                <p className="text-sm">
                                    <span className="font-medium text-gray-600">Cohort:</span> {submission.participant?.cohort}
                                </p>
                            )}
                            <p className="text-sm">
                                <span className="font-medium text-gray-600">Gender:</span> {submission.participant?.gender || 'N/A'}
                            </p>
                            <div className="text-sm">
                                <span className="font-medium text-gray-600">School:</span> {submission.participant?.schoolName} ({submission.participant?.schoolEmirate})
                            </div>
                            {submission.schoolBulkRef && (
                                <div className="text-sm">
                                    <span className="font-medium text-gray-600">School Bulk Ref:</span> <span className="font-mono bg-amber-50 text-amber-800 px-1.5 py-0.5 rounded text-xs">{submission.schoolBulkRef}</span>
                                </div>
                            )}
                            <div className="text-sm mt-3 pt-3 border-t border-gray-100">
                                <span className="font-medium text-gray-600">Parent/Guardian:</span> {submission.participant?.parentName}
                            </div>
                            <div className="text-sm">
                                <span className="font-medium text-gray-600">Parent Email:</span> {submission.participant?.parentEmail}
                            </div>
                            <div className="text-sm">
                                <span className="font-medium text-gray-600">Parent Phone:</span> {submission.participant?.parentPhone}
                            </div>
                        </div>

                        {/* Competition-Specific Details */}
                        {competitionType === 'national-day' ? (
                            <div className="space-y-3">
                                <h3 className="font-semibold text-gray-900 border-b pb-2">Traditional Artwork Details</h3>
                                <div className="text-sm">
                                    <span className="font-medium text-gray-600">Traditional Medium:</span> {submission.artwork?.medium}
                                </div>
                                <div className="text-sm">
                                    <span className="font-medium text-gray-600">Theme Pillar:</span> {submission.artwork?.themePillar}
                                </div>
                                <div className="text-sm">
                                    <span className="font-medium text-gray-600">Registration Type:</span> {submission.registrationType === 'school_bulk' ? 'School Bulk' : 'Individual'}
                                </div>
                                <div className="text-sm">
                                    <span className="font-medium text-gray-600">Payment Amount:</span> AED {submission.paymentAmount || 50}.00 ({submission.paymentStatus})
                                </div>
                            </div>
                        ) : competitionType === 'young-voices-gcc' ? (
                            <div className="space-y-3">
                                <h3 className="font-semibold text-gray-900 border-b pb-2">Short Story Details</h3>
                                <div className="text-sm">
                                    <span className="font-medium text-gray-600">Story Title:</span> {submission.story?.title || 'Pending upload'}
                                </div>
                                <div className="text-sm">
                                    <span className="font-medium text-gray-600">Theme Pillar:</span> {submission.story?.themePillar || 'Our Heritage, Our Story'}
                                </div>
                                <div className="text-sm">
                                    <span className="font-medium text-gray-600">Word Count:</span> {submission.story?.wordCount || '—'}
                                </div>
                                {(submission.storyUpload?.storyUrl || (submission as any).storyFileUrl) && (
                                    <div className="text-sm flex items-center gap-2">
                                        <span className="font-medium text-gray-600">Uploaded Manuscript:</span>
                                        <a
                                            href={`${API_BASE_URL}/gcc-competition/submissions/${submission._id}/file`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-teal-700 underline font-bold hover:text-teal-900"
                                        >
                                            View PDF / Document
                                        </a>
                                    </div>
                                )}
                                {submission.story?.storyContent && (
                                    <div className="text-sm bg-teal-50/60 p-3 rounded-lg border border-teal-100 max-h-40 overflow-y-auto">
                                        <span className="font-bold text-teal-900 block mb-1">Story Content:</span>
                                        <p className="text-xs text-slate-700 whitespace-pre-wrap">{submission.story.storyContent}</p>
                                    </div>
                                )}
                                <div className="text-sm">
                                    <span className="font-medium text-gray-600">Payment Amount:</span> AED {submission.paymentAmount || 50}.00 ({submission.paymentStatus})
                                </div>
                            </div>
                        ) : competitionType === 'gcc-reel-challenge' ? (
                            <div className="space-y-3">
                                <h3 className="font-semibold text-gray-900 border-b pb-2">Reel Details</h3>
                                <div className="text-sm">
                                    <span className="font-medium text-gray-600">Reel Title:</span> {submission.reel?.title || 'Pending upload'}
                                </div>
                                <div className="text-sm">
                                    <span className="font-medium text-gray-600">Theme Idea:</span> {submission.reel?.themeIdea || 'The Moments That Make Eid Special'}
                                </div>
                                <div className="text-sm">
                                    <span className="font-medium text-gray-600">Video Duration:</span> {submission.reel?.durationSeconds ? `${submission.reel.durationSeconds}s` : '—'}
                                </div>
                                {submission.reel?.videoDriveLink && (
                                    <div className="text-sm">
                                        <span className="font-medium text-gray-600">Drive / Cloud Link:</span>{' '}
                                        <a href={submission.reel.videoDriveLink} target="_blank" rel="noreferrer" className="text-purple-600 underline">
                                            Open Video Link
                                        </a>
                                    </div>
                                )}
                                <div className="text-sm">
                                    <span className="font-medium text-gray-600">Payment Amount:</span> AED {submission.paymentAmount || 50}.00 ({submission.paymentStatus})
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                <h3 className="font-semibold text-gray-900 border-b pb-2">AI Creation Details</h3>
                                <div className="text-sm">
                                    <span className="font-medium text-gray-600">Tools:</span> {submission.aiCreation?.tools?.join(', ')} {submission.aiCreation?.otherToolName ? `(${submission.aiCreation.otherToolName})` : ''}
                                </div>
                                <div className="text-sm">
                                    <span className="font-medium text-gray-600">Creation Type:</span> {submission.aiCreation?.creationType}
                                </div>
                                <div className="text-sm mt-2">
                                    <span className="font-medium text-gray-600 block mb-1">Main Prompt:</span>
                                    <div className="bg-gray-50 p-2 rounded border border-gray-200 text-gray-800 text-xs whitespace-pre-wrap">{submission.aiCreation?.mainPrompt}</div>
                                </div>
                                {submission.aiCreation?.additionalPrompts && submission.aiCreation.additionalPrompts.length > 0 && (
                                    <div className="text-sm mt-2">
                                        <span className="font-medium text-gray-600 block mb-1">Additional Prompts:</span>
                                        {submission.aiCreation.additionalPrompts.map((p: string, i: number) => (
                                            <div key={i} className="bg-gray-50 p-2 rounded border border-gray-200 text-gray-800 text-xs whitespace-pre-wrap mb-1">{p}</div>
                                        ))}
                                    </div>
                                )}
                                {submission.aiCreation?.changesAfterGeneration && submission.aiCreation.changesAfterGeneration !== 'No changes' && (
                                    <div className="text-sm mt-2">
                                        <span className="font-medium text-gray-600 block mb-1">Changes:</span>
                                        <div className="bg-gray-50 p-2 rounded border border-gray-200 text-gray-800 text-xs whitespace-pre-wrap">
                                            <span className="font-medium block mb-1">{submission.aiCreation.changesAfterGeneration}</span>
                                            {submission.aiCreation?.changesDescription}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Declarations & Consent */}
                        <div className="space-y-3 md:col-span-2 mt-2">
                            <h3 className="font-semibold text-gray-900 border-b pb-2">Declarations & Consent</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <div className="text-sm flex items-start gap-2">
                                        <CheckCheck className={`w-4 h-4 mt-0.5 ${submission.declarations?.agreeTerms ? 'text-green-500' : 'text-gray-300'}`} />
                                        <span className="text-gray-700">Agreed to Terms & Conditions</span>
                                    </div>
                                    {competitionType === 'national-day' && (
                                        <div className="text-sm flex items-start gap-2">
                                            <CheckCheck className={`w-4 h-4 mt-0.5 ${submission.declarations?.traditionalOnlyDeclaration ? 'text-green-500' : 'text-gray-300'}`} />
                                            <span className="text-gray-700">Handmade Traditional Art (No AI)</span>
                                        </div>
                                    )}
                                    <div className="text-sm flex items-start gap-2">
                                        <CheckCheck className={`w-4 h-4 mt-0.5 ${submission.declarations?.originalityDeclaration ? 'text-green-500' : 'text-gray-300'}`} />
                                        <span className="text-gray-700">Originality Declaration</span>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="text-sm flex items-start gap-2">
                                        <CheckCheck className={`w-4 h-4 mt-0.5 ${submission.consent?.artworkDisplayPermission === 'yes' ? 'text-green-500' : 'text-gray-300'}`} />
                                        <span className="text-gray-700">Artwork Display: {submission.consent?.artworkDisplayPermission || 'No'}</span>
                                    </div>
                                    <div className="text-sm flex items-start gap-2">
                                        <CheckCheck className={`w-4 h-4 mt-0.5 ${submission.consent?.nameDisplayPermission ? 'text-green-500' : 'text-gray-300'}`} />
                                        <span className="text-gray-700">Name Display Permission</span>
                                    </div>
                                    <div className="text-sm flex items-start gap-2">
                                        <CheckCheck className={`w-4 h-4 mt-0.5 ${submission.consent?.competitionUpdatesConsent ? 'text-green-500' : 'text-gray-300'}`} />
                                        <span className="text-gray-700">Competition Updates Consent</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Admin Status */}
                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                        <h3 className="font-semibold text-blue-900 mb-3">Admin Actions</h3>
                        <div className="flex flex-col gap-3">
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-medium text-blue-800 w-24">Status:</span>
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="bg-white px-3 py-1.5 rounded-lg border border-blue-200 text-sm focus:ring-blue-500 w-48"
                                >
                                    <option value="pending">Pending</option>
                                    <option value="approved">Approved</option>
                                    <option value="winner">Winner</option>
                                    <option value="disqualified">Disqualified</option>
                                </select>
                                {status === 'winner' && (
                                    <>
                                        <span className="text-sm font-medium text-blue-800 ml-2">Medal:</span>
                                        <select
                                            value={medal}
                                            onChange={(e) => setMedal(e.target.value)}
                                            className="bg-white px-3 py-1.5 rounded-lg border border-blue-200 text-sm focus:ring-blue-500 w-48"
                                        >
                                            <option value="">Select Medal</option>
                                            <option value="Gold">Gold</option>
                                            <option value="Silver">Silver</option>
                                            <option value="Bronze">Bronze</option>
                                        </select>
                                    </>
                                )}
                            </div>
                            {(status === 'approved' || status === 'winner') && (
                                <div className="flex items-center gap-3">
                                    <span className="text-sm font-medium text-blue-800 w-24">Certificate:</span>
                                    <select
                                        value={selectedTemplate}
                                        onChange={(e) => setSelectedTemplate(e.target.value)}
                                        className="bg-white px-3 py-1.5 rounded-lg border border-blue-200 text-sm focus:ring-blue-500 w-48"
                                    >
                                        <option value="">Select Certificate</option>
                                        {templates.map(t => (
                                            <option key={t._id} value={t._id}>{t.name}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            {competitionType === 'national-day' && (
                                <div className="flex items-center gap-3">
                                    <span className="text-sm font-medium text-blue-800 w-24">Payment:</span>
                                    <select
                                        value={paymentStatus}
                                        onChange={(e) => setPaymentStatus(e.target.value)}
                                        className="bg-white px-3 py-1.5 rounded-lg border border-blue-200 text-sm focus:ring-blue-500 w-48"
                                    >
                                        <option value="pending">Not Received</option>
                                        <option value="paid">Received (Paid)</option>
                                    </select>
                                </div>
                            )}
                            <div className="flex items-start gap-3">
                                <span className="text-sm font-medium text-blue-800 w-24 mt-2">Notes:</span>
                                <textarea
                                    value={notes}
                                    onChange={e => setNotes(e.target.value)}
                                    rows={2}
                                    placeholder="Add internal notes..."
                                    className="flex-1 bg-white border border-blue-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 resize-none"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 px-6 pb-6 pt-2 bg-gray-50 border-t border-gray-100 sticky bottom-0">
                    <button
                        onClick={async () => {
                            if (!confirm('Are you sure you want to delete this submission?')) return;
                            setLoading(true);
                            await onDelete(submission._id);
                            setLoading(false);
                            onClose();
                        }}
                        disabled={loading}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                    >
                        <Trash2 className="w-4 h-4" /> Delete
                    </button>
                    {competitionType !== 'ai-art' && (
                        <button
                            onClick={handleSendSingleReminder}
                            disabled={loading}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                            title="Send email with submission link & reference number"
                        >
                            <Send className="w-4 h-4" /> Send Email
                        </button>
                    )}
                    <button
                        onClick={handleSave}
                        disabled={loading}
                        className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 ml-auto"
                    >
                        Save Evaluation
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Competition Tab ──────────────────────────────────────────────────────────

function CompetitionTab() {
    const [selectedCompetition, setSelectedCompetition] = useState<'ai-art' | 'national-day' | 'young-voices-gcc' | 'gcc-reel-challenge'>('ai-art');
    const [submissions, setSubmissions] = useState<any[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [paymentStatusFilter, setPaymentStatusFilter] = useState('');
    const [medalFilter, setMedalFilter] = useState('');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [page, setPage] = useState(1);
    const [selectedSubmission, setSelectedSubmission] = useState<any | null>(null);
    const [isSendingReminder, setIsSendingReminder] = useState(false);
    const [sendingReminderId, setSendingReminderId] = useState<string | null>(null);

    const handleSendReminder = async (sub?: any) => {
        const isBulk = !sub;
        const confirmMsg = isBulk
            ? `Send reminder email with submission link to ALL pending registrations in ${
                selectedCompetition === 'national-day'
                    ? 'Eid Al Etihad'
                    : selectedCompetition === 'young-voices-gcc'
                    ? 'Young Voices'
                    : 'Ramadan & Eid'
              }?`
            : `Send reminder email with submission link to ${sub.participant?.parentEmail} (Ref: ${
                sub.submissionRef || sub._id
              })?`;

        if (!confirm(confirmMsg)) return;

        if (isBulk) {
            setIsSendingReminder(true);
        } else {
            setSendingReminderId(sub._id);
        }

        try {
            let res: any;
            if (selectedCompetition === 'national-day') {
                res = await nationalDayAPI.sendReminder(sub?._id);
            } else if (selectedCompetition === 'young-voices-gcc') {
                res = await gccCompetitionAPI.sendReminder(sub?._id);
            } else if (selectedCompetition === 'gcc-reel-challenge') {
                res = await reelCompetitionAPI.sendReminder(sub?._id);
            }
            toast.success(res?.message || 'Reminder email(s) sent successfully');
        } catch (err: any) {
            toast.error(err?.response?.data?.message || err?.message || 'Failed to send reminder email');
        } finally {
            if (isBulk) {
                setIsSendingReminder(false);
            } else {
                setSendingReminderId(null);
            }
        }
    };

    const fetchSubmissions = useCallback(async () => {
        setIsLoading(true);
        try {
            if (selectedCompetition === 'ai-art') {
                const res = await competitionAPI.getSubmissions({
                    page,
                    limit: 20,
                    status: statusFilter || undefined,
                    paymentStatus: paymentStatusFilter || undefined,
                    medal: medalFilter || undefined,
                    search: search || undefined,
                    from: from || undefined,
                    to: to || undefined,
                });
                setSubmissions(res.data.submissions || []);
                setPagination({
                    currentPage: res.data.pagination.page,
                    totalPages: res.data.pagination.pages,
                    totalCount: res.data.pagination.total,
                    limit: res.data.pagination.limit,
                    hasNext: res.data.pagination.page < res.data.pagination.pages,
                    hasPrev: res.data.pagination.page > 1
                });
            } else if (selectedCompetition === 'national-day') {
                const res = await nationalDayAPI.getSubmissions({
                    page,
                    limit: 20,
                    status: statusFilter || undefined,
                    paymentStatus: paymentStatusFilter || undefined,
                    search: search || undefined,
                    from: from || undefined,
                    to: to || undefined,
                });
                setSubmissions(res.data.submissions || []);
                setPagination({
                    currentPage: res.data.page,
                    totalPages: res.data.pages,
                    totalCount: res.data.total,
                    limit: 20,
                    hasNext: res.data.page < res.data.pages,
                    hasPrev: res.data.page > 1
                });
            } else if (selectedCompetition === 'young-voices-gcc') {
                const res = await gccCompetitionAPI.getSubmissions({
                    page,
                    limit: 20,
                    status: statusFilter || undefined,
                    paymentStatus: paymentStatusFilter || undefined,
                    search: search || undefined,
                });
                setSubmissions(res.data.submissions || []);
                setPagination({
                    currentPage: res.data.page,
                    totalPages: res.data.pages,
                    totalCount: res.data.total,
                    limit: 20,
                    hasNext: res.data.page < res.data.pages,
                    hasPrev: res.data.page > 1
                });
            } else {
                const res = await reelCompetitionAPI.getSubmissions({
                    page,
                    limit: 20,
                    status: statusFilter || undefined,
                    paymentStatus: paymentStatusFilter || undefined,
                    search: search || undefined,
                });
                setSubmissions(res.data.submissions || []);
                setPagination({
                    currentPage: res.data.page,
                    totalPages: res.data.pages,
                    totalCount: res.data.total,
                    limit: 20,
                    hasNext: res.data.page < res.data.pages,
                    hasPrev: res.data.page > 1
                });
            }
        } catch (err: any) {
            toast.error(err.message || 'Failed to fetch competition submissions');
        } finally {
            setIsLoading(false);
        }
    }, [selectedCompetition, page, statusFilter, paymentStatusFilter, medalFilter, search, from, to]);

    useEffect(() => { fetchSubmissions(); }, [fetchSubmissions]);

    // Debounce search
    useEffect(() => {
        const t = setTimeout(() => { setSearch(searchInput); setPage(1); }, 400);
        return () => clearTimeout(t);
    }, [searchInput]);

    const handleUpdateStatus = async (id: string, status: string, notes: string, medal?: string, certificateTemplateId?: string, paymentStatus?: string) => {
        try {
            if (selectedCompetition === 'ai-art') {
                await competitionAPI.updateSubmissionStatus(id, status, notes, medal, certificateTemplateId);
            } else if (selectedCompetition === 'national-day') {
                await nationalDayAPI.updateSubmissionStatus(id, status, notes, medal, certificateTemplateId, paymentStatus);
            } else {
                await gccCompetitionAPI.updateSubmissionStatus(id, status, notes, medal, certificateTemplateId);
            }
            toast.success('Status updated successfully');
            fetchSubmissions();
        } catch (err: any) {
            toast.error('Failed to update submission');
        }
    };

    const handleDelete = async (id: string) => {
        try {
            if (selectedCompetition === 'ai-art') {
                await competitionAPI.deleteSubmission(id);
            } else if (selectedCompetition === 'national-day') {
                await nationalDayAPI.deleteSubmission(id);
            } else {
                await gccCompetitionAPI.deleteSubmission(id);
            }
            toast.success('Submission deleted successfully');
            fetchSubmissions();
        } catch (err: any) {
            toast.error('Failed to delete submission');
        }
    };

    return (
        <div className="space-y-6">
            {/* Competition Selector Switcher */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-3">
                <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider pl-2">Select Competition:</span>
                        <div className="flex bg-gray-100 p-1 rounded-lg">
                            <button
                                onClick={() => { setSelectedCompetition('ai-art'); setPage(1); }}
                                className={`px-4 py-2 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${selectedCompetition === 'ai-art'
                                        ? 'bg-white text-purple-700 shadow-sm'
                                        : 'text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                <span>🤖</span> AI Art
                            </button>
                            <button
                                onClick={() => { setSelectedCompetition('national-day'); setPage(1); }}
                                className={`px-4 py-2 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${selectedCompetition === 'national-day'
                                        ? 'bg-white text-emerald-800 shadow-sm'
                                        : 'text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                <span>🇦🇪</span> Eid Al Etihad
                            </button>
                            <button
                                onClick={() => { setSelectedCompetition('young-voices-gcc'); setPage(1); }}
                                className={`px-4 py-2 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${selectedCompetition === 'young-voices-gcc'
                                        ? 'bg-white text-teal-800 shadow-sm'
                                        : 'text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                <span>✍️</span> Young Voices
                            </button>
                            <button
                                onClick={() => { setSelectedCompetition('gcc-reel-challenge'); setPage(1); }}
                                className={`px-4 py-2 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${selectedCompetition === 'gcc-reel-challenge'
                                        ? 'bg-white text-purple-800 shadow-sm'
                                        : 'text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                <span>🎬</span> Ramadan & Eid
                            </button>
                        </div>
                    </div>

                    <div className="text-xs font-medium text-gray-500 pr-2">
                        {pagination ? `Total ${pagination.totalCount} entries` : ''}
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            value={searchInput}
                            onChange={e => setSearchInput(e.target.value)}
                            placeholder="Search by student, parent email, artwork title…"
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
                        className="pl-4 pr-10 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    >
                        <option value="">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="under_review">Under Review</option>
                        <option value="approved">Approved</option>
                        <option value="winner">Winner</option>
                        <option value="rejected">Rejected</option>
                        <option value="disqualified">Disqualified</option>
                    </select>
                    <select
                        value={paymentStatusFilter}
                        onChange={e => { setPaymentStatusFilter(e.target.value); setPage(1); }}
                        className="pl-4 pr-10 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    >
                        <option value="">All Payments</option>
                        <option value="paid">Received</option>
                        <option value="pending">Not Received</option>
                    </select>
                    <select
                        value={medalFilter}
                        onChange={e => { setMedalFilter(e.target.value); setPage(1); }}
                        className="pl-4 pr-10 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    >
                        <option value="">All Medals</option>
                        <option value="Gold">Gold</option>
                        <option value="Silver">Silver</option>
                        <option value="Bronze">Bronze</option>
                    </select>
                    <ExportControls
                        from={from} to={to}
                        onFrom={v => { setFrom(v); setPage(1); }}
                        onTo={v => { setTo(v); setPage(1); }}
                        url={selectedCompetition === 'ai-art' ? '/competition/submissions' : '/national-day-competition/submissions'}
                        filename={selectedCompetition === 'ai-art' ? 'ai-art-competition' : 'national-day-competition'}
                        params={{
                            status: statusFilter || undefined,
                            paymentStatus: paymentStatusFilter || undefined,
                            // national-day backend also honours medal; both accept it
                            medal: medalFilter || undefined,
                            search: search || undefined,
                        }}
                    />
                    {selectedCompetition !== 'ai-art' && (
                        <button
                            onClick={() => handleSendReminder()}
                            disabled={isSendingReminder}
                            className="p-2.5 bg-amber-50 border border-amber-300 text-amber-800 rounded-lg hover:bg-amber-100 transition-colors flex items-center gap-2 text-sm font-semibold disabled:opacity-50"
                            title="Send email to all participants whose artwork/entry is pending with reference number & submission link"
                        >
                            <Send className={`w-4 h-4 ${isSendingReminder ? 'animate-pulse' : ''}`} />
                            {isSendingReminder ? 'Sending Emails...' : 'Send email'}
                        </button>
                    )}
                    <button onClick={fetchSubmissions} className="p-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 text-sm text-gray-600">
                        <RefreshCw className="w-4 h-4" /> Refresh
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                    </div>
                ) : submissions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                        <ImageIcon className="w-12 h-12 mb-3 opacity-40" />
                        <p className="text-lg font-medium">No competition submissions found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600">Ref No.</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600">Artwork / Title</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600">Student</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">School</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600">Payment</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600">Medals</th>
                                    <th className="text-left px-4 py-3 font-medium text-gray-600 hidden lg:table-cell">Date</th>
                                    <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {submissions.map(sub => (
                                    <tr key={sub._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3">
                                            <span className="font-mono text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">
                                                {sub.submissionRef || (
                                                    selectedCompetition === 'young-voices-gcc'
                                                        ? `GCC2027-${sub._id.slice(-8).toUpperCase()}`
                                                        : selectedCompetition === 'gcc-reel-challenge'
                                                        ? `REEL2027-${sub._id.slice(-8).toUpperCase()}`
                                                        : selectedCompetition === 'national-day'
                                                        ? `UAE2026-${sub._id.slice(-8).toUpperCase()}`
                                                        : `KAC2026-${sub._id.slice(-8).toUpperCase()}`
                                                )}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            {sub.artwork?.title ? (
                                                <p className="font-medium text-gray-900 truncate max-w-[200px]">{sub.artwork.title}</p>
                                            ) : sub.story?.title ? (
                                                <p className="font-medium text-gray-900 truncate max-w-[200px]">{sub.story.title}</p>
                                            ) : sub.reel?.title ? (
                                                <p className="font-medium text-gray-900 truncate max-w-[200px]">{sub.reel.title}</p>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                                    ⏳ {selectedCompetition === 'young-voices-gcc' ? 'Story Pending (Phase 2)' : selectedCompetition === 'gcc-reel-challenge' ? 'Reel Pending (Phase 2)' : 'Artwork Pending (Phase 2)'}
                                                </span>
                                            )}
                                            {selectedCompetition === 'national-day' && sub.artwork?.medium && (
                                                <p className="text-xs text-gray-400 truncate max-w-[200px]">{sub.artwork?.medium}</p>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-gray-900">{sub.participant?.studentFullName}</p>
                                            <p className="text-gray-500 text-xs">{sub.participant?.grade ? `Grade ${sub.participant.grade}` : ''} {sub.participant?.category ? `· ${sub.participant.category}` : ''}</p>
                                        </td>
                                        <td className="px-4 py-3 hidden md:table-cell">
                                            <p className="text-gray-900 text-sm truncate max-w-[200px]">{sub.participant?.schoolName}</p>
                                            <p className="text-gray-500 text-xs">{sub.participant?.country ? `${sub.participant.country} · ${sub.participant.city || ''}` : sub.participant?.schoolEmirate}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full capitalize
                                                ${sub.status === 'winner' ? 'bg-yellow-100 text-yellow-800' :
                                                    sub.status === 'approved' ? 'bg-purple-100 text-purple-800' :
                                                        sub.status === 'under_review' ? 'bg-blue-100 text-blue-800' :
                                                            sub.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                                sub.status === 'disqualified' ? 'bg-gray-200 text-gray-800' :
                                                                    'bg-gray-100 text-gray-800'}`}>
                                                {sub.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full capitalize
                                                ${sub.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                {sub.paymentStatus === 'paid' ? 'Received' : 'Not Received'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            {sub.medal ? (
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-full border shadow-2xs capitalize
                                                    ${sub.medal.toLowerCase() === 'gold' ? 'bg-amber-100 text-amber-900 border-amber-300' :
                                                        sub.medal.toLowerCase() === 'silver' ? 'bg-slate-100 text-slate-800 border-slate-300' :
                                                            sub.medal.toLowerCase() === 'bronze' ? 'bg-orange-100 text-orange-900 border-orange-300' : 'bg-yellow-50 text-yellow-800 border-yellow-200'}`}
                                                >
                                                    {sub.medal.toLowerCase() === 'gold' ? '🥇' : sub.medal.toLowerCase() === 'silver' ? '🥈' : sub.medal.toLowerCase() === 'bronze' ? '🥉' : '🎖️'} {sub.medal}
                                                </span>
                                            ) : (
                                                <span className="text-gray-400 text-xs">-</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 hidden lg:table-cell text-gray-500 whitespace-nowrap">
                                            {new Date(sub.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <div className="flex items-center justify-end gap-1.5">
                                                {selectedCompetition !== 'ai-art' && (!sub.artwork?.title && !sub.story?.title && !sub.reel?.title || sub.status === 'pending') && (
                                                    <button
                                                        onClick={() => handleSendReminder(sub)}
                                                        disabled={sendingReminderId === sub._id}
                                                        className="p-2 shrink-0 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 transition-colors disabled:opacity-50 shadow-xs"
                                                        title="Send reminder email with submission link & reference number"
                                                    >
                                                        <Send className={`w-4 h-4 ${sendingReminderId === sub._id ? 'animate-pulse' : ''}`} />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => setSelectedSubmission(sub)}
                                                    className="p-2 shrink-0 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition-colors shadow-xs"
                                                    title="View Submission Details"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={async () => {
                                                        if (!confirm('Delete this submission?')) return;
                                                        await handleDelete(sub._id);
                                                    }}
                                                    className="p-2 shrink-0 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition-colors shadow-xs"
                                                    title="Delete Submission"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                {pagination && !isLoading && (
                    <div className="border-t border-gray-100 px-4 py-3">
                        <PaginationBar pagination={pagination} onPage={p => setPage(p)} />
                    </div>
                )}
            </div>

            {selectedSubmission && (
                <CompetitionDetailModal
                    submission={selectedSubmission}
                    competitionType={selectedCompetition}
                    onClose={() => setSelectedSubmission(null)}
                    onUpdateStatus={handleUpdateStatus}
                    onDelete={handleDelete}
                />
            )}
        </div>
    );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

type TabId = 'contact' | 'newsletter' | 'partnership' | 'competition' | 'winter-camp';

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
    {
        id: 'contact',
        label: 'Contact',
        icon: <Mail className="w-4 h-4" />
    },
    {
        id: 'newsletter',
        label: 'Newsletter',
        icon: <Bell className="w-4 h-4" />
    },
    {
        id: 'partnership',
        label: 'Partnerships',
        icon: <UserCheck className="w-4 h-4" />
    },
    {
        id: 'competition',
        label: 'Competition',
        icon: <Award className="w-4 h-4" />
    },
    {
        id: 'winter-camp',
        label: 'Winter Camp',
        icon: <Snowflake className="w-4 h-4 text-sky-500" />
    }
];

const AdminSubmissionsPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<TabId>('contact');

    return (
        <>
            <PrivatePageSEO title="Admin – Form Submissions | Kidrove" description="View all form submissions including contact messages and newsletter sign-ups." />

            <div className="p-6 space-y-6">
                {/* Page Header */}
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Form Submissions</h1>
                    <p className="text-gray-500 mt-1 text-sm">View and manage all incoming submissions from your public-facing forms.</p>
                </div>

                {/* Tab Bar */}
                <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
                    {TABS.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === tab.id
                                ? 'bg-white text-gray-900 shadow-sm'
                                : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                {activeTab === 'contact' && <ContactTab />}
                {activeTab === 'newsletter' && <NewsletterTab />}
                {activeTab === 'partnership' && <PartnershipTab />}
                {activeTab === 'competition' && <CompetitionTab />}
                {activeTab === 'winter-camp' && <WinterCampTab />}
            </div>
        </>
    );
};

export default AdminSubmissionsPage;
