import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { certificateAPI, type CertVerifyResult } from '../services/api/reviewLinkAPI';
import { Share2, Check, Copy, Loader2, Download } from 'lucide-react';
import toast from 'react-hot-toast';

const getMedalBadge = (award?: string) => {
  const norm = (award || '').toLowerCase().replace(/[-_]/g, ' ');
  if (norm.includes('gold')) {
    return {
      icon: '🥇',
      title: 'Gold Medal Winner',
      className: 'bg-amber-100 text-amber-900 border-amber-300',
    };
  }
  if (norm.includes('silver')) {
    return {
      icon: '🥈',
      title: 'Silver Medal Winner',
      className: 'bg-slate-100 text-slate-800 border-slate-300',
    };
  }
  if (norm.includes('bronze')) {
    return {
      icon: '🥉',
      title: 'Bronze Medal Winner',
      className: 'bg-orange-100 text-orange-900 border-orange-300',
    };
  }
  return {
    icon: '🎖️',
    title: norm ? norm.charAt(0).toUpperCase() + norm.slice(1) : 'Certificate of Participation',
    className: 'bg-blue-50 text-blue-800 border-blue-200',
  };
};

const CertificateVerifyPage: React.FC = () => {
  const { serialNumber } = useParams<{ serialNumber: string }>();
  const [result, setResult] = useState<CertVerifyResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!serialNumber) return;
    certificateAPI
      .verify(serialNumber)
      .then((res) => setResult(res.data.data))
      .catch(() => setResult({ valid: false }))
      .finally(() => setLoading(false));
  }, [serialNumber]);

  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);

  const medal = getMedalBadge(result?.award || result?.certificateTypeSlug);

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  
  // Clean competition title (removes messy sub-quotes like ("IF AI COULD DRAW MY UAE..."))
  const rawComp = result?.competitionTitle || result?.eventTitle || 'Kidrove AI Art Competition 2026';
  const cleanComp = rawComp.replace(/\s*\([^)]*\)/g, '').trim();

  const studentName = result?.recipientName || 'Our Student';
  const schoolName = result?.schoolName ? result.schoolName.trim() : '';
  const locationText = result?.location ? result.location.trim() : '';

  // Tailored rich content depending on whether they won a medal or participation
  const isGold = medal.title.toLowerCase().includes('gold');
  const isSilver = medal.title.toLowerCase().includes('silver');
  const isBronze = medal.title.toLowerCase().includes('bronze');

  let awardHeadline = `🌟 *Hearty Congratulations to ${studentName}!*`;
  let awardDetail = `We are super thrilled to announce that *${studentName}* ${schoolName ? `from *${schoolName}*` : ''} ${locationText ? `(${locationText})` : ''} has been awarded the official *Certificate of Participation* in the prestigious *${cleanComp}*! 🎨🖌️\n\nA wonderful display of creative talent and imagination!`;

  if (isGold) {
    awardHeadline = `🥇 *Tremendous Achievement! Gold Medal Winner!*`;
    awardDetail = `Huge congratulations to *${studentName}* ${schoolName ? `from *${schoolName}*` : ''} ${locationText ? `(${locationText})` : ''} for securing the prestigious 🥇 *GOLD MEDAL* in the *${cleanComp}*! 🏆✨\n\nOutstanding artistic vision, innovative creativity, and brilliant AI artwork!`;
  } else if (isSilver) {
    awardHeadline = `🥈 *Outstanding Achievement! Silver Medal Winner!*`;
    awardDetail = `Proud to celebrate *${studentName}* ${schoolName ? `from *${schoolName}*` : ''} ${locationText ? `(${locationText})` : ''} for winning the prestigious 🥈 *SILVER MEDAL* in the *${cleanComp}*! 🎨✨\n\nExemplary imagination, creative brilliance, and exceptional artistic execution!`;
  } else if (isBronze) {
    awardHeadline = `🥉 *Remarkable Achievement! Bronze Medal Winner!*`;
    awardDetail = `Warmest congratulations to *${studentName}* ${schoolName ? `from *${schoolName}*` : ''} ${locationText ? `(${locationText})` : ''} for achieving the prestigious 🥉 *BRONZE MEDAL* in the *${cleanComp}*! 🎨🌟\n\nInspiring talent, incredible dedication, and artistic excellence!`;
  }

  // Full enriched message for sharing
  const shareBody = `${awardHeadline}

${awardDetail}

📜 *View & Verify Official Certificate:*
${currentUrl}

#KidRove #AIArtCompetition #YoungArtists #Achievement #ProudMoment`;

  const shareTitle = `${studentName} — ${medal.title} | ${cleanComp}`;

  const handleCopyLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(shareBody).then(() => {
        setCopied(true);
        toast.success('Certificate details & link copied!');
        setTimeout(() => setCopied(false), 2500);
      }).catch(() => {
        toast.error('Failed to copy link');
      });
    }
  };

  const handleNativeShare = async () => {
    if (sharing) return;
    setSharing(true);

    try {
      let fileToShare: File | null = null;

      // If certificate has an accessible file URL (PDF or image), fetch it to attach to the share sheet
      if (result?.pdfUrl && typeof fetch !== 'undefined') {
        try {
          const resp = await fetch(result.pdfUrl);
          if (resp.ok) {
            const blob = await resp.blob();
            const mimeType = blob.type || 'application/pdf';
            const ext = mimeType.includes('png')
              ? 'png'
              : mimeType.includes('jpeg') || mimeType.includes('jpg')
              ? 'jpg'
              : 'pdf';
            const safeStudent = studentName.replace(/[^a-zA-Z0-9_-]/g, '_');
            const fileName = `Kidrove_${safeStudent}_Certificate.${ext}`;
            fileToShare = new File([blob], fileName, { type: mimeType });
          }
        } catch (fetchErr) {
          console.warn('Could not fetch certificate file for sharing, proceeding with text:', fetchErr);
        }
      }

      // Always copy the message text to clipboard first so WhatsApp Android/iOS users can instantly paste the text alongside the PDF
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        try {
          await navigator.clipboard.writeText(shareBody);
          toast.success('Certificate message copied! Paste it in chat alongside your file 📋', { duration: 4000 });
        } catch (clipErr) {
          console.warn('Clipboard write failed:', clipErr);
        }
      }

      // Check if navigator.share with files is supported
      if (
        typeof navigator !== 'undefined' &&
        navigator.share &&
        fileToShare &&
        typeof (navigator as any).canShare === 'function' &&
        (navigator as any).canShare({ files: [fileToShare] })
      ) {
        await navigator.share({
          title: shareTitle,
          text: shareBody,
          files: [fileToShare],
        });
      } else if (typeof navigator !== 'undefined' && navigator.share) {
        // Fallback to native share with text + verified link
        await navigator.share({
          title: shareTitle,
          text: shareBody,
        });
      } else {
        handleCopyLink();
      }
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        handleCopyLink();
      }
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center border border-slate-100">
        {/* KidRove Brand Logo */}
        <div className="flex justify-center mb-4">
          <img
            src="/assets/images/Kidrove-log-new.png"
            alt="KidRove Logo"
            className="h-10 w-auto object-contain"
          />
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-1">Certificate Verification</h1>
        <p className="text-xs text-gray-500 mb-6 uppercase tracking-wider font-semibold">Official Authenticity Portal</p>

        {loading && (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!loading && result?.valid && (
          <div className="space-y-5">
            <div className="text-6xl">{medal.icon}</div>

            {/* Medal / Recognition Callout */}
            <div className={`py-2 px-4 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 ${medal.className}`}>
              <span>{medal.icon}</span>
              <span>{medal.title}</span>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-5 text-left space-y-3">
              <Row label="Status" value="✓ Authentic & Verified" valueClass="text-emerald-700 font-bold" />
              <Row label="Student Name" value={result.recipientName || '—'} valueClass="font-bold text-gray-900" />
              {result.parentName && <Row label="Parent Name" value={result.parentName} />}
              {(result.parentEmail || result.recipientEmail) && (
                <Row label="Parent Email" value={result.parentEmail || result.recipientEmail || ''} />
              )}
              {result.schoolName && <Row label="School Name" value={result.schoolName} />}
              {result.location && <Row label="Place / Location" value={result.location} />}
              <Row label="Award / Honor" value={medal.title} valueClass="font-semibold text-amber-700" />
              <Row label="Competition" value={result.competitionTitle || result.eventTitle || 'Kidrove AI Art Competition 2026'} />
              {result.issuedAt && (
                <Row
                  label="Date Issued"
                  value={new Date(result.issuedAt).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                />
              )}
            </div>

            <div className="text-xs text-gray-400 font-medium">
              Verified by Kidrove Official Digital Registry
            </div>

            {/* ── Social Share Section ───────────────────────────── */}
            <div className="pt-4 border-t border-slate-100">
              {/* Universal Native Share (triggers Phone Share Sheet: WhatsApp, Instagram, Quick Share, etc.) */}
              <button
                type="button"
                onClick={handleNativeShare}
                disabled={sharing}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:opacity-75 text-white font-bold text-sm shadow-md transition-all active:scale-[0.98]"
              >
                {sharing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Preparing Share...</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    <span>Share Achievement</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {!loading && result && !result.valid && (
          <div className="space-y-3">
            <div className="text-5xl">❌</div>
            <p className="text-gray-700 font-medium">Certificate not found or revoked.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const Row: React.FC<{
  label: string;
  value: string;
  valueClass?: string;
  mono?: boolean;
}> = ({ label, value, valueClass = 'text-gray-900', mono }) => (
  <div className="flex justify-between items-baseline gap-2 text-sm border-b border-emerald-100/60 pb-1.5 last:border-0 last:pb-0">
    <span className="text-gray-500 text-xs shrink-0">{label}</span>
    <span className={`${valueClass} ${mono ? 'font-mono text-xs' : ''} text-right`}>{value}</span>
  </div>
);

export default CertificateVerifyPage;
