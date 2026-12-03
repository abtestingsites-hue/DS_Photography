import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, MessageSquare, Sparkles, Calendar, MapPin, ArrowLeft, Printer, Download } from 'lucide-react';
import { dsApi } from '../../services/api';
import { downloadQuotationDocument, openQuotationPdfPrint } from '../../utils/quotationDocument';
import type { Quotation } from '../../types/database';

export const QuotationReviewPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    const load = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const q = await dsApi.getQuotationByToken(token);
        setQuotation(q);
        if (q?.client_feedback) setFeedback(q.client_feedback);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  const handleDecision = async (decision: 'Accepted' | 'Revision Requested') => {
    if (!token || !quotation) return;
    if (decision === 'Revision Requested' && !feedback.trim()) {
      setStatusMessage('Please describe the changes you would like before requesting a revision.');
      return;
    }
    setSubmitting(true);
    setStatusMessage('');
    try {
      const updated = await dsApi.respondToQuotation(token, decision, feedback.trim() || undefined);
      setQuotation(updated);
      setStatusMessage(
        decision === 'Accepted'
          ? 'Thank you! Your quotation is approved. Our Studio Director will now confirm your booking and share your Client Portal login.'
          : 'Revision request sent to DS Photography Studio. We will update your proposal shortly.'
      );
    } catch (err) {
      console.error(err);
      setStatusMessage('Unable to record your response right now. Please contact us on WhatsApp: 99426 19744.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-luxury-ivory flex items-center justify-center">
        <div className="text-xs uppercase tracking-[0.25em] text-luxury-gold">Loading Your Studio Proposal...</div>
      </div>
    );
  }

  if (!quotation) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-luxury-ivory flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="font-serif text-3xl text-luxury-gold">Quotation Not Found</h1>
        <p className="text-sm text-luxury-champagne/70 max-w-md">
          This quotation link may have expired or is unavailable. Please reach out to DS Photography Studio for an updated link.
        </p>
        <Link to="/" className="px-5 py-2.5 bg-luxury-gold text-black text-xs font-semibold uppercase tracking-wider">
          Return to Website
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-luxury-ivory py-10 px-4 sm:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
          <Link to="/" className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-luxury-champagne/70 hover:text-luxury-gold">
            <ArrowLeft className="w-4 h-4" /> DS Photography Studio
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-luxury-gold mr-2">{quotation.quotation_number}</span>
            <button
              type="button"
              onClick={() => openQuotationPdfPrint(quotation, window.location.href)}
              className="px-3 py-1.5 border border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-black text-[11px] font-semibold uppercase tracking-wider inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> Save / Print PDF
            </button>
            <button
              type="button"
              onClick={() => downloadQuotationDocument(quotation, window.location.href)}
              className="px-3 py-1.5 border border-white/25 text-luxury-ivory hover:border-luxury-gold text-[11px] font-semibold uppercase tracking-wider inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Download .DOC
            </button>
          </div>
        </div>

        <div className="bg-[#121212] border border-luxury-gold/30 p-6 sm:p-10 space-y-8 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-white/10 pb-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] text-luxury-gold">
                <Sparkles className="w-3.5 h-3.5" /> Bespoke Photography Proposal
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl text-luxury-ivory">
                Prepared for {quotation.customer_name}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-xs text-luxury-champagne/70 pt-1">
                <span>{quotation.event_type}</span>
                {quotation.event_date && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-luxury-gold" /> {quotation.event_date}
                  </span>
                )}
                {quotation.venue && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-luxury-gold" /> {quotation.venue}
                  </span>
                )}
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className={`inline-block px-3 py-1 rounded text-[10px] uppercase tracking-wider font-semibold border ${
                quotation.status === 'Accepted'
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                  : quotation.status === 'Revision Requested'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                  : 'bg-luxury-gold/20 text-luxury-gold border-luxury-gold/30'
              }`}>
                {quotation.status}
              </span>
              {quotation.valid_until && (
                <div className="text-[11px] text-luxury-champagne/50 mt-2">
                  Valid until {quotation.valid_until}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs uppercase tracking-[0.2em] text-luxury-gold font-semibold">Included Services & Pricing</h2>
            <div className="border border-white/10 divide-y divide-white/10">
              {quotation.line_items.map((item) => (
                <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="font-serif text-lg text-luxury-ivory">{item.title}</div>
                    {item.description && <p className="text-xs text-luxury-champagne/60 mt-0.5">{item.description}</p>}
                  </div>
                  <div className="text-left sm:text-right font-mono text-sm text-luxury-ivory">
                    {item.quantity > 1 && (
                      <span className="text-[11px] text-luxury-champagne/60 mr-2">
                        {item.quantity} × ₹{Number(item.unit_price).toLocaleString('en-IN')} =
                      </span>
                    )}
                    ₹{Number(item.total).toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-black/40 border border-white/10 p-5 space-y-2">
            <div className="flex justify-between text-xs text-luxury-champagne/70">
              <span>Subtotal</span>
              <span className="font-mono">₹{Number(quotation.subtotal).toLocaleString('en-IN')}</span>
            </div>
            {Number(quotation.discount_amount) > 0 && (
              <div className="flex justify-between text-xs text-emerald-400">
                <span>Privilege Discount {quotation.discount_reason ? `(${quotation.discount_reason})` : ''}</span>
                <span className="font-mono">- ₹{Number(quotation.discount_amount).toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline pt-3 border-t border-white/10">
              <span className="text-xs uppercase tracking-widest text-luxury-gold font-semibold">Total Package Investment</span>
              <span className="font-serif text-3xl text-luxury-ivory">
                ₹{Number(quotation.final_amount).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {quotation.notes && (
            <div className="text-xs text-luxury-champagne/80 bg-white/5 border border-white/10 p-4">
              <span className="uppercase tracking-wider text-luxury-gold text-[10px] block mb-1">Studio Notes</span>
              {quotation.notes}
            </div>
          )}

          {statusMessage && (
            <div className="p-4 border border-luxury-gold/40 bg-luxury-gold/10 text-xs text-luxury-ivory">
              {statusMessage}
            </div>
          )}

          {quotation.status !== 'Accepted' ? (
            <div className="space-y-4 pt-4 border-t border-white/10">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">
                  Questions or Customization Requests (Optional for acceptance, required for revision)
                </label>
                <textarea
                  rows={3}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Share any custom requests, add-on changes, or schedule notes..."
                  className="w-full bg-[#1a1a1a] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDecision('Accepted')}
                  className="flex-1 py-3.5 bg-luxury-gold hover:bg-luxury-goldLight text-black font-semibold uppercase tracking-wider text-xs inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  <CheckCircle2 className="w-4 h-4" /> Accept Quotation & Proceed to Booking
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDecision('Revision Requested')}
                  className="flex-1 py-3.5 border border-white/25 hover:border-luxury-gold text-luxury-ivory font-semibold uppercase tracking-wider text-xs inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  <MessageSquare className="w-4 h-4" /> Request Changes
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3 text-xs text-emerald-300">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <div>
                Quotation approved{quotation.approved_at ? ` on ${new Date(quotation.approved_at).toLocaleDateString('en-IN')}` : ''}. Once the studio confirms your booking, you can access your vault via{' '}
                <Link to="/login" className="text-luxury-gold underline font-semibold">Client Login</Link>.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
