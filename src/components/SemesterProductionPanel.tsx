import React from 'react';
import { 
  FileText, Calendar, Filter, Award, ChevronRight, CheckCircle2, AlertCircle
} from 'lucide-react';
import { isValid } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { TaskData } from '../types';
import { cn } from '../lib/utils';

interface SemesterProductionPanelProps {
  data: TaskData[];
  onSelectTask: (task: TaskData) => void;
  selectedMonthFilter: string[];
  onChangeMonthFilter: (months: string[]) => void;
  selectedYears: string[];
}

const MONTH_NAMES_PT = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export default function SemesterProductionPanel({
  data,
  onSelectTask,
  selectedMonthFilter,
  onChangeMonthFilter,
  selectedYears
}: SemesterProductionPanelProps) {
  const [activeSemester, setActiveSemester] = React.useState<1 | 2>(1);

  // Active Year selection (default to the first available year or "2026" if present)
  const availableYears = React.useMemo(() => {
    const years = new Set<string>();
    data.forEach(item => {
      if (item.date && isValid(item.date)) {
        years.add(item.date.getFullYear().toString());
      }
    });
    const arr = Array.from(years).sort();
    return arr.length > 0 ? arr : ['2026'];
  }, [data]);

  // Read year from state, defaulting to first year in array or "2026"
  const [internalSelectedYear, setInternalSelectedYear] = React.useState<string>(() => {
    return selectedYears[0] || availableYears[0] || '2026';
  });

  // Keep internal year synced if selectedYears prop changes
  React.useEffect(() => {
    if (selectedYears.length > 0 && selectedYears[0] !== internalSelectedYear) {
      setInternalSelectedYear(selectedYears[0]);
    }
  }, [selectedYears]);

  // Filter items that match the selected year
  const activeYearData = React.useMemo(() => {
    return data.filter(item => {
      if (!item.date || !isValid(item.date)) return false;
      const yr = item.date.getFullYear().toString();
      return yr === internalSelectedYear;
    });
  }, [data, internalSelectedYear]);

  // Months for the active semester
  const activeMonths = React.useMemo(() => {
    return activeSemester === 1 ? [0, 1, 2, 3, 4, 5] : [6, 7, 8, 9, 10, 11];
  }, [activeSemester]);

  // Group and count quantities by month and document type
  // Structure: { [monthIndex]: { [docType]: count } }
  const monthTypeCounts = React.useMemo(() => {
    const counts: Record<number, Record<string, number>> = {};
    activeMonths.forEach(m => {
      counts[m] = {};
    });

    activeYearData.forEach(item => {
      if (!item.date || !isValid(item.date)) return;
      const m = item.date.getMonth();
      if (activeMonths.includes(m)) {
        const type = item.type || 'NÃO DEFINIDO';
        // Add quantity (default to 1 if not specified)
        const qty = item.quantity || 1;
        counts[m][type] = (counts[m][type] || 0) + qty;
      }
    });

    return counts;
  }, [activeYearData, activeMonths]);

  // Aggregate stats of types for the ENTIRE semester
  // Structure: { [docType]: total_qty }
  const semesterTypeTotals = React.useMemo(() => {
    const totals: Record<string, number> = {};
    activeMonths.forEach(m => {
      const types = monthTypeCounts[m] || {};
      Object.entries(types).forEach(([type, qty]) => {
        totals[type] = (totals[type] || 0) + (qty as number);
      });
    });
    return totals;
  }, [monthTypeCounts, activeMonths]);

  // Grand total documents in the selected semester
  const semesterGrandTotal = React.useMemo(() => {
    return Object.values(semesterTypeTotals).reduce<number>((acc, qty) => acc + (qty as number), 0);
  }, [semesterTypeTotals]);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden p-6 space-y-6">
      
      {/* Title Header with clean, objective description */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-brand-blue-accent shrink-0" />
            <h2 className="text-sm font-black font-display uppercase tracking-widest text-[#0f172a]">
              PAINEL SEMESTRAL DE PRODUÇÃO DE DOCUMENTOS
            </h2>
          </div>
          <p className="text-[11px] text-slate-400 font-semibold font-mono uppercase mt-1">
            Consolidação de documentos elaborados por tipo e período semestral.
          </p>
        </div>

        {/* Filters and Semester Tabs */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Year selector within the panel */}
          <div className="flex items-center gap-1.5 bg-[#FAFBFD] px-2.5 py-1.5 rounded-xl border border-slate-100">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 font-mono">ANO:</span>
            <select
              value={internalSelectedYear}
              onChange={(e) => setInternalSelectedYear(e.target.value)}
              className="bg-transparent border-none text-[10px] font-black uppercase tracking-wider text-slate-700 outline-none cursor-pointer"
            >
              {availableYears.map(yr => (
                <option key={yr} value={yr}>{yr}</option>
              ))}
            </select>
          </div>

          {/* Semester Toggle */}
          <div className="bg-[#FAFBFD] p-1 rounded-xl border border-slate-100 flex gap-1">
            <button
              onClick={() => setActiveSemester(1)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all",
                activeSemester === 1 
                  ? "bg-brand-navy text-white shadow-sm shadow-slate-900/10" 
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              1º Semestre (Jan - Jun)
            </button>
            <button
              onClick={() => setActiveSemester(2)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all",
                activeSemester === 2 
                  ? "bg-brand-navy text-white shadow-sm shadow-slate-900/10" 
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              2º Semestre (Jul - Dez)
            </button>
          </div>
        </div>
      </div>

      {/* Main Consolidated Card Display (Ano + Mês + Semestre + Tipo + Valor) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-950 text-white p-5 rounded-2xl relative overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute right-0 top-0 w-32 h-32 bg-brand-blue-accent/10 rounded-full blur-3xl pointer-events-none" />
        
        {/* Left Column: Core Period Identifier */}
        <div className="lg:col-span-5 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10 pb-4 lg:pb-0 lg:pr-6 space-y-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300 font-mono text-[9px] font-bold uppercase tracking-widest">
              Exercício {internalSelectedYear}
            </div>
            <h3 className="text-xl font-display font-black tracking-wider uppercase mt-2 text-[#0ea5e9]">
              {activeSemester === 1 ? "1º Semestre (Jan - Jun)" : "2º Semestre (Jul - Dez)"}
            </h3>
            <p className="text-[10px] text-slate-400 font-mono uppercase mt-1">
              Acompanhamento de Produção de Documentos
            </p>
          </div>

          <div className="pt-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono block">Total do Semestre</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-4xl font-mono font-black tracking-tight text-white">{semesterGrandTotal}</span>
              <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider font-sans">Documentos Confeccionados</span>
            </div>
          </div>
        </div>

        {/* Right Column: Quantitative Totals by Type (Tipo + Valor) */}
        <div className="lg:col-span-7 flex flex-col justify-center pl-0 lg:pl-2">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono mb-3 block">
            Distribuição por Tipo de Documento:
          </span>

          {Object.keys(semesterTypeTotals).length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.entries(semesterTypeTotals).map(([type, totalQtyVal]) => {
                const totalQty = totalQtyVal as number;
                const percentage = semesterGrandTotal > 0 ? (totalQty / semesterGrandTotal) * 100 : 0;
                return (
                  <div key={type} className="bg-white/5 p-3 rounded-xl border border-white/5 space-y-1.5 hover:bg-white/10 transition-colors">
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-[10px] font-bold font-sans tracking-wide uppercase text-slate-200 line-clamp-1">
                        {type}
                      </span>
                      <span className="text-xs font-mono font-black text-[#0ea5e9] shrink-0 bg-sky-500/10 px-2 py-0.5 rounded">
                        {totalQty}
                      </span>
                    </div>
                    {/* Tiny percentage progress indicator bar */}
                    <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                      <div className="bg-[#0ea5e9] h-full rounded-full" style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-slate-400 py-4">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              <span className="text-[10px] font-bold uppercase font-mono">Nenhum registro encontrado para este período</span>
            </div>
          )}
        </div>
      </div>

      {/* Month-by-Month Production Matrix (Mês + Tipos + Quantidade) */}
      <div className="space-y-4">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">
          Estatísticas Mensais de Produção
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeMonths.map((mIndex) => {
            const monthLabel = MONTH_NAMES_PT[mIndex];
            const typesWithCounts = monthTypeCounts[mIndex] || {};
            const totalMonthlyDocs = Object.values(typesWithCounts).reduce<number>((acc, qty) => acc + (qty as number), 0);

            return (
              <div 
                key={mIndex} 
                className={cn(
                  "border rounded-xl p-4 bg-[#FAFBFD] space-y-3 transition-colors border-slate-100",
                  totalMonthlyDocs > 0 ? "bg-white border-slate-200" : "opacity-60"
                )}
              >
                {/* Month Card Header */}
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <span className="font-black text-xs font-display text-slate-800 uppercase tracking-widest">
                    {monthLabel}
                  </span>
                  <span className={cn(
                    "text-[10px] font-bold font-mono px-2 py-0.5 rounded leading-none shrink-0",
                    totalMonthlyDocs > 0 ? "bg-brand-navy text-white text-[9px] font-black" : "bg-slate-100 text-slate-400"
                  )}>
                    {totalMonthlyDocs} {totalMonthlyDocs === 1 ? 'doc' : 'docs'}
                  </span>
                </div>

                {/* Document types and counts inside this specific month */}
                <div className="space-y-1.5 h-[130px] overflow-y-auto custom-scrollbar pr-1">
                  {totalMonthlyDocs > 0 ? (
                    Object.entries(typesWithCounts).map(([type, qtyVal]) => {
                      const qty = qtyVal as number;
                      return (
                        <div 
                          key={type} 
                          className="flex justify-between items-center p-2 rounded-lg bg-slate-50 border border-slate-100/50 hover:bg-white transition-all text-[9.5px]"
                        >
                          <span className="font-semibold text-slate-650 uppercase truncate max-w-[140px]" title={type}>
                            {type}
                          </span>
                          <span className="font-mono font-black text-brand-navy bg-slate-150 px-1.5 py-0.5 rounded min-w-[20px] text-center leading-none">
                            {qty}
                          </span>
                        </div>
                      );
                    })
                  ) : (
                    <div className="m-auto text-center text-slate-400 select-none py-4">
                      <span className="text-[9px] font-black uppercase tracking-wider font-mono block">Sem Atividade</span>
                      <span className="text-[8px] text-slate-400 font-sans mt-0.5 block">Nenhum documento lançado</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
