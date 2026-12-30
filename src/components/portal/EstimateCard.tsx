import { useEffect, useState } from 'react';
import { QuotationService, type Quotation } from '../../services/quotationService';

const money = (value: number) => `₹${value.toLocaleString('en-IN')}`;

/** The estimate raised for a booking, with the customer's approve or decline. */
export default function EstimateCard({ quotationId }: { quotationId: number }) {
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    QuotationService.getById(quotationId)
      .then(setQuotation)
      .catch(() => setError('We could not load your estimate. Please refresh the page.'));
  }, [quotationId]);

  const decide = async (decision: 'approve' | 'reject') => {
    setBusy(true);
    setError('');
    try {
      setQuotation(await QuotationService.decide(quotationId, decision));
    } catch {
      setError('Your answer was not saved. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (!quotation) {
    return error ? <p role="alert" className="text-sm text-red-600">{error}</p> : null;
  }

  const pending = quotation.currentStatus === 'PendingCustomerApproval';
  const declined = quotation.currentStatus === 'Rejected';

  return (
    <div className="bg-white p-8 rounded-xl border border-brand-navy/5 shadow-sm">
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-xl font-serif text-brand-navy">Service Estimate</h3>
        <span className={`text-[9px] uppercase tracking-widest font-bold px-4 py-1.5 rounded-full ${
          pending ? 'bg-brand-gold/10 text-brand-gold' : declined ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-600'
        }`}>
          {pending ? 'Awaiting Approval' : declined ? 'Declined' : 'Approved'}
        </span>
      </div>
      <ul className="mb-4 space-y-2">
        {quotation.lines.map((line) => (
          <li key={line.quotationLineId} className="flex justify-between gap-4 text-sm text-brand-navy">
            <span>{line.lineDescription} × {line.quantity}</span>
            <span>{money(line.lineAmount)}</span>
          </li>
        ))}
      </ul>
      <div className="pt-4 border-t border-brand-navy/5 flex justify-between items-end">
        <span className="text-[10px] uppercase tracking-widest font-bold text-brand-navy/40">Total Estimate</span>
        <span className="text-2xl font-serif text-brand-navy">{money(quotation.grandTotalAmount)}</span>
      </div>
      {pending && (
        <div className="flex gap-4 mt-8">
          <button
            type="button"
            disabled={busy}
            onClick={() => void decide('approve')}
            className="flex-grow bg-brand-navy text-white py-4 rounded-lg text-[10px] uppercase tracking-widest font-bold hover:bg-brand-gold hover:text-brand-navy transition-all disabled:opacity-50"
          >
            Approve & Start Work
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void decide('reject')}
            className="px-8 border border-brand-navy/10 text-brand-navy/40 py-4 rounded-lg text-[10px] uppercase tracking-widest font-bold hover:bg-red-50 hover:text-red-500 hover:border-red-200 transition-all disabled:opacity-50"
          >
            Decline
          </button>
        </div>
      )}
      {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
    </div>
  );
}
