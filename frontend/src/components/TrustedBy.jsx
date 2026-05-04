const partners = [
  { icon: 'biotech', name: 'BioGen Labs' },
  { icon: 'local_hospital', name: 'Cross Clinic' },
  { icon: 'science', name: 'DermaResearch' },
  { icon: 'health_and_safety', name: 'SafeCare Org' },
];

export default function TrustedBy() {
  return (
    <section className="py-10 lg:py-12 border-y border-outline-variant/30 bg-white">
      <div className="max-w-7xl mx-auto px-6 text-center">
        <p className="text-[11px] lg:text-label-sm text-on-surface-variant uppercase tracking-wider mb-8">
          Trusted by Leading Research Institutions &amp; Clinics
        </p>
        <div className="flex flex-wrap justify-center items-center gap-8 lg:gap-16 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
          {partners.map(({ icon, name }) => (
            <div key={name} className="flex items-center gap-2 font-bold text-[16px] lg:text-xl text-primary">
              <span className="material-symbols-outlined text-2xl lg:text-3xl">{icon}</span>
              {name}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
