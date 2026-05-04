import { Link } from 'react-router-dom';
import AtoxenLogo from '../components/AtoxenLogo';

const pillars = [
  { icon: 'lock', title: 'End-to-End Encryption', desc: 'All data transmitted between your browser and our servers is encrypted using TLS 1.3, the latest industry standard.' },
  { icon: 'memory', title: 'In-Memory Processing', desc: 'Uploaded images are processed entirely in memory and never written to disk. They are deleted within 60 seconds of upload.' },
  { icon: 'devices', title: 'Client-Side OCR', desc: 'Tesseract.js runs OCR directly in your browser. Your images never leave your device for text extraction.' },
  { icon: 'verified_user', title: 'No Persistent Storage', desc: 'We do not store your scan results on our servers. All history is kept in your browser\'s localStorage under your control.' },
  { icon: 'policy', title: 'Minimal Data Collection', desc: 'We collect only what is necessary to provide the service. We do not build user profiles or sell data to advertisers.' },
  { icon: 'security_update_good', title: 'Regular Audits', desc: 'Our infrastructure and codebase undergo regular security reviews. We follow OWASP guidelines for web application security.' },
];

export default function SecurityOverview() {
  return (
    <div className="min-h-screen bg-surface-bright">
      <div className="border-b border-outline-variant/30 bg-white px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link to="/"><AtoxenLogo size={36} /></Link>
          <Link to="/" className="text-[13px] font-medium text-on-surface-variant hover:text-primary flex items-center gap-1 transition-colors">
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            Back to Home
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-16">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/8 border border-secondary/20 text-secondary text-[12px] font-semibold tracking-wide uppercase mb-6">
          <span className="material-symbols-outlined text-[14px]">security</span>
          Security
        </div>

        <h1 className="text-[40px] font-semibold tracking-tight text-primary mb-4">Security Overview</h1>
        <p className="text-[17px] text-on-surface-variant max-w-2xl leading-relaxed mb-16">
          At Atoxen, security is foundational — not an afterthought. Here's how we protect your data at every layer.
        </p>

        {/* Pillars grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {pillars.map(({ icon, title, desc }) => (
            <div key={title} className="bg-white border border-outline-variant/40 rounded-2xl p-6 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-secondary/10 flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-secondary text-[22px]" style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
              </div>
              <h3 className="text-[15px] font-semibold text-primary mb-2">{title}</h3>
              <p className="text-[13.5px] text-on-surface-variant leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        {/* Responsible disclosure */}
        <div className="bg-primary rounded-2xl p-8 text-white">
          <h2 className="text-[22px] font-semibold mb-3">Responsible Disclosure</h2>
          <p className="text-primary-fixed-dim text-[15px] leading-relaxed mb-6">
            Found a security vulnerability? We appreciate responsible disclosure. Please report security issues to our dedicated security team before public disclosure.
          </p>
          <a
            href="mailto:security@atoxen.ai"
            className="inline-flex items-center gap-2 bg-secondary text-white text-[13.5px] font-semibold py-3 px-6 rounded-full hover:bg-secondary/90 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">mail</span>
            security@atoxen.ai
          </a>
        </div>
      </div>
    </div>
  );
}
