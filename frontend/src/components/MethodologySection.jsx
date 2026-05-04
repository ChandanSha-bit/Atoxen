const features = [
  {
    icon: 'verified',
    title: 'Verified Literature',
    desc: 'Our dataset is continuously synchronized with the FDA, EMA, and independent dermatological journals to ensure findings reflect current scientific consensus.',
    link: 'Read Whitepaper',
  },
  {
    icon: 'policy',
    title: 'Algorithmic Integrity',
    desc: 'Proprietary NLP models parse complex chemical nomenclature, resolving synonyms and derivatives with a 99.8% proven identification accuracy rate.',
    link: 'View Tech Specs',
  },
  {
    icon: 'data_exploration',
    title: 'Structured Clarity',
    desc: 'Complex toxicological data is distilled into a clear, hierarchical interface, enabling rapid decision-making for clinicians and informed consumers alike.',
    link: 'See Examples',
  },
];

export default function MethodologySection() {
  return (
    <section id="methodology" className="py-20 lg:py-32 px-6 lg:px-10 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16 lg:mb-20">
          <h2 className="text-[28px] lg:text-h2 text-primary mb-4">Research-Backed Methodology</h2>
          <p className="text-[15px] lg:text-body-md text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
            Engineered to eliminate ambiguity in ingredient safety analysis.
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map(({ icon, title, desc, link }) => (
            <div
              key={title}
              className="bg-surface-bright border border-outline-variant/30 rounded-2xl p-8 hover:shadow-lg transition-shadow duration-300"
            >
              <div className="w-14 h-14 rounded-xl bg-secondary/10 flex items-center justify-center mb-6">
                <span
                  className="material-symbols-outlined text-secondary text-2xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  {icon}
                </span>
              </div>
              <h3 className="text-h3 text-primary mb-3">{title}</h3>
              <p className="text-body-sm text-on-surface-variant mb-4">{desc}</p>
              <a href="#" className="text-secondary text-label-md hover:underline flex items-center gap-1">
                {link}
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
