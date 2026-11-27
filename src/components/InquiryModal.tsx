import { useEffect, useState, type FormEvent } from 'react';
import { site } from '../data/site';

const CATEGORIES = ['DJ Artist', 'Modeling & Posing', 'DNS Wear / Brand', 'General'] as const;
const MARKETS = ['Houston', 'Dallas', 'L.A.', 'New York', 'Miami', 'Other'] as const;

export default function InquiryModal() {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<string>('General');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [market, setMarket] = useState<string>('Houston');
  const [details, setDetails] = useState('');
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const ce = e as CustomEvent<{ category?: string }>;
      setCategory(ce.detail?.category || 'General');
      setSent(false);
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('open-inquiry', onOpen);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('open-inquiry', onOpen);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`[${category}] Inquiry from ${name || 'Website Visitor'}`);
    const body = encodeURIComponent(
      `Category: ${category}\nName: ${name}\nEmail: ${email}\nMarket: ${market}\n\nDetails:\n${details}`
    );
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="modal-panel">
        <div className="modal-top">
          <div>
            <div className="modal-eyebrow">Direct Booking &amp; Collaborations</div>
            <h2 className="modal-title" id="inquiry-title">
              Work with Danielle
            </h2>
          </div>
          <button type="button" className="modal-close" aria-label="Close booking dialog" onClick={() => setOpen(false)}>
            ×
          </button>
        </div>

        <div className="modal-pills" role="group" aria-label="Inquiry category">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className="modal-pill"
              data-active={category === c}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>

        {sent ? (
          <div style={{ padding: '12px 0' }}>
            <p style={{ margin: '0 0 12px', fontSize: 15, lineHeight: 1.6 }}>
              Your email client has been opened with your <strong>{category}</strong> inquiry addressed to{' '}
              <strong>{site.email}</strong>.
            </p>
            <p style={{ margin: '0 0 18px', fontSize: 13, color: '#5c5752' }}>
              Prefer to reach out directly? Call or text <strong>(346) 353-3808</strong> or copy the email below.
            </p>
            <div className="modal-actions">
              <button type="button" className="modal-submit" onClick={() => setOpen(false)}>
                Done
              </button>
              <button type="button" className="modal-copy" onClick={copyEmail}>
                {copied ? 'Email copied' : `Copy ${site.email}`}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="modal-grid">
              <div className="modal-field">
                <label htmlFor="inq-name">Your Name</label>
                <input
                  id="inq-name"
                  type="text"
                  required
                  placeholder="Full name or brand"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="modal-field">
                <label htmlFor="inq-email">Email</label>
                <input
                  id="inq-email"
                  type="email"
                  required
                  placeholder="you@brand.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="modal-field">
              <label htmlFor="inq-market">Market / City</label>
              <select id="inq-market" value={market} onChange={(e) => setMarket(e.target.value)}>
                {MARKETS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-field">
              <label htmlFor="inq-details">Event, Campaign, or Brand Details</label>
              <textarea
                id="inq-details"
                rows={4}
                required
                placeholder="Share dates, venue or campaign scope, and timeline..."
                value={details}
                onChange={(e) => setDetails(e.target.value)}
              />
            </div>

            <div className="modal-actions">
              <button type="submit" className="modal-submit">
                Send Inquiry ↗
              </button>
              <button type="button" className="modal-copy" onClick={copyEmail}>
                {copied ? 'Email copied ✓' : `Copy ${site.email}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
