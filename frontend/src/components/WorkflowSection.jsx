const steps = [
  {
    stage: 'Stage 01',
    icon: 'photo_camera',
    title: 'Data Capture',
    desc: 'High-resolution image acquisition of product nomenclature.',
  },
  {
    stage: 'Stage 02',
    icon: 'document_scanner',
    title: 'Optical Extraction',
    desc: 'Advanced OCR algorithms isolate specific chemical compounds.',
  },
  {
    stage: 'Stage 03',
    icon: 'troubleshoot',
    title: 'Clinical Synthesis',
    desc: 'Cross-referencing compounds against peer-reviewed toxicology databases.',
  },
  {
    stage: 'Stage 04',
    icon: 'lab_profile',
    title: 'Diagnostic Report',
    desc: 'Structured, actionable insights with referenced medical literature.',
  },
];

export default function WorkflowSection() {
  return (
    <section id="workflow" className="bg-surface-bright py-20 lg:py-32 px-6 lg:px-10">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16 lg:mb-20">
          <h2 className="text-[28px] lg:text-h2 text-primary mb-4">Precision Workflow</h2>
          <p className="text-[15px] lg:text-body-md text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
            A rigorous, four-stage analytical process engineered for uncompromising accuracy.
          </p>
        </div>

        {/* Steps */}
        <div className="relative">
          {/* Connecting line */}
          <div className="hidden lg:block absolute top-12 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-outline-variant/50 to-transparent" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            {steps.map(({ stage, icon, title, desc }) => (
              <div key={title} className="relative flex flex-col items-center text-center group">
                <div className="w-24 h-24 rounded-full bg-white border border-outline-variant/30 shadow-sm flex items-center justify-center mb-6 relative z-10 group-hover:border-secondary transition-colors duration-300">
                  <div className="w-16 h-16 rounded-full bg-surface-container-low flex items-center justify-center">
                    <span className="material-symbols-outlined text-primary text-3xl">{icon}</span>
                  </div>
                </div>
                <div className="text-secondary text-label-md mb-2">{stage}</div>
                <h3 className="text-h3 text-primary mb-2">{title}</h3>
                <p className="text-body-sm text-on-surface-variant">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
