import AtoxenLogo from '../AtoxenLogo';

const NAV = [
  { id: 'dashboard',   label: 'Dashboard',    icon: 'dashboard',  fill: true  },
  { id: 'history',     label: 'Scan History', icon: 'history',    fill: false },
  { id: 'analysis',    label: 'Risk Analysis', icon: 'security',  fill: true  },
  { id: 'reports',     label: 'Reports',      icon: 'description',fill: false },
  { id: 'encyclopedia',label: 'Encyclopedia', icon: 'menu_book',  fill: false },
  { id: 'settings',   label: 'Settings',     icon: 'settings',   fill: false },
];

export default function DashboardSidebar({ activeTab, onTabChange, onNewScan, onExit }) {
  return (
    <nav className="hidden lg:flex flex-col h-screen w-64 bg-white border-r border-slate-100 fixed left-0 top-0 z-40 py-6 px-4">
      {/* Logo */}
      <div className="px-2 mb-8 cursor-pointer" onClick={onExit}>
        <AtoxenLogo size={34} />
      </div>

      {/* Nav items */}
      <div className="flex flex-col gap-1 flex-grow">
        {NAV.map(({ id, label, icon, fill }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-all duration-150 text-left
                ${active
                  ? 'bg-primary-container text-white'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-primary'
                }`}
            >
              <span
                className="material-symbols-outlined text-[20px]"
                style={{ fontVariationSettings: active && fill ? "'FILL' 1" : "'FILL' 0" }}
              >
                {icon}
              </span>
              {label}
            </button>
          );
        })}

      </div>

      {/* Bottom actions */}
      <div className="mt-auto space-y-1">
        <button
          onClick={onNewScan}
          className="w-full bg-slate-50 text-primary border border-slate-200 rounded-lg py-2.5 px-4
                     flex items-center justify-center gap-2 hover:bg-white transition-all
                     text-[13.5px] font-semibold shadow-sm"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          New Scan
        </button>
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] font-medium text-slate-500 hover:bg-slate-50 hover:text-primary transition-all">
          <span className="material-symbols-outlined text-[20px]">contact_support</span>
          Support
        </button>
        <button
          onClick={onExit}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] font-medium text-slate-400 hover:bg-slate-50 hover:text-primary transition-all"
        >
          <span className="material-symbols-outlined text-[20px]">logout</span>
          Exit Dashboard
        </button>
      </div>
    </nav>
  );
}
