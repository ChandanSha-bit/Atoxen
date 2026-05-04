import { Link } from 'react-router-dom';
import AtoxenLogo from '../components/AtoxenLogo';

export default function HIPAACompliance() {
  return (
    <div className="min-h-screen bg-surface-bright">
      <div className="border-b border-outline-variant/30 bg-white px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link to="/"><AtoxenLogo size={36} /></Link>
          <Link to="/" className="text-[13px] font-medium text-on-surface-variant hover:text-primary flex items-center gap-1 transition-colors">
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            Back to Home
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/8 border border-secondary/20 text-secondary text-[12px] font-semibold tracking-wide uppercase mb-6">
          <span className="material-symbols-outlined text-[14px]">health_and_safety</span>
          Compliance
        </div>

        <h1 className="text-[40px] font-semibold tracking-tight text-primary mb-3">HIPAA Compliance</h1>
        <p className="text-body-sm text-on-surface-variant mb-12">Our approach to healthcare data privacy</p>

        {/* Notice banner */}
        <div className="bg-secondary/8 border border-secondary/20 rounded-xl p-5 flex gap-3 mb-12">
          <span className="material-symbols-outlined text-secondary text-[22px] flex-shrink-0 mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>info</span>
          <div>
            <p className="text-[14px] font-semibold text-primary mb-1">Important Notice</p>
            <p className="text-[13.5px] text-on-surface-variant leading-relaxed">
              Atoxen is a consumer-facing ingredient analysis tool. It is not a covered entity under HIPAA and does not process Protected Health Information (PHI) as defined by HIPAA. However, we voluntarily adopt HIPAA-aligned best practices for data handling.
            </p>
          </div>
        </div>

        <div className="space-y-10 text-on-surface-variant">
          {[
            {
              title: 'What We Do Not Collect',
              content: 'Atoxen does not collect, store, or process any Protected Health Information (PHI) including patient names, medical record numbers, health plan beneficiary numbers, or any other HIPAA-defined identifiers. Our service analyzes product ingredient labels, not personal health records.',
            },
            {
              title: 'Data Minimization',
              content: 'We follow the principle of data minimization — collecting only what is strictly necessary to provide ingredient analysis. Uploaded images are processed in memory and deleted within 60 seconds. No images are stored on our servers.',
            },
            {
              title: 'Business Associate Agreements',
              content: 'For enterprise customers in healthcare settings who require a Business Associate Agreement (BAA), please contact our compliance team at compliance@atoxen.ai. We can accommodate BAA requirements for institutional deployments.',
            },
            {
              title: 'Voluntary Safeguards',
              content: 'Although not legally required, we implement administrative, physical, and technical safeguards consistent with HIPAA Security Rule standards. This includes access controls, audit logging, encryption in transit, and regular security assessments.',
            },
            {
              title: 'Contact Our Compliance Team',
              content: 'For compliance inquiries, BAA requests, or questions about our data handling practices in healthcare contexts, contact: compliance@atoxen.ai',
            },
          ].map(({ title, content }) => (
            <section key={title}>
              <h2 className="text-[18px] font-semibold text-primary mb-3">{title}</h2>
              <p className="text-[15px] leading-[1.8]">{content}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
