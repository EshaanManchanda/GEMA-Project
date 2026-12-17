import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { FaTimes, FaPlus, FaTrash, FaSave } from 'react-icons/fa';
import adminAPI from '../../services/api/adminAPI';
import categoriesAPI, { Category } from '../../services/api/categoriesAPI';
import MediaPickerModal from './media/MediaPickerModal';

// Lazy load TipTapEditor (~200KB) - only loaded when modal opens
const TipTapEditor = lazy(() => import('../common/TipTapEditor'));
const TipTapEditorFallback = () => (
  <div className="border border-gray-300 rounded-lg p-4 min-h-[300px] bg-gray-50 animate-pulse">
    <div className="h-10 bg-gray-200 rounded mb-4" />
    <div className="space-y-2">
      <div className="h-4 bg-gray-200 rounded w-3/4" />
      <div className="h-4 bg-gray-200 rounded w-1/2" />
    </div>
  </div>
);
import { MediaAsset } from '../../store/slices/mediaSlice';
import SEOEditor from '../seo/SEOEditor';
import { config } from '../../config';
import { logger } from '../../utils/logger';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorBoundary from '../common/ErrorBoundary';

interface Vendor {
  id: string;
  fullName: string;
  email: string;
}

interface Teacher {
  id: string;
  fullName: string;
  email: string;
}

interface TimeSlotEntry {
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  availableSeats: number;
  price?: number;
}

interface DateSchedule {
  startDate: string;
  endDate: string;
  availableSeats: number;
  totalSeats: number;
  price: number;
  /** Optional time slots per schedule â€” mirrors backend dateSchedule[].timeSlots */
  timeSlots?: TimeSlotEntry[];
}

interface EventCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

const EDUCATIONAL_TYPES = ['Class', 'Camp', 'Masterclass', 'Course', 'Workshop'];

