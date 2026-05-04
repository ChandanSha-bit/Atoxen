import { Link } from 'react-router-dom';
import AtoxenLogo from '../components/AtoxenLogo';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-surface-bright">
      {/* Mini header */}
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
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/8 border border-secondary/20 text-secondary text-[12px] font-semibold tracking-wide uppercase mb-6">
          <span className="material-symbols-outlined text-[14px]">shield</span>
          Legal Document
        </div>

        <h1 className="text-[40px] font-semibold tracking-tight text-primary mb-3">Privacy Policy</h1>
        <p className="text-body-sm text-on-surface-variant mb-12">Last updated: January 1, 2025</p>

        <div className="space-y-10 text-on-surface-variant leading-relaxed">
          {[
            {
              title: '1. Information We Collect',
              content: `We collect information you provide directly to us, such as when you upload product images for analysis. This includes the image files you submit, your device information, and usage data. We do not store uploaded images beyond the duration required to complete your analysis request — typically less than 60 seconds.`,
            },
            {
              title: '2. How We Use Your Information',
              content: `Atoxen uses collected information to provide, maintain, and improve our ingredient analysis services. We use image data solely to perform OCR extraction and safety analysis. We do not sell, trade, or otherwise transfer your personal information to third parties without your consent, except as described in this policy.`,
            },
            {
              title: '3. Data Retention',
              content: `Uploaded images are processed in memory and deleted immediately after analysis is complete. Scan results are stored locally in your browser's localStorage and are never transmitted to our servers unless you explicitly choose to save them. You can clear your scan history at any time from the History panel.`,
            },
            {
              title: '4. AI & Third-Party Services',
              content: `Our analysis engine may use OpenAI's API to generate ingredient explanations. When this feature is enabled, ingredient names (not images) are sent to OpenAI's servers. OpenAI's privacy policy governs their handling of this data. We use Tesseract.js for OCR processing, which runs entirely in your browser.`,
            },
            {
              title: '5. Cookies & Local Storage',
              content: `We use browser localStorage to persist your scan history across sessions. We do not use tracking cookies or third-party analytics. You can clear all stored data by clearing your browser's site data for atoxen.ai.`,
            },
            {
              title: '6. Security',
              content: `We implement industry-standard security measures including HTTPS encryption for all data in transit. However, no method of transmission over the Internet is 100% secure. We encourage you to avoid uploading images containing sensitive personal information.`,
            },
            {
              title: '7. Contact Us',
              content: `If you have questions about this Privacy Policy, please contact us at privacy@atoxen.ai or write to: Atoxen Inc., Privacy Team, 123 Clinical Drive, San Francisco, CA 94105.`,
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
