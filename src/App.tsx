import React from 'react';
import Dashboard from './components/Dashboard';
import { LayoutDashboard, FileSpreadsheet, Target, Layers, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from './lib/utils';

export default function App() {
  const [activeTab, setActiveTab] = React.useState<'anuario' | 'apreensao' | 'ebrat' | 'implantacao'>(() => {
    const saved = localStorage.getItem('pm3_active_tab');
    if (saved === 'anuario' || saved === 'apreensao' || saved === 'ebrat' || saved === 'implantacao') {
      return saved as 'anuario' | 'apreensao' | 'ebrat' | 'implantacao';
    }
    return 'anuario';
  });
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);

  React.useEffect(() => {
    localStorage.setItem('pm3_active_tab', activeTab);
  }, [activeTab]);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50">
      {/* Sidebar Navigation - Desktop only */}
      <aside className={cn(
        "hidden md:flex bg-brand-navy text-white transition-all duration-300 flex-col sticky top-0 h-screen z-[200]",
        isSidebarOpen ? "w-64" : "w-20"
      )}>
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen && (
            <div className="flex items-center gap-3">
              <div className="bg-white/10 p-2 rounded-lg">
                <LayoutDashboard className="w-6 h-6 text-white" />
              </div>
              <span className="font-black text-lg tracking-tighter uppercase whitespace-nowrap">PM3 Controle</span>
            </div>
          )}
          {!isSidebarOpen && <LayoutDashboard className="w-8 h-8 mx-auto" />}
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <button 
            onClick={() => setActiveTab('anuario')}
            className={cn(
              "w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all group text-left",
              activeTab === 'anuario' ? "bg-white text-brand-navy shadow-lg" : "hover:bg-white/10 text-white/70 hover:text-white"
            )}
            title="Controle SsPD"
          >
            <LayoutDashboard className={cn("w-5 h-5 shrink-0", activeTab === 'anuario' ? "text-brand-navy" : "text-white/50 group-hover:text-white")} />
            {isSidebarOpen && <span className="font-bold text-xs uppercase tracking-wider block truncate">Controle SsPD</span>}
          </button>

          <button 
            onClick={() => setActiveTab('apreensao')}
            className={cn(
              "w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all group text-left",
              activeTab === 'apreensao' ? "bg-white text-brand-navy shadow-lg" : "hover:bg-white/10 text-white/70 hover:text-white"
            )}
            title="Apreensão de Fuzil"
          >
            <Target className={cn("w-5 h-5 shrink-0", activeTab === 'apreensao' ? "text-brand-navy" : "text-white/50 group-hover:text-white")} />
            {isSidebarOpen && <span className="font-bold text-xs uppercase tracking-wider block truncate">Apreensão de Fuzil</span>}
          </button>

          <button 
            onClick={() => setActiveTab('ebrat')}
            className={cn(
              "w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all group text-left",
              activeTab === 'ebrat' ? "bg-white text-brand-navy shadow-lg" : "hover:bg-white/10 text-white/70 hover:text-white"
            )}
            title="EBRAT"
          >
            <FileSpreadsheet className={cn("w-5 h-5 shrink-0", activeTab === 'ebrat' ? "text-brand-navy" : "text-white/50 group-hover:text-white")} />
            {isSidebarOpen && <span className="font-bold text-xs uppercase tracking-wider block truncate">EBRAT</span>}
          </button>

          <button 
            onClick={() => setActiveTab('implantacao')}
            className={cn(
              "w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all group text-left",
              activeTab === 'implantacao' ? "bg-white text-brand-navy shadow-lg" : "hover:bg-white/10 text-white/70 hover:text-white"
            )}
            title="Implantação de OPM"
          >
            <Layers className={cn("w-5 h-5 shrink-0", activeTab === 'implantacao' ? "text-brand-navy" : "text-white/50 group-hover:text-white")} />
            {isSidebarOpen && <span className="font-bold text-xs uppercase tracking-wider block truncate">Implantação de OPM</span>}
          </button>
        </nav>

        <div className="p-4 border-t border-white/10">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            {isSidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>
        </div>
      </aside>

      {/* Bottom Navigation - Mobile only */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-brand-navy text-white z-[300] flex items-center justify-around p-2 border-t border-white/10 shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
        <button 
          onClick={() => setActiveTab('anuario')}
          className={cn(
            "flex flex-col items-center gap-1 p-2 rounded-xl transition-all flex-1",
            activeTab === 'anuario' ? "bg-white text-brand-navy" : "text-white/60"
          )}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[9px] font-black uppercase tracking-tighter text-center leading-tight truncate w-full">Controle SsPD</span>
        </button>
        <button 
          onClick={() => setActiveTab('apreensao')}
          className={cn(
            "flex flex-col items-center gap-1 p-2 rounded-xl transition-all flex-1",
            activeTab === 'apreensao' ? "bg-white text-brand-navy" : "text-white/60"
          )}
        >
          <Target className="w-5 h-5" />
          <span className="text-[9px] font-black uppercase tracking-tighter text-center leading-tight truncate w-full">Ap. Fuzil</span>
        </button>
        <button 
          onClick={() => setActiveTab('ebrat')}
          className={cn(
            "flex flex-col items-center gap-1 p-2 rounded-xl transition-all flex-1",
            activeTab === 'ebrat' ? "bg-white text-brand-navy" : "text-white/60"
          )}
        >
          <FileSpreadsheet className="w-5 h-5" />
          <span className="text-[9px] font-black uppercase tracking-tighter text-center leading-tight truncate w-full">EBRAT</span>
        </button>
        <button 
          onClick={() => setActiveTab('implantacao')}
          className={cn(
            "flex flex-col items-center gap-1 p-2 rounded-xl transition-all flex-1",
            activeTab === 'implantacao' ? "bg-white text-brand-navy" : "text-white/60"
          )}
        >
          <Layers className="w-5 h-5" />
          <span className="text-[9px] font-black uppercase tracking-tighter text-center leading-tight truncate w-full">Impl. OPM</span>
        </button>
      </nav>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0">
        <Dashboard tab={activeTab} setActiveTab={setActiveTab} />
      </div>
    </div>
  );
}
