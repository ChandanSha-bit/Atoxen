import { Link } from 'react-router-dom';
import AtoxenLogo from '../components/AtoxenLogo';

export default function TermsOfService() {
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
          <span className="material-symbols-outlined text-[14px]">gavel</span>
          Legal Document
        </div>

        <h1 className="text-[40px] font-semibold tracking-tight text-primary mb-3">Terms of Service</h1>
        <p className="text-body-sm text-on-surface-variant mb-12">Last updated: January 1, 2025</p>

        <div className="space-y-10 text-on-surface-variant leading-relaxed">
          {[
            {
              title: '1. Acceptance of Terms',
              content: `By accessing or using Atoxen's ingredient analysis platform, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services. These terms apply to all users of the platform.`,
            },
            {
              title: '2. Description of Service',
              content: `Atoxen provides an AI-powered ingredient safety analysis tool that uses optical character recognition (OCR) and machine learning to identify and evaluate product ingredients. The service is provided for informational purposes only and does not constitute medical, dietary, or professional health advice.`,
            },
            {
              title: '3. Medical Disclaimer',
              content: `IMPORTANT: Atoxen's analysis results are for informational purposes only. They are not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition or product safety. Never disregard professional medical advice because of something you have read on this platform.`,
            },
            {
              title: '4. Accuracy Limitations',
              content: `While we strive for accuracy, our ingredient database and AI models may not be complete or up-to-date. OCR extraction accuracy depends on image quality. We make no warranties about the completeness, reliability, or accuracy of the analysis results. Users should independently verify critical safety information.`,
            },
            {
              title: '5. Acceptable Use',
              content: `You agree not to use the service for any unlawful purpose, to upload images containing personal health information of others without consent, to attempt to reverse-engineer our analysis algorithms, or to use automated tools to scrape or bulk-process requests beyond normal usage patterns.`,
            },
            {
              title: '6. Intellectual Property',
              content: `The Atoxen name, logo, and all related marks are trademarks of Atoxen Inc. Our ingredient database, analysis algorithms, and UI design are proprietary. You may not reproduce, distribute, or create derivative works without explicit written permission.`,
            },
            {
              title: '7. Limitation of Liability',
              content: `To the maximum extent permitted by law, Atoxen shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of or inability to use the service, including but not limited to health decisions made based on our analysis results.`,
            },
            {
              title: '8. Contact',
              content: `For questions about these Terms, contact us at legal@atoxen.ai.`,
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