const EventCreateModal: React.FC<EventCreateModalProps> = ({ isOpen, onClose, onSave }) => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'basic' | 'location' | 'schedule' | 'seo' | 'advanced'>('basic');

  // Form data
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleDescriptionChange = useCallback((html: string) => {
    console.log('EventCreateModal received description:', html);
    setDescription(html);
  }, []);
  const [shortDescription, setShortDescription] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState<'Olympiad' | 'Championship' | 'Competition' | 'Event' | 'Course' | 'Venue' | 'Workshop' | 'Class' | 'Camp' | 'Masterclass'>('Event');
  const [venueType, setVenueType] = useState<'Indoor' | 'Outdoor' | 'Online' | 'Offline'>('Indoor');
  const [ageRange, setAgeRange] = useState<[number, number]>([0, 100]);
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState(0);
  const [lng, setLng] = useState(0);
  const [price, setPrice] = useState(0);
  const [currency, setCurrency] = useState('AED');
  const [vendorId, setVendorId] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [tags, setTags] = useState('');
  const [, setImages] = useState('');
  const [selectedImageAssets, setSelectedImageAssets] = useState<MediaAsset[]>([]);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [seoData, setSeoData] = useState({
    title: '',
    description: '',
    keywords: [] as string[],
    canonicalUrl: ''
  });
  const [dateSchedule, setDateSchedule] = useState<DateSchedule[]>([
    { startDate: '', endDate: '', availableSeats: 0, totalSeats: 0, price: 0 }
  ]);
  const [isApproved, setIsApproved] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isFreeEvent, setIsFreeEvent] = useState(false);
  const [meetingLink, setMeetingLink] = useState('');
  const [meetingPassword, setMeetingPassword] = useState('');
  const [hasMeetingPassword, setHasMeetingPassword] = useState(false);
  const [faqs, setFaqs] = useState<Array<{ question: string; answer: string }>>([]);
  // Syllabus â€” matches backend Event.ts schema: modules with optional nested lessons
  const [syllabus, setSyllabus] = useState<Array<{
    title: string;
    description: string;
    duration?: string;
    lessons?: Array<{ title: string; duration?: string }>;
  }>>([]);

  const handleSeoDataChange = useCallback((data: any) => {
    setSeoData(data);
  }, []);

  useEffect(() => {
    if (isOpen) {
      logger.debug('[EventCreateModal] Mount', { isOpen });
      const loadData = async () => {
        try {
          setDataLoading(true);
          await Promise.all([fetchVendors(), fetchCategories(), fetchTeachers()]);
        } catch (err) {
          logger.error('[EventCreateModal] Failed to load modal data', err);
          setError('Failed to load form data. Please refresh and try again.');
        } finally {
          setDataLoading(false);
        }
      };
      loadData();
    }
    return () => logger.debug('[EventCreateModal] Unmount');
  }, [isOpen]);

  const fetchVendors = async () => {
    try {
      logger.debug('[EventCreateModal] Fetching vendors...');
      const response = await adminAPI.getAllUsers({ role: 'vendor', status: 'active' });
      const vendorsList = response.data?.users || [];
      logger.debug('[EventCreateModal] Vendors loaded', { count: vendorsList.length });
      setVendors(vendorsList.map((v: any) => ({
        id: v.id || v._id,
        fullName: `${v.firstName} ${v.lastName}`,
        email: v.email
      })));
    } catch (err: any) {
      logger.error('[EventCreateModal] Error fetching vendors', err);
      throw err;
    }
  };

  const fetchTeachers = async () => {
    try {
      const response = await adminAPI.getAllUsers({ role: 'teacher', status: 'active' });
      const list = response.data?.users || [];
      setTeachers(list.map((t: any) => ({
        id: t.id || t._id,
        fullName: `${t.firstName} ${t.lastName}`,
        email: t.email,
      })));
    } catch (err: any) {
      logger.error('[EventCreateModal] Error fetching teachers', err);
    }
  };

  const fetchCategories = async () => {
    try {
      logger.debug('[EventCreateModal] Fetching categories...');
      const response = await categoriesAPI.getAllCategories({ tree: false, includeInactive: false });
      const categoriesList = Array.isArray(response) ? response : [];
      logger.debug('[EventCreateModal] Categories loaded', { count: categoriesList.length });
      setCategories(categoriesList);
    } catch (err: any) {
      logger.error('[EventCreateModal] Error fetching categories', err);
      throw err;
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setShortDescription('');
    setCategory('');
    setType('Event');
    setVenueType('Indoor');
    setAgeRange([0, 100]);
    setCity('');
    setAddress('');
    setLat(0);
    setLng(0);
    setPrice(0);
    setCurrency('AED');
    setVendorId('');
    setTeacherId('');
    setTags('');
    setImages('');
    setSelectedImageAssets([]);
    setSeoData({ title: '', description: '', keywords: [], canonicalUrl: '' });
    setDateSchedule([{ startDate: '', endDate: '', availableSeats: 0, totalSeats: 0, price: 0 }]);
    setIsApproved(true);
    setIsFeatured(false);
    setIsFreeEvent(false);
    setMeetingLink('');
    setMeetingPassword('');
    setHasMeetingPassword(false);
    setFaqs([]);
    setSyllabus([]);
    setError(null);
  };

  const handleAddSchedule = () => {
    setDateSchedule([...dateSchedule, { startDate: '', endDate: '', availableSeats: 0, totalSeats: 0, price: 0 }]);
  };

  const handleRemoveSchedule = (index: number) => {
    setDateSchedule(dateSchedule.filter((_, i) => i !== index));
  };

  const handleScheduleChange = (index: number, field: string, value: any) => {
    const newSchedule = [...dateSchedule];
    newSchedule[index] = {
      ...newSchedule[index],
      [field]: field === 'availableSeats' || field === 'totalSeats' || field === 'price'
        ? parseFloat(value) || 0
        : value
    };
    setDateSchedule(newSchedule);
  };

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Validation
      if (!title.trim()) {
        setError('Title is required');
        return;
      }
      if (!description.trim()) {
        setError('Description is required');
        return;
      }
      if (!shortDescription.trim()) {
        setError('Short description is required');
        return;
      }
      if (!category.trim()) {
        setError('Category is required');
        return;
      }
      // City and address are only required for non-online events
      if (venueType !== 'Online' && !city.trim()) {
        setError('City is required for non-online events');
        return;
      }
      if (venueType !== 'Online' && !address.trim()) {
        setError('Address is required for non-online events');
        return;
      }
      if (!vendorId) {
        setError('Please select a vendor');
        return;
      }
      if (dateSchedule.length === 0) {
        setError('At least one date schedule is required');
        return;
      }

      for (let i = 0; i < dateSchedule.length; i++) {
        const s = dateSchedule[i];
        if (s.startDate && s.endDate && new Date(s.startDate) >= new Date(s.endDate)) {
          setError(`Schedule ${i + 1}: end date must be after start date`);
          return;
        }
        if (s.totalSeats > 0 && s.availableSeats > s.totalSeats) {
          setError(`Schedule ${i + 1}: available seats cannot exceed total seats`);
          return;
        }
      }

      // Prepare event data
      const eventData: any = {
        title,
        description,
        shortDescription: shortDescription || undefined,
        category,
        type,
        venueType,
        ageRange,
        location: {
          city,
          address,
          coordinates: { lat, lng }
        },
        price: isFreeEvent ? 0 : price,
        isFreeEvent,
        currency,
        vendorId,
        tags: tags.split(',').map(t => t.trim()).filter(t => t),
        imageAssets: selectedImageAssets.map(a => a._id),  // Send MediaAsset IDs
        dateSchedule,
        isApproved,
        isFeatured,
        ...(teacherId ? { teacherId } : {}),
        ...(venueType === 'Online' && meetingLink ? { meetingLink } : {}),
        ...(venueType === 'Online' && hasMeetingPassword && meetingPassword ? { meetingPassword } : {}),
        ...(faqs.length > 0 ? { faqs } : {}),
        ...(syllabus.length > 0 ? { syllabus } : {}),
        seo: {
          metaTitle: seoData.title,
          metaDescription: seoData.description,
          keywords: seoData.keywords,
          canonicalUrl: seoData.canonicalUrl
        }
      };

      console.log('EventCreateModal Submitting eventData:', eventData);

      // Create event using admin API
      await adminAPI.createEvent(eventData);
      onSave();
      resetForm();
      onClose();
    } catch (err: any) {
      logger.error('Error creating event', err);
      setError(err.response?.data?.message || err.message || 'Failed to create event');
    } finally {
      setIsLoading(false);
    }
  };

  // Log render state
  logger.debug('[EventCreateModal] Render', {
    isOpen,
    vendorsCount: vendors.length,
    categoriesCount: categories.length,
    activeTab,
    dataLoading
  });

  if (!isOpen) return null;

  if (dataLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-2xl font-bold text-gray-900">Create New Event</h2>
          <button
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <FaTimes className="w-6 h-6" />
          </button>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mx-6 mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <FaTimes className="text-red-600 mr-2" />
                <p className="text-red-800">{error}</p>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-red-600 hover:text-red-800"
              >
                <FaTimes className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="border-b border-gray-200 px-6">
          <div className="flex space-x-4">
            {[
              { key: 'basic', label: 'Basic Info' },
              { key: 'location', label: 'Location & Pricing' },
              { key: 'schedule', label: 'Date Schedules' },
              { key: 'seo', label: 'SEO' },
              { key: 'advanced', label: 'Advanced' }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`py-3 px-4 border-b-2 font-medium text-sm transition-colors ${activeTab === tab.key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Basic Info Tab */}
          {activeTab === 'basic' && (
            <div className="space-y-4">
              <div>
                <label htmlFor="event-title" className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
                <input
                  type="text"
                  id="event-title"
                  name="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  maxLength={200}
                />
              </div>

              <div>
                <label htmlFor="event-short-description" className="block text-sm font-medium text-gray-700 mb-2">
                  Short Description <span className="text-red-500">*</span> <span className="text-gray-400 font-normal">(max 500 chars)</span>
                </label>
                <textarea
                  id="event-short-description"
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="Brief summary shown on event cards and above the full descriptionâ€¦"
                  rows={2}
                  maxLength={500}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-sm"
                />
                <p className="mt-1 text-xs text-gray-400 text-right">{shortDescription.length}/500</p>
              </div>

              <div>
                <label htmlFor="event-description" className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
                <ErrorBoundary fallback={
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
                    <p className="font-medium">Editor failed to load</p>
                    <p className="text-sm mt-1">Please refresh the page and try again.</p>
                  </div>
                }>
                  <Suspense fallback={<TipTapEditorFallback />}>
                    <TipTapEditor
                      content={description}
                      onChange={handleDescriptionChange}
                      placeholder="Describe your event in detail... Use the toolbar to format text, add images from media library, embed videos, and create engaging content."
                      editable={true}
                      mediaCategory="event"
                      mediaFolder="events"
                    />
                  </Suspense>
                </ErrorBoundary>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="event-category" className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                  <select
                    id="event-category"
                    name="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Type *</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="Olympiad">Olympiad</option>
                    <option value="Championship">Championship</option>
                    <option value="Competition">Competition</option>
                    <option value="Event">Event</option>
                    <option value="Course">Course</option>
                    <option value="Venue">Venue</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Class">Class</option>
                    <option value="Camp">Camp</option>
                    <option value="Masterclass">Masterclass</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Venue Type *</label>
                  <select
                    value={venueType}
                    onChange={(e) => setVenueType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="Indoor">Indoor</option>
                    <option value="Outdoor">Outdoor</option>
                    <option value="Online">Online</option>
                    <option value="Offline">Offline</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Age Range *</label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      value={ageRange[0]}
                      onChange={(e) => setAgeRange([parseInt(e.target.value) || 0, ageRange[1]])}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      min="0"
                      max="100"
                    />
                    <span>to</span>
                    <input
                      type="number"
                      value={ageRange[1]}
                      onChange={(e) => setAgeRange([ageRange[0], parseInt(e.target.value) || 0])}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      min="0"
                      max="100"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="event-tags" className="block text-sm font-medium text-gray-700 mb-2">Tags (comma-separated)</label>
                <input
                  type="text"
                  id="event-tags"
                  name="tags"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., music, outdoor, family-friendly"
                />
              </div>

              {/* Event Images */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Event Images
                </label>

                {selectedImageAssets.length > 0 && (
                  <div className="grid grid-cols-3 gap-3 mb-3">
                    {selectedImageAssets.map((asset, index) => (
                      <div key={asset._id} className="relative group">
                        <img
                          src={asset.url}
                          alt={asset.originalName}
                          className="h-24 w-full object-cover rounded"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedImageAssets(prev => prev.filter((_, i) => i !== index));
                          }}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs opacity-0 group-hover:opacity-100"
                        >
                          Ã—
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowMediaPicker(true)}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  {selectedImageAssets.length > 0 ? 'Add More' : 'Select Images'}
                </button>
              </div>
            </div>
          )}

          {/* Location & Pricing Tab */}
          {activeTab === 'location' && (
            <div className="space-y-4">
              {/* Online event notice â€” location fields become optional */}
              {venueType === 'Online' && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                  Online events do not require a physical location. City and address are optional below.
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="event-city" className="block text-sm font-medium text-gray-700 mb-2">
                    City {venueType !== 'Online' && <span className="text-red-500">*</span>}
                  </label>
                  <input
                    type="text"
                    id="event-city"
                    name="city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="event-currency" className="block text-sm font-medium text-gray-700 mb-2">Currency *</label>
                  <select
                    id="event-currency"
                    name="currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="AED">AED</option>
                    <option value="EGP">EGP</option>
                    <option value="CAD">CAD</option>
                    <option value="USD">USD</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address {venueType !== 'Online' && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={venueType === 'Online' ? 'Optional for online events' : ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* Lat/lng coords are only relevant for physical venues */}
              {venueType !== 'Online' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Latitude</label>
                    <input
                      type="number"
                      step="any"
                      value={lat}
                      onChange={(e) => setLat(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      min="-90"
                      max="90"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Longitude</label>
                    <input
                      type="number"
                      step="any"
                      value={lng}
                      onChange={(e) => setLng(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      min="-180"
                      max="180"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isFreeEvent"
                  checked={isFreeEvent}
                  onChange={(e) => setIsFreeEvent(e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="isFreeEvent" className="text-sm font-medium text-gray-700">Free Event</label>
              </div>

              {!isFreeEvent && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Base Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    min="0"
                  />
                </div>
              )}

              {venueType === 'Online' && (
                <div className="space-y-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm font-medium text-blue-800">Online Meeting Details</p>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Link <span className="text-gray-400 font-normal">(optional)</span></label>
                    <input
                      type="url"
                      value={meetingLink}
                      onChange={(e) => setMeetingLink(e.target.value)}
                      placeholder="https://zoom.us/j/..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="hasMeetingPassword"
                      checked={hasMeetingPassword}
                      onChange={(e) => setHasMeetingPassword(e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="hasMeetingPassword" className="text-sm text-gray-700">Password protected</label>
                  </div>
                  {hasMeetingPassword && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Password</label>
                      <input
                        type="text"
                        value={meetingPassword}
                        onChange={(e) => setMeetingPassword(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Schedule Tab */}
          {activeTab === 'schedule' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-medium text-gray-700">Date Schedules *</label>
                <button
                  onClick={handleAddSchedule}
                  className="flex items-center px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <FaPlus className="mr-1" />
                  Add Schedule
                </button>
              </div>

              <div className="space-y-3">
                {dateSchedule.map((schedule, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 relative">
                    {dateSchedule.length > 1 && (
                      <button
                        onClick={() => handleRemoveSchedule(index)}
                        className="absolute top-2 right-2 text-red-600 hover:text-red-800"
                      >
                        <FaTrash className="w-4 h-4" />
                      </button>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Start Date</label>
                        <input
                          type="datetime-local"
                          value={schedule.startDate}
                          onChange={(e) => handleScheduleChange(index, 'startDate', e.target.value)}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">End Date</label>
                        <input
                          type="datetime-local"
                          value={schedule.endDate}
                          onChange={(e) => handleScheduleChange(index, 'endDate', e.target.value)}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Available Seats</label>
                        <input
                          type="number"
                          value={schedule.availableSeats}
                          onChange={(e) => handleScheduleChange(index, 'availableSeats', e.target.value)}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                          min="0"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Total Seats</label>
                        <input
                          type="number"
                          value={schedule.totalSeats}
                          onChange={(e) => handleScheduleChange(index, 'totalSeats', e.target.value)}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                          min="0"
                        />
                      </div>

                      <div className="col-span-2">
                        <label className="block text-xs font-medium text-gray-600 mb-1">Price for this schedule</label>
                        <input
                          type="number"
                          step="0.01"
                          value={schedule.price}
                          onChange={(e) => handleScheduleChange(index, 'price', e.target.value)}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                          min="0"
                        />
                      </div>
                    </div>

                    {/* â”€â”€ Time Slots â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
                        Optional. Add when the event has multiple sessions per day.
                        Each slot can carry its own seat count and price override.
                    â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-gray-600">Time Slots (optional)</span>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = [...dateSchedule];
                            const slots = [...(updated[index].timeSlots || [])];
                            slots.push({ startTime: '', endTime: '', availableSeats: 0, price: 0 });
                            updated[index] = { ...updated[index], timeSlots: slots };
                            setDateSchedule(updated);
                          }}
                          className="text-xs text-blue-600 hover:underline flex items-center"
                        >
                          <FaPlus className="mr-1" size={9} /> Add Slot
                        </button>
                      </div>
                      {(schedule.timeSlots || []).map((slot, slotIdx) => (
                        <div key={slotIdx} className="grid grid-cols-5 gap-2 mb-2 items-end">
                          <div className="col-span-1">
                            <label className="block text-xs text-gray-500 mb-0.5">Start</label>
                            <input
                              type="time"
                              value={slot.startTime}
                              onChange={e => {
                                const updated = [...dateSchedule];
                                const slots = [...(updated[index].timeSlots || [])];
                                slots[slotIdx] = { ...slots[slotIdx], startTime: e.target.value };
                                updated[index] = { ...updated[index], timeSlots: slots };
                                setDateSchedule(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-xs"
                            />
                          </div>
                          <div className="col-span-1">
                            <label className="block text-xs text-gray-500 mb-0.5">End</label>
                            <input
                              type="time"
                              value={slot.endTime}
                              onChange={e => {
                                const updated = [...dateSchedule];
                                const slots = [...(updated[index].timeSlots || [])];
                                slots[slotIdx] = { ...slots[slotIdx], endTime: e.target.value };
                                updated[index] = { ...updated[index], timeSlots: slots };
                                setDateSchedule(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-xs"
                            />
                          </div>
                          <div className="col-span-1">
                            <label className="block text-xs text-gray-500 mb-0.5">Seats</label>
                            <input
                              type="number"
                              min="0"
                              value={slot.availableSeats}
                              onChange={e => {
                                const updated = [...dateSchedule];
                                const slots = [...(updated[index].timeSlots || [])];
                                slots[slotIdx] = { ...slots[slotIdx], availableSeats: parseInt(e.target.value) || 0 };
                                updated[index] = { ...updated[index], timeSlots: slots };
                                setDateSchedule(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-xs"
                            />
                          </div>
                          <div className="col-span-1">
                            <label className="block text-xs text-gray-500 mb-0.5">Price</label>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={slot.price ?? ''}
                              placeholder="Schedule"
                              onChange={e => {
                                const updated = [...dateSchedule];
                                const slots = [...(updated[index].timeSlots || [])];
                                slots[slotIdx] = { ...slots[slotIdx], price: parseFloat(e.target.value) || 0 };
                                updated[index] = { ...updated[index], timeSlots: slots };
                                setDateSchedule(updated);
                              }}
                              className="w-full px-2 py-1 border rounded text-xs"
                            />
                          </div>
                          <div className="col-span-1">
                            <button
                              type="button"
                              onClick={() => {
                                const updated = [...dateSchedule];
                                const slots = [...(updated[index].timeSlots || [])];
                                slots.splice(slotIdx, 1);
                                updated[index] = { ...updated[index], timeSlots: slots };
                                setDateSchedule(updated);
                              }}
                              className="w-full flex justify-center items-center text-red-500 py-1"
                              title="Remove slot"
                            >
                              <FaTrash size={11} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SEO Tab */}
          {activeTab === 'seo' && (
            <div className="space-y-6">
              <SEOEditor
                initialData={{
                  title: seoData.title,
                  description: seoData.description,
                  keywords: seoData.keywords,
                  canonicalUrl: seoData.canonicalUrl
                }}
                contentData={{
                  title: title,
                  description: description,
                  category: categories.find(c => c.slug === category)?.name || category,
                  tags: tags.split(',').map(t => t.trim()).filter(Boolean),
                  type: 'event'
                }}
                onChange={handleSeoDataChange}
                baseUrl={config.appUrl}
                path={`/events/${title.toLowerCase().replace(/\s+/g, '-')}`}
                ogImage={selectedImageAssets[0]?.url || ''}
              />
            </div>
          )}

          {/* Advanced Tab */}
          {activeTab === 'advanced' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Vendor Assignment *</label>
                <select
                  value={vendorId}
                  onChange={(e) => setVendorId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select Vendor</option>
                  {vendors.map(vendor => (
                    <option key={vendor.id} value={vendor.id}>
                      {vendor.fullName} ({vendor.email})
                    </option>
                  ))}
                </select>
              </div>

              {EDUCATIONAL_TYPES.includes(type) && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Assign Teacher</label>
                    <select
                      value={teacherId}
                      onChange={(e) => setTeacherId(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Teacher</option>
                      {teachers.map(t => (
                        <option key={t.id} value={t.id}>{t.fullName} ({t.email})</option>
                      ))}
                    </select>
                  </div>

                  {/* Syllabus â€” modules with nested lessons */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Syllabus</label>
                    <div className="space-y-3">
                      {syllabus.map((module, moduleIdx) => (
                        <div key={moduleIdx} className="border border-gray-200 rounded-lg overflow-hidden">
                          {/* Module header */}
                          <div className="flex gap-2 p-3 bg-gray-50 items-start">
                            <div className="flex-1 space-y-2">
                              <div className="grid grid-cols-2 gap-2">
                                <input
                                  value={module.title}
                                  onChange={e => {
                                    const ns = [...syllabus];
                                    ns[moduleIdx] = { ...ns[moduleIdx], title: e.target.value };
                                    setSyllabus(ns);
                                  }}
                                  placeholder="Module Title *"
                                  className="w-full px-2 py-1 border rounded text-sm font-medium"
                                />
                                <input
                                  value={module.duration || ''}
                                  onChange={e => {
                                    const ns = [...syllabus];
                                    ns[moduleIdx] = { ...ns[moduleIdx], duration: e.target.value };
                                    setSyllabus(ns);
                                  }}
                                  placeholder="Duration (e.g. 2 hours)"
                                  className="w-full px-2 py-1 border rounded text-sm"
                                />
                              </div>
                              <textarea
                                value={module.description}
                                onChange={e => {
                                  const ns = [...syllabus];
                                  ns[moduleIdx] = { ...ns[moduleIdx], description: e.target.value };
                                  setSyllabus(ns);
                                }}
                                placeholder="Module description"
                                rows={2}
                                className="w-full px-2 py-1 border rounded text-sm"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const ns = [...syllabus];
                                ns.splice(moduleIdx, 1);
                                setSyllabus(ns);
                              }}
                              className="text-red-500 p-1 mt-1 flex-shrink-0"
                              title="Remove module"
                            >
                              <FaTrash size={12} />
                            </button>
                          </div>

                          {/* Lessons within this module */}
                          <div className="px-3 pb-3 pt-1 bg-white space-y-2">
                            {(module.lessons || []).map((lesson, lessonIdx) => (
                              <div key={lessonIdx} className="flex gap-2 items-center pl-4 border-l-2 border-blue-200">
                                <input
                                  value={lesson.title}
                                  onChange={e => {
                                    const ns = [...syllabus];
                                    const lessons = [...(ns[moduleIdx].lessons || [])];
                                    lessons[lessonIdx] = { ...lessons[lessonIdx], title: e.target.value };
                                    ns[moduleIdx] = { ...ns[moduleIdx], lessons };
                                    setSyllabus(ns);
                                  }}
                                  placeholder="Lesson title"
                                  className="flex-1 px-2 py-1 border rounded text-xs"
                                />
                                <input
                                  value={lesson.duration || ''}
                                  onChange={e => {
                                    const ns = [...syllabus];
                                    const lessons = [...(ns[moduleIdx].lessons || [])];
                                    lessons[lessonIdx] = { ...lessons[lessonIdx], duration: e.target.value };
                                    ns[moduleIdx] = { ...ns[moduleIdx], lessons };
                                    setSyllabus(ns);
                                  }}
                                  placeholder="Duration"
                                  className="w-24 px-2 py-1 border rounded text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const ns = [...syllabus];
                                    const lessons = [...(ns[moduleIdx].lessons || [])];
                                    lessons.splice(lessonIdx, 1);
                                    ns[moduleIdx] = { ...ns[moduleIdx], lessons };
                                    setSyllabus(ns);
                                  }}
                                  className="text-red-400 flex-shrink-0"
                                  title="Remove lesson"
                                >
                                  <FaTrash size={10} />
                                </button>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => {
                                const ns = [...syllabus];
                                const lessons = [...(ns[moduleIdx].lessons || [])];
                                lessons.push({ title: '', duration: '' });
                                ns[moduleIdx] = { ...ns[moduleIdx], lessons };
                                setSyllabus(ns);
                              }}
                              className="text-xs text-blue-500 hover:underline flex items-center pl-4 mt-1"
                            >
                              <FaPlus className="mr-1" size={9} /> Add Lesson
                            </button>
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => setSyllabus([...syllabus, { title: '', description: '', duration: '', lessons: [] }])}
                        className="text-sm text-blue-600 hover:underline flex items-center"
                      >
                        <FaPlus className="mr-1" /> Add Module
                      </button>
                    </div>
                  </div>
                </>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isApproved"
                    checked={isApproved}
                    onChange={(e) => setIsApproved(e.target.checked)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="isApproved" className="ml-2 block text-sm text-gray-900">
                    Approved (auto-approve this event)
                  </label>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isFeatured"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="isFeatured" className="ml-2 block text-sm text-gray-900">
                    Featured
                  </label>
                </div>
              </div>

              {/* FAQs */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">FAQs</label>
                  <button
                    type="button"
                    onClick={() => setFaqs([...faqs, { question: '', answer: '' }])}
                    className="flex items-center px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    <FaPlus className="mr-1" /> Add FAQ
                  </button>
                </div>
                {faqs.map((faq, idx) => (
                  <div key={idx} className="mb-3 p-3 border border-gray-200 rounded-lg bg-gray-50">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-medium text-gray-500">FAQ {idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => setFaqs(faqs.filter((_, i) => i !== idx))}
                        className="text-red-500 hover:text-red-700"
                      >
                        <FaTrash size={12} />
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Question"
                      value={faq.question}
                      onChange={(e) => {
                        const updated = [...faqs];
                        updated[idx] = { ...updated[idx], question: e.target.value };
                        setFaqs(updated);
                      }}
                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded mb-2 focus:ring-1 focus:ring-blue-500"
                    />
                    <textarea
                      placeholder="Answer"
                      value={faq.answer}
                      rows={2}
                      onChange={(e) => {
                        const updated = [...faqs];
                        updated[idx] = { ...updated[idx], answer: e.target.value };
                        setFaqs(updated);
                      }}
                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
          <button
            onClick={() => {
              resetForm();
              onClose();
            }}
            disabled={isLoading}
            className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            <FaSave className="mr-2" />
            {isLoading ? 'Creating...' : 'Create Event'}
          </button>
        </div>
      </div>

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={showMediaPicker}
        onClose={() => setShowMediaPicker(false)}
        onSelect={(assets) => {
          setSelectedImageAssets(assets);
          setShowMediaPicker(false);
        }}
        category="event"
        folder="events"
        multiple={true}
        title="Select Event Images"
      />
    </div>
  );
};

export default EventCreateModal;
