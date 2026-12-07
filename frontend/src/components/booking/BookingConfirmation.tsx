import React, { useState } from 'react';
import logger from '../../utils/logger';
import { useSelector } from 'react-redux';
import { format } from 'date-fns';
import { formatHHmm, getTimezoneAbbr } from '../../utils/timezoneUtils';
import {
  CheckCircle,
  Download,
  Mail,
  Smartphone,
  Calendar,
  MapPin,
  Users,
  Share2,
  Clock,
  Star,
  QrCode,
  Video
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

import {
  selectBookingFlow,
  selectBookingParticipants,
  selectCurrentBooking,
  selectCheckout,
} from '../../store/slices/bookingsSlice';
import { Event } from '../../types/event';

import Button from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import Badge from '../ui/Badge';
import QRCodeModal from './QRCodeModal';
import ticketAPI, { type Ticket } from '../../services/api/ticketAPI';
import { downloadMultipleTickets, TicketDownloadData } from '../../utils/ticketDownload';

interface BookingConfirmationProps {
  event: Event;
  onComplete: () => void;
}

const BookingConfirmation: React.FC<BookingConfirmationProps> = ({
  event,
  onComplete
}) => {
  const getTicketVerifyUrl = (ticketNumber: string) => {
    const baseUrl = window.location.hostname === 'localhost'
      ? window.location.origin
      : 'https://kidrove.com';

    return `${baseUrl}/verify-ticket/${ticketNumber}`;
  };

  const bookingFlow = useSelector(selectBookingFlow);
  const participants = useSelector(selectBookingParticipants);
  const currentBooking = useSelector(selectCurrentBooking);
  const checkout = useSelector(selectCheckout);

  // Use actual booking data from Redux store, fallback to mock for development
  const bookingData = currentBooking ? {
    bookingId: currentBooking.bookingNumber || currentBooking.id,
    transactionId: currentBooking.payment?.transactionId || `TXN-${currentBooking.id}`,
    qrCode: currentBooking.qrCodeData?.bookingQR || currentBooking.qrCode,
    orderQR: currentBooking.qrCodeData?.orderQR,
    ticketUrl: `/api/bookings/${currentBooking.id}/tickets.pdf`,
    confirmationSent: true,
    status: currentBooking.status,
  } : {
    bookingId: `BKG-${Date.now()}`,
    transactionId: checkout?.paymentIntent || checkout?.orderId || `TXN-${Date.now()}`,
    qrCode: null,
    orderQR: null,
    ticketUrl: `/api/bookings/temp/tickets.pdf`,
    confirmationSent: true,
    status: 'confirmed' as const,
  };

  // QR Code modal state
  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedQRTicket, setSelectedQRTicket] = useState<Ticket | null>(null);
  const [isQRLoading, setIsQRLoading] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Use order data from backend if available.
  // Prefer currentBooking.unitPrice (server-authoritative), then lockedUnitPrice
  // stored at schedule-selection time, then fall back to event base price.
  const unitPrice = (currentBooking?.unitPrice && currentBooking.unitPrice > 0 ? currentBooking.unitPrice : null)
    ?? (bookingFlow as any).lockedUnitPrice
    ?? event.price
    ?? 0;
  const subtotal = unitPrice * participants.length;
  const discount = (currentBooking?.discountAmount && currentBooking.discountAmount > 0 ? currentBooking.discountAmount : null)
    ?? ((currentBooking as any)?.couponDiscount > 0 ? (currentBooking as any).couponDiscount : null)
    ?? ((bookingFlow as any).couponDiscountAmount > 0 ? (bookingFlow as any).couponDiscountAmount : 0);
  // legacy — only non-zero on bookings that predate service-fee removal
  const serviceFee = currentBooking?.serviceFee ?? 0;
  const serverHasDiscount = (currentBooking?.discountAmount ?? 0) > 0 || ((currentBooking as any)?.couponDiscount ?? 0) > 0;
  const vat = serverHasDiscount
    ? (currentBooking?.vatAmount ?? 0)
    : discount > 0
      ? Number((((Math.max(0, subtotal - discount)) * 5) / 100).toFixed(2))
      : (currentBooking?.vatAmount ?? 0);
  const total = serverHasDiscount
    ? (currentBooking?.totalAmount ?? (subtotal - discount + serviceFee + vat))
    : discount > 0
      ? Number((Math.max(0, subtotal - discount) + serviceFee + vat).toFixed(2))
      : (currentBooking?.totalAmount ?? (subtotal - discount + serviceFee + vat));

  // Handle sharing
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `I'm attending ${event.title}!`,
          text: `Join me at ${event.title} - an amazing ${event.category.toLowerCase()} event.`,
          url: window.location.origin + `/events/${event.slug || event._id}`,
        });
        toast.success('Event shared successfully!');
      } catch (err) {
        // User cancelled sharing
      }
    } else {
      // Fallback to clipboard
      const shareText = `I'm attending ${event.title}! Check it out: ${window.location.origin}/events/${event.slug || event._id}`;
      navigator.clipboard.writeText(shareText);
      toast.success('Event link copied to clipboard!');
    }
  };

  const handleDownloadTickets = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    const orderId = checkout?.orderId || currentBooking?.id;
    if (!orderId) {
      toast.error('Booking ID not found. Visit My Bookings to download tickets.');
      setIsDownloading(false);
      return;
    }
    try {
      toast.loading('Preparing tickets…', { id: 'ticket-dl' });
      const res = await ticketAPI.getTicketsByOrder(orderId);
      const apiTickets = res.tickets ?? [];
      if (apiTickets.length === 0) {
        toast.error('No tickets found for this booking.', { id: 'ticket-dl' });
        return;
      }
      const downloads: TicketDownloadData[] = apiTickets.map((t: any) => {
        const evRef = t.eventId as any;
        const schedule = evRef?.dateSchedule?.[0];
        const dateStr = schedule?.startDate || schedule?.date;
        return {
          ticketNumber: t.ticketNumber,
          attendeeName: t.attendeeName,
          attendeeEmail: t.attendeeEmail,
          qrCodeImage: t.qrCodeImage || undefined,
          price: t.price ?? 0,
          currency: t.currency ?? 'AED',
          status: t.status,
          eventTitle: evRef?.title ?? event.title,
          eventDate: dateStr ? new Date(dateStr).toLocaleDateString('en-US', {
            weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
          }) : undefined,
          eventLocation: evRef?.location
            ? `${evRef.location.address ?? ''}, ${evRef.location.city ?? ''}`.replace(/^,\s*|,\s*$/, '')
            : undefined,
        };
      });
      toast.success(`Downloading ${downloads.length} ticket(s)…`, { id: 'ticket-dl' });
      downloadMultipleTickets(downloads);
    } catch {
      toast.error('Failed to download tickets. Try again from My Bookings.', { id: 'ticket-dl' });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleViewQRDetails = async () => {
    if (isQRLoading) return;

    const orderId = checkout?.orderId || currentBooking?.id;
    if (!orderId) {
      toast.error('Booking ID not found. Visit My Bookings to view QR details.');
      return;
    }

    setIsQRLoading(true);
    try {
      const res = await ticketAPI.getTicketsByOrder(orderId);
      const tickets = res.tickets ?? [];

      if (tickets.length === 0) {
        toast.error('No tickets found for this booking.');
        return;
      }

      const ticketForQR = tickets.find((ticket) => ticket.qrCode) || tickets[0];
      setSelectedQRTicket(ticketForQR);
      setShowQRModal(true);
    } catch {
      toast.error('Failed to load QR details. Try again from My Bookings.');
    } finally {
      setIsQRLoading(false);
    }
  };

  // handleResendEmail: hidden pending real endpoint — do not show fake success toast

  return (
    <div className="space-y-6">
      {/* Success Header */}
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          {currentBooking?.programStatus === 'intro_booked' ? 'Free Intro Booked!' :
           currentBooking?.programStatus === 'program_purchased' ? 'Full Program Booked!' : 'Booking Confirmed!'}
        </h2>
        <p className="text-gray-600 text-lg">
          Your tickets for {event.title} have been secured
        </p>
        <div className="mt-4">
          <Badge variant="success" className="px-4 py-2 text-sm">
            Booking ID: {bookingData.bookingId}
          </Badge>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Button
            variant="primary"
            onClick={handleDownloadTickets}
            disabled={isDownloading}
            leftIcon={<Download className="w-4 h-4" />}
            fullWidth
            className="py-3 rounded-xl"
          >
            {isDownloading ? 'Preparing…' : 'Download Tickets'}
          </Button>

          <Button
            variant="outline"
            onClick={handleViewQRDetails}
            leftIcon={<QrCode className="w-4 h-4" />}
            fullWidth
            className="py-3 rounded-xl"
            disabled={bookingData.status !== 'confirmed' || isQRLoading}
          >
            {bookingData.status === 'confirmed'
              ? (isQRLoading ? 'Loading QR…' : 'View QR Details')
              : 'QR Code (Pending Confirmation)'}
          </Button>
        </div>

        {/* The joining link is private to people who booked, so it is not part of the public event
            data. It is in the confirmation email and on the booking in My Bookings. */}
        {event.venueType === 'Online' && (
          <div className="flex items-center justify-center gap-2.5 px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-sm">
            <Video className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Online event: our team will contact you shortly with your joining details and session link.
            </span>
          </div>
        )}
      </div>


      {/* QR Code Modal */}
      {showQRModal && selectedQRTicket && (
        <QRCodeModal
          isOpen={showQRModal}
          onClose={() => {
            setShowQRModal(false);
            setSelectedQRTicket(null);
          }}
          qrValue={getTicketVerifyUrl(selectedQRTicket.ticketNumber)}
          qrData={{
            ticketNumber: selectedQRTicket.ticketNumber,
            eventId: selectedQRTicket.eventId._id,
            userId: currentBooking?.userId,
            orderId: selectedQRTicket.orderId,
            seatsAllocated: 1,
            type: 'ticket',
            eventStartDate: selectedQRTicket.eventId.dateSchedule?.[0]?.startDate ? new Date(selectedQRTicket.eventId.dateSchedule[0].startDate) : undefined,
            eventEndDate: selectedQRTicket.eventId.dateSchedule?.[0]?.endDate ? new Date(selectedQRTicket.eventId.dateSchedule[0].endDate) : undefined,
            gracePeriodHours: 2
          }}
          size={300}
          title="Ticket QR Code"
        />
      )}

      {/* Booking Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Booking Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Event Details */}
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                {!imgFailed && event.images?.[0] ? (
                  <img
                    src={event.images[0]}
                    alt=""
                    className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                    onError={() => setImgFailed(true)}
                  />
                ) : (
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-8 h-8 text-gray-400" />
                  </div>
                )}
                <div>
                  <h3 className="font-semibold text-lg">{event.title}</h3>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge variant="default">{event.category}</Badge>
                    <Badge variant="outline">{event.type}</Badge>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-2 text-gray-500" />
                  <span>
                    {(() => {
                      try {
                        // 1. Prefer the Redux snapshot (most reliable — set at selection time)
                        const snap = (bookingFlow as any).selectedScheduleSnapshot;
                        const selectedDateStr = (bookingFlow as any).selectedDate as string | undefined;

                        // Date label: use stored selectedDate (YYYY-MM-DD) if available, else fall back
                        let dateLabel = 'Date: TBD';
                        if (selectedDateStr) {
                          const [y, m, d] = selectedDateStr.split('-').map(Number);
                          const dateObj = new Date(y, m - 1, d);
                          if (!isNaN(dateObj.getTime())) dateLabel = format(dateObj, 'PPP');
                        } else {
                          // Fall back: find schedule in event data, extract date-only to avoid TZ offset
                          const schedule = (event.dateSchedule || []).find(
                            s => (s as any)._id === bookingFlow.scheduleId
                          );
                          const rawDate = schedule
                            ? ((schedule as any).startDate || (schedule as any).date || (schedule as any).startDateTime)
                            : null;
                          if (rawDate) {
                            const datePart = typeof rawDate === 'string' ? rawDate.split('T')[0] : '';
                            const [y, m, d] = datePart.split('-').map(Number);
                            if (y && m && d) {
                              const dateObj = new Date(y, m - 1, d);
                              if (!isNaN(dateObj.getTime())) dateLabel = format(dateObj, 'PPP');
                            }
                          }
                        }

                        // Time label: prefer snapshot, then live schedule
                        const st = snap?.startTime;
                        const et = snap?.endTime;
                        const tzAbbr = event.timezone ? ` ${getTimezoneAbbr(event.timezone)}` : '';
                        const timeLabel = st && et ? ` · ${formatHHmm(st)} – ${formatHHmm(et)}${tzAbbr}` : '';

                        return `${dateLabel}${timeLabel}`;
                      } catch (error) {
                        logger.warn('Error formatting date:', error);
                        return 'Date: TBD';
                      }
                    })()}
                  </span>
                </div>
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 mr-2 text-gray-500" />
                  <span>
                    {event.location ? (() => {
                      const { city, address } = event.location;
                      if (city && address) return `${address}, ${city}`;
                      if (address) return address;
                      if (city) return city;
                      return 'Location TBD';
                    })() : 'Location TBD'}
                  </span>
                </div>
                <div className="flex items-center">
                  <Users className="w-4 h-4 mr-2 text-gray-500" />
                  <span>{participants.length} participant{participants.length !== 1 ? 's' : ''}</span>
                </div>
              </div>
            </div>

            {/* Payment Summary */}
            <div className="space-y-3 bg-slate-50/70 p-4 rounded-xl border border-slate-100">
              <h4 className="font-semibold text-slate-900">Payment Details</h4>
              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between items-center gap-4">
                  <span className="text-slate-600">Subtotal ({participants.length} × {event.currency} {unitPrice.toFixed(2)})</span>
                  <span className="font-medium text-slate-900 shrink-0 whitespace-nowrap">{event.currency} {subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between items-center gap-4 text-emerald-600">
                    <span>Coupon Discount{currentBooking?.couponCode ? ` (${currentBooking.couponCode})` : bookingFlow.couponCode ? ` (${bookingFlow.couponCode})` : ''}</span>
                    <span className="font-medium shrink-0 whitespace-nowrap">-{event.currency} {discount.toFixed(2)}</span>
                  </div>
                )}
                {serviceFee > 0 && (
                  <div className="flex justify-between items-center gap-4">
                    <span className="text-slate-600">Service Fee</span>
                    <span className="font-medium text-slate-900 shrink-0 whitespace-nowrap">{event.currency} {serviceFee.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center gap-4">
                  <span className="text-slate-600">VAT</span>
                  <span className="font-medium text-slate-900 shrink-0 whitespace-nowrap">{event.currency} {vat.toFixed(2)}</span>
                </div>
                <div className="border-t border-slate-200 pt-2.5">
                  <div className="flex justify-between items-center gap-4 font-bold text-slate-900">
                    <span>Total Paid</span>
                    <span className="shrink-0 whitespace-nowrap">{event.currency} {total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              <div className="text-xs text-slate-400 pt-1 break-all">
                Transaction ID: {bookingData.transactionId}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Participants */}
      <Card>
        <CardHeader>
          <CardTitle>Registered Participants</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {participants.map((participant, index) => (
              <div key={participant.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-semibold">
                    {participant.name ? participant.name.charAt(0).toUpperCase() : index + 1}
                  </div>
                  <div>
                    <div className="font-medium">{participant.name || `Participant ${index + 1}`}</div>
                    <div className="text-sm text-gray-600">{participant.email}</div>
                  </div>
                </div>
                {index === 0 && (
                  <Badge variant="outline">Primary</Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Important Information */}
      <Card>
        <CardHeader>
          <CardTitle>Important Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <Mail className="w-5 h-5 text-blue-500 mt-0.5" />
              <div>
                <h4 className="font-medium text-gray-900">Confirmation Email</h4>
                <p className="text-sm text-gray-600">
                  Confirmation emails have been sent to all participants with detailed event information and tickets.
                </p>
                {/* Resend hidden until real endpoint is wired */}
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Clock className="w-5 h-5 text-orange-500 mt-0.5" />
              <div>
                <h4 className="font-medium text-gray-900">Check-in Instructions</h4>
                <p className="text-sm text-gray-600">
                  Please arrive 15 minutes early for check-in. Bring a valid ID and show your QR code or ticket.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Smartphone className="w-5 h-5 text-green-500 mt-0.5" />
              <div>
                <h4 className="font-medium text-gray-900">Mobile Tickets</h4>
                <p className="text-sm text-gray-600">
                  Your tickets are also available in our mobile app. Download it for easy access on the day of the event.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Next Steps */}
      <Card>
        <CardHeader>
          <CardTitle>What's Next?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold">1</div>
              <span className="text-sm">Save your tickets to your phone or print them out</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold">2</div>
              <span className="text-sm">Add the event to your calendar</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold">3</div>
              <span className="text-sm">Arrive 15 minutes early on the event day</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-xs font-bold">4</div>
              <span className="text-sm">Show your QR code at check-in and enjoy the event!</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Feedback Request */}
      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="pt-6">
          <div className="flex items-center space-x-3">
            <Star className="w-6 h-6 text-amber-500" />
            <div className="flex-1">
              <h4 className="font-medium text-amber-900">Help us improve!</h4>
              <p className="text-sm text-amber-800">
                After the event, we'd love to hear about your experience. Your feedback helps us make future events even better.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Button */}
      <div className="text-center">
        <Button
          variant="primary"
          onClick={onComplete}
          size="lg"
          className="min-w-48"
        >
          View My Bookings
        </Button>
        <p className="text-sm text-gray-500 mt-2">
          You can manage your bookings and download tickets anytime from your profile
        </p>
      </div>
    </div>
  );
};

export default BookingConfirmation;