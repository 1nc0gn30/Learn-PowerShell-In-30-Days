import { useState } from 'react';

const STRIPE_COFFEE_URL = 'https://buy.stripe.com/3cIfZg27PdKo2D64Ocfw40X';
const SOLANA_TIP_ADDRESS = 'GG2eQbVh8ut1BK6j1A2tz7pSySdLpD38BgyEhGcxdXoK';

const LEARNING_NETWORK = [
  { label: 'C in 30 Days', href: 'https://c-in-30.nealfrazier.tech' },
  { label: 'AI Mastery', href: 'https://ai-mastery.nealfrazier.tech' },
  { label: 'Python 30', href: 'https://python-30.nealfrazier.tech' },
  { label: 'Python Math', href: 'https://python-math.nealfrazier.tech' },
  { label: 'Linux 30', href: 'https://30-days-linux-fundamentals.nealfrazier.tech' },
  { label: 'PowerShell 30', href: 'https://learn-powershell-in-30-days.nealfrazier.tech', current: true },
  { label: 'JS Mastery', href: 'https://js-mastery-zero-to-hero.nealfrazier.tech' },
  { label: 'CISA & GRC', href: 'https://cisa-grc-study-portal.nealfrazier.tech' },
  { label: 'Stripe Mastery', href: 'https://stripe-mastery-hub.nealfrazier.tech' },
];

export default function Footer() {
  const [copiedSol, setCopiedSol] = useState(false);

  const handleCopySol = async () => {
    try {
      await navigator.clipboard.writeText(SOLANA_TIP_ADDRESS);
      setCopiedSol(true);
      setTimeout(() => setCopiedSol(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <footer className="footer">
      <p>
        Engineered by <strong>Neal Frazier Tech</strong> (
        <a
          href="https://github.com/1nc0gn30/Learn-PowerShell-In-30-Days"
          target="_blank"
          rel="noopener noreferrer"
        >
          @1nc0gn30
        </a>
        ) •{' '}
        <a href="https://nullai.tech" target="_blank" rel="noopener noreferrer">
          NullAI Platform
        </a>{' '}
        • 100% Free &amp; Open Access
      </p>
      <div className="footer-support-row">
        <a
          href={STRIPE_COFFEE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn footer-coffee-btn"
        >
          ☕ Buy Us a Coffee
        </a>
        <button
          type="button"
          className="btn btn-ghost footer-sol-btn"
          onClick={handleCopySol}
          title={`Solana Tip Address: ${SOLANA_TIP_ADDRESS}`}
        >
          {copiedSol
            ? '✓ Solana Address Copied'
            : `◎ SOL Tip: ${SOLANA_TIP_ADDRESS.slice(0, 6)}…${SOLANA_TIP_ADDRESS.slice(-4)}`}
        </button>
      </div>
      <nav className="footer-network" aria-label="Free 30-Day Learning Network">
        <p className="footer-network-label">Free 30-Day Learning Network</p>
        <div className="footer-network-links">
          {LEARNING_NETWORK.map((course) => (
            <a
              key={course.href}
              href={course.href}
              aria-current={course.current ? 'page' : undefined}
            >
              {course.label}
            </a>
          ))}
        </div>
      </nav>
    </footer>
  );
}
