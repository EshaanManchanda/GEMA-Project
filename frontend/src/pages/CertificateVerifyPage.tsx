import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { certificateAPI, type CertVerifyResult } from '../services/api/reviewLinkAPI';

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

  const medal = getMedalBadge(result?.award || result?.certificateTypeSlug);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center border border-slate-100">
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
