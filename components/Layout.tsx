import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-obsidian text-gray-100 flex font-sans selection:bg-gold-500 selection:text-white">
      {/* Sidebar / Navigation */}
      <aside className="w-20 lg:w-64 bg-charcoal border-r border-gray-800 flex-shrink-0 flex flex-col items-center lg:items-stretch py-8 sticky top-0 h-screen">
        <div className="px-6 mb-12 flex items-center justify-center lg:justify-start gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-gold-400 to-gold-600 rounded-lg shadow-lg flex-shrink-0"></div>
          <h1 className="hidden lg:block font-serif text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-gold-400 to-white">
            FVS
          </h1>
        </div>

        <nav className="flex-1 w-full px-4 space-y-4">
          <NavItem icon="❖" label="Dashboard" active />
          <NavItem icon="⚡" label="Generator" />
          <NavItem icon="▥" label="Projects" />
          <NavItem icon="⚙" label="Settings" />
        </nav>

        <div className="px-6 mt-auto">
          <div className="text-xs text-gray-500 text-center lg:text-left">
            <p className="hidden lg:block">System Status: <span className="text-green-500">Online</span></p>
            <p className="mt-1 font-mono opacity-50">v2.5.0-flash</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-x-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5 pointer-events-none"></div>
        <div className="relative z-10 p-6 lg:p-12 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ icon, label, active }: { icon: string, label: string, active?: boolean }) => (
  <button className={`
    w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group
    ${active 
      ? 'bg-gradient-to-r from-gold-600/20 to-transparent border-l-2 border-gold-500 text-gold-400' 
      : 'hover:bg-white/5 text-gray-400 hover:text-white'}
  `}>
    <span className="text-xl">{icon}</span>
    <span className="hidden lg:block font-medium">{label}</span>
  </button>
);