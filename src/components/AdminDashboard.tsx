import React from 'react';
import { 
  Search, Download, Upload, RefreshCw, CheckCircle2, Minus, FileText, MapPin, Calendar, Info, Link, Clock, Shield, X,
  AlertTriangle, AlertCircle, Zap, CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, isValid, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import { 
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';

import { AdminData } from '../types';
import { parseAdminCSV } from '../lib/csvParser';
import { cn } from '../lib/utils';

export default function AdminDashboard() {
  const [data, setData] = React.useState<AdminData[]>([]);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedOpms, setSelectedOpms] = React.useState<string[]>([]);
  const [selectedActions, setSelectedActions] = React.useState<string[]>([]);
  const [statusFilter, setStatusFilter] = React.useState<'all' | 'pending' | 'completed'>('all');
  const [activeDropdown, setActiveDropdown] = React.useState<'opm' | 'action' | null>(null);
  const [opmSearch, setOpmSearch] = React.useState('');
  const [actionSearch, setActionSearch] = React.useState('');
  const [isDragging, setIsDragging] = React.useState(false);
  const [syncStatus, setSyncStatus] = React.useState<{ type: 'success' | 'error' | 'loading' | null, message: string }>({ type: null, message: '' });
  const DEFAULT_URL = 'https://docs.google.com/spreadsheets/d/1lANxU3KtiJSEL0cP_KKRRpR8ln_4WthswXu_giUpkRY/edit?gid=2102157056';
  const [sheetUrl, setSheetUrl] = React.useState(() => localStorage.getItem('admin_sheet_url') || DEFAULT_URL);
  const [lastSync, setLastSync] = React.useState<string | null>(() => localStorage.getItem('admin_last_sync'));
  const [showSyncInput, setShowSyncInput] = React.useState(false);
  const [selectedItem, setSelectedItem] = React.useState<AdminData | null>(null);

  const filteredData = React.useMemo(() => {
    let result = data;

    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(item => 
        item.action.toLowerCase().includes(lower) ||
        item.location.toLowerCase().includes(lower) ||
        item.opm.toLowerCase().includes(lower) ||
        item.observations.toLowerCase().includes(lower) ||
        (item.responsible && item.responsible.toLowerCase().includes(lower)) ||
        (item.status && item.status.toLowerCase().includes(lower))
      );
    }

    if (selectedOpms.length > 0) {
      result = result.filter(item => selectedOpms.includes(item.opm));
    }

    if (selectedActions.length > 0) {
      result = result.filter(item => selectedActions.includes(item.action));
    }

    if (statusFilter === 'completed') {
      result = result.filter(item => 
        (item.progress || 0) >= 100 && 
        (item.status?.toLowerCase().includes('conclu') || item.status?.toLowerCase().includes('final'))
      );
    } else if (statusFilter === 'pending') {
      result = result.filter(item => 
        !((item.progress || 0) >= 100 && 
        (item.status?.toLowerCase().includes('conclu') || item.status?.toLowerCase().includes('final')))
      );
    }

    return result;
  }, [data, searchTerm, selectedOpms, selectedActions, statusFilter]);

  const allOpms = React.useMemo(() => {
    return Array.from(new Set(data.map(d => d.opm))).sort();
  }, [data]);

  const allActions = React.useMemo(() => {
    return Array.from(new Set(data.map(d => d.action))).sort();
  }, [data]);

    const stats = React.useMemo(() => {
    const total = filteredData.length;
    const uniqueOpms = new Set(filteredData.map(d => d.opm)).size;
    const completed = filteredData.filter(d => d.endDate && isValid(d.endDate));
    
    let totalDays = 0;
    completed.forEach(d => {
      if (d.endDate && isValid(d.endDate) && isValid(d.startDate)) {
        totalDays += Math.max(0, differenceInDays(d.endDate, d.startDate));
      }
    });

    const avgDuration = completed.length > 0 ? (totalDays / completed.length).toFixed(1) : '0';

    // Calculate Average Progress
    const totalProgress = filteredData.reduce((acc, curr) => acc + (curr.progress || 0), 0);
    const avgProgress = total > 0 ? Math.round(totalProgress / total) : 0;

    // Progress by OPM
    const opmProgressMap: Record<string, { total: number, count: number }> = {};
    filteredData.forEach(d => {
      if (!opmProgressMap[d.opm]) {
        opmProgressMap[d.opm] = { total: 0, count: 0 };
      }
      opmProgressMap[d.opm].total += (d.progress || 0);
      opmProgressMap[d.opm].count += 1;
    });

    const opmProgressData = Object.entries(opmProgressMap)
      .map(([name, data]) => ({
        name,
        avgProgress: Math.round(data.total / data.count)
      }))
      .sort((a, b) => b.avgProgress - a.avgProgress)
      .slice(0, 8);

    // Health Analysis
    const health = filteredData.reduce((acc, item) => {
      const s = (item.status || '').toLowerCase();
      const a = (item.alert || '').toLowerCase();
      
      const isConcluido = s.includes('concl') || s.includes('final');
      const isAndamento = s.includes('andamento') || s.includes('exec');
      const isNaoIniciado = s.includes('não iniciado') || s.includes('nao iniciado') || s.includes('pendente') || s === '';
      
      // Prioritize Alert column for health status
      const isCritico = a.includes('crit') || s.includes('crit') || s.includes('urgente');
      const isAtrasado = a.includes('atras') || s.includes('atras');
      const isAtencao = a.includes('aten') || a.includes('alert') || s.includes('aten') || s.includes('alert');
      const isNormal = a.includes('norm') || s.includes('norm');
      
      if (isCritico) {
        acc.critico++;
      } else if (isAtrasado) {
        acc.atrasado++;
      } else if (isAtencao) {
        acc.atencao++;
      } else if (isNormal) {
        acc.normal++;
      } else if (isConcluido) {
        acc.concluido++;
      } else if (isAndamento) {
        acc.andamento++;
      } else if (isNaoIniciado) {
        acc.naoIniciado++;
      } else {
        acc.andamento++;
      }
      return acc;
    }, { concluido: 0, andamento: 0, naoIniciado: 0, atencao: 0, atrasado: 0, critico: 0, normal: 0 });

    // Top OPM (from filtered set)
    const opmCounts: Record<string, number> = {};
    filteredData.forEach(d => {
      if (d.opm) {
        opmCounts[d.opm] = (opmCounts[d.opm] || 0) + 1;
      }
    });
    const topOpm = Object.entries(opmCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';

    const completionRate = total > 0 ? Math.round((health.concluido / total) * 100) : 0;
    
    // Mission Accomplished (100% progress + Finished Status)
    const accomplished = filteredData.filter(d => 
      (d.progress || 0) >= 100 && 
      (d.status?.toLowerCase().includes('conclu') || d.status?.toLowerCase().includes('final'))
    ).length;

    return { total, uniqueOpms, avgDuration, topOpm, completedCount: health.concluido, health, completionRate, avgProgress, opmProgressData, accomplished };
  }, [filteredData]);

  const normalizeGoogleSheetUrl = (url: string) => {
    if (!url) return url;
    let normalized = url.trim();
    
    // Extract GID if present anywhere (in #gid= or ?gid=)
    const gidMatch = normalized.match(/[#?&]gid=([0-9]+)/);
    const gid = gidMatch ? gidMatch[1] : null;
    
    // If it's a standard Google Sheets URL (Share link)
    if (normalized.includes('docs.google.com/spreadsheets/d/') && !normalized.includes('/pub')) {
      const idMatch = normalized.match(/\/d\/([a-zA-Z0-9-_]+)/);
      const spreadsheetId = idMatch ? idMatch[1] : null;
      
      if (spreadsheetId) {
        // Use gid if found, otherwise default to 0 (first sheet)
        return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=${gid || '0'}`;
      }
    }
    
    // If it's a "Publish to Web" HTML link
    if (normalized.includes('/pubhtml')) {
      let base = normalized.replace('/pubhtml', '/pub');
      if (!base.includes('output=csv')) {
        base += base.includes('?') ? '&output=csv' : '?output=csv';
      }
      return base;
    }

    // Ensure it has output=csv if it's a pub link
    if (normalized.includes('/pub') && !normalized.includes('output=csv')) {
      normalized += normalized.includes('?') ? '&output=csv' : '?output=csv';
    }
    
    return normalized;
  };

  const fetchWebData = React.useCallback(async (url: string) => {
    if (!url) return;
    
    const finalUrl = normalizeGoogleSheetUrl(url);
    const cacheBuster = `&t=${Date.now()}`;
    const urlWithBuster = finalUrl.includes('?') ? `${finalUrl}${cacheBuster}` : `${finalUrl}?${cacheBuster}`;
    
    setSyncStatus({ type: 'loading', message: 'Sincronizando dados...' });
    
    try {
      const proxyUrl = `/api/proxy-csv?url=${encodeURIComponent(urlWithBuster)}`;
      const response = await fetch(proxyUrl);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Erro HTTP: ${response.status}`);
      }
      
      const csvText = await response.text();
      
      // Check if the response is HTML
      if (csvText.trim().toLowerCase().startsWith('<!doctype html') || csvText.includes('<html')) {
        console.error('HTML detected in CSV response:', csvText.substring(0, 500));
        throw new Error('O link retorna uma página HTML. Isso acontece quando você publica "Todo o documento" em vez de uma "Página" específica (Planilha 1 ou 2). No Google Sheets, selecione a aba correta no menu de publicação.');
      }

      try {
        const parsed = parseAdminCSV(csvText);
        
        if (parsed.length === 0) {
          throw new Error('Nenhum dado encontrado na aba selecionada. Verifique se a planilha tem conteúdo e se as colunas estão corretas.');
        }

        setData(parsed);
        const now = new Date().toLocaleString('pt-BR');
        setLastSync(now);
        localStorage.setItem('admin_sheet_url', url);
        localStorage.setItem('admin_last_sync', now);
        setSyncStatus({ type: 'success', message: 'Sincronizado com sucesso!' });
        setShowSyncInput(false);
      } catch (parseError) {
        console.error('Erro ao processar CSV:', parseError);
        throw new Error('Erro ao processar os dados da planilha. Verifique se o formato está correto.');
      }
      
      setTimeout(() => setSyncStatus({ type: null, message: '' }), 5000);
    } catch (error) {
      console.error('Erro na sincronização administrativa:', error);
      setSyncStatus({ 
        type: 'error', 
        message: error instanceof Error ? error.message : 'Erro na sincronização.' 
      });
    }
  }, []);

  React.useEffect(() => {
    if (sheetUrl && data.length === 0) {
      fetchWebData(sheetUrl);
    }
  }, [sheetUrl, fetchWebData, data.length]);

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    
    let title = 'Relatório de Implantação de OPM';
    if (selectedOpms.length === 1) title += ` - ${selectedOpms[0]}`;
    else if (selectedOpms.length > 1) title += ` - Múltiplas OPMs`;
    
    if (selectedActions.length === 1) title += ` (${selectedActions[0]})`;
    else if (selectedActions.length > 1) title += ` (Múltiplas Ações)`;

    doc.text(title, 14, 20);
    doc.setFontSize(10);
    doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, 14, 28);
    doc.text(`Total de registros: ${filteredData.length}`, 14, 33);

    autoTable(doc, {
      startY: 40,
      head: [['Ação', 'OPM', 'Local', 'Status', 'Restam', 'Progresso']],
      body: filteredData.map(item => [
        item.action,
        item.opm,
        item.location,
        item.status || '-',
        item.daysRemaining !== undefined ? `${item.daysRemaining}d` : '-',
        item.progress !== undefined ? `${item.progress}%` : '-'
      ]),
      styles: { fontSize: 7 },
      headStyles: { fillColor: '#1e293b' }
    });

    const finalY = (doc as any).lastAutoTable.finalY || 150;

    doc.setFontSize(14);
    doc.setTextColor(30, 41, 59); // slate-800
    doc.text('Observações e Publicações', 14, finalY + 15);
    
    autoTable(doc, {
      startY: finalY + 20,
      head: [['Ação', 'Observações e Publicações']],
      body: filteredData
        .filter(item => item.observations || item.publication)
        .map(item => [
          item.action,
          `${item.observations}${item.publication ? `\n\nPublicação: ${item.publication}` : ''}`
        ]),
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: '#475569' }, // slate-600
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 'auto' }
      }
    });

    doc.save(`relatorio-implantacao-opm-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-[100] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 md:h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 md:gap-4 overflow-hidden">
            <div className="bg-brand-navy p-2 md:p-2.5 rounded-xl shadow-lg shadow-brand-navy/20 shrink-0">
              <FileText className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base md:text-xl font-black text-slate-900 tracking-tight uppercase truncate">Implantação de OPM</h1>
              <div className="flex items-center gap-2 mt-0.5">
                <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-sky-400 animate-pulse" />
                <p className="text-[8px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate">Painel de Controle v2.0</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3 shrink-0">
            {lastSync && (
              <div className="hidden sm:flex flex-col items-end mr-2">
                <span className="text-[10px] font-black text-sky-400 uppercase tracking-widest">Sincronizado</span>
                <span className="text-[9px] text-slate-400 font-bold">{lastSync}</span>
              </div>
            )}
            
            {sheetUrl && (
              <button 
                onClick={() => fetchWebData(sheetUrl)}
                disabled={syncStatus.type === 'loading'}
                className={cn(
                  "p-2 md:p-2.5 rounded-xl transition-all border bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100",
                  syncStatus.type === 'loading' && "animate-spin opacity-50"
                )}
                title="Sincronizar Agora"
              >
                <RefreshCw className="w-4 h-4 md:w-5 md:h-5" />
              </button>
            )}

            <button 
              onClick={() => setShowSyncInput(!showSyncInput)}
              className={cn(
                "p-2 md:p-2.5 rounded-xl border transition-all hover:shadow-md",
                showSyncInput ? "bg-brand-navy border-brand-navy text-white" : "bg-white border-slate-200 text-slate-600"
              )}
              title="Configurar Link da Planilha"
            >
              <Link className="w-4 h-4 md:w-5 md:h-5" />
            </button>

            <label className="p-2 md:p-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 cursor-pointer hover:bg-slate-50 transition-all hover:shadow-md">
              <Upload className="w-4 h-4 md:w-5 md:h-5" />
              <input 
                type="file" 
                className="hidden" 
                accept=".csv" 
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => setData(parseAdminCSV(event.target?.result as string));
                    reader.readAsText(file);
                  }
                }}
              />
            </label>
          </div>
        </div>

        <AnimatePresence>
          {showSyncInput && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="border-t border-slate-100 bg-slate-50 overflow-hidden"
            >
              <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col gap-3">
                <div className="flex gap-4 items-center">
                  <div className="relative flex-1">
                    <Link className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Cole o link da Planilha Google (Publicada como CSV)..." 
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-navy/10 text-sm shadow-sm"
                      value={sheetUrl}
                      onChange={(e) => setSheetUrl(e.target.value)}
                    />
                  </div>
                  <button 
                    onClick={() => fetchWebData(sheetUrl)}
                    disabled={syncStatus.type === 'loading'}
                    className="px-6 py-2.5 bg-brand-navy text-white rounded-xl font-bold hover:bg-slate-800 transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-brand-navy/20"
                  >
                    {syncStatus.type === 'loading' ? <RefreshCw className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                    Sincronizar
                  </button>
                </div>

                {syncStatus.type && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "p-3 rounded-xl text-xs font-bold flex items-center gap-2",
                      syncStatus.type === 'success' ? "bg-sky-50 text-sky-700 border border-sky-100" : 
                      syncStatus.type === 'error' ? "bg-red-50 text-red-700 border border-red-100" : 
                      "bg-blue-50 text-blue-700 border border-blue-100"
                    )}
                  >
                    {syncStatus.type === 'loading' ? <RefreshCw className="w-3 h-3 animate-spin" /> : 
                     syncStatus.type === 'success' ? <CheckCircle2 className="w-3 h-3" /> : 
                     <Info className="w-3 h-3" />}
                    {syncStatus.message}
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6">
        {data.length === 0 ? (
          <div 
            className={cn(
              "h-96 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all",
              isDragging ? "border-brand-navy bg-brand-navy/5" : "border-slate-300 bg-white"
            )}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files[0];
              if (file) {
                const reader = new FileReader();
                reader.onload = (event) => setData(parseAdminCSV(event.target?.result as string));
                reader.readAsText(file);
              }
            }}
          >
            <div className="bg-slate-100 p-6 rounded-full mb-4">
              <Upload className="w-12 h-12 text-slate-400" />
            </div>
            <h2 className="text-xl font-semibold text-slate-700">Nenhum dado de implantação</h2>
            <p className="text-slate-500 mt-2 mb-6 text-center max-w-md px-6">Arraste seu arquivo CSV de implantação aqui ou use o botão de importação</p>
            <button 
              onClick={() => {
                const sample = `DATA INICIO,AÇÃO,OPM,LOCAL,PRAZO,STATUS,DATA TERMINO,DIAS RESTAN,PROGRES,PUBLICAÇÃO,OBSERVAÇÕES,RESPONSAVEL,TELEFONE,NÚMERO DO PROCESSO
01/01/2026,CRIAÇÃO DA 42° BPM,42° BPM,Rua Doutor B,38 dias,EM ANDAMENTO,08/05/2026,16,87.4%,bol pm 123,SEI XXXXX,Cap. Silva,21 99999-9999,SEI-012345/2026
18/04/2026,CRIAÇÃO DO 1° BPRv,CPTRAN,Rua Mackenzie,30 dias,ATRASADO,21/04/2026,-1,100%,bol pm 456,SEI XXXXX,Ten. Souza,21 88888-8888,SEI-678910/2026
19/04/2026,CRIAÇÃO DO 8° CPA,8° CPA,Avenida Henric,40 dias,CRÍTICO,22/04/2026,0,100%,bol pm 789,SEI XXXXX,Sgt. Oliveira,21 77777-7777,SEI-111213/2026
05/04/2026,CRIAÇÃO DA 3ª CIPM,3ª CIPM,Rua Siqueira C,40 dias,NORMAL,23/04/2026,1,94.4%,bol pm 000,SEI XXXXX,Cabo Santos,21 66666-6666,SEI-141516/2026`;
                setData(parseAdminCSV(sample));
              }}
              className="text-brand-navy font-bold hover:underline uppercase text-xs tracking-widest"
            >
              Carregar dados de exemplo
            </button>
          </div>
        ) : (
          <>
            {/* Main Metrics Section - Project Management Style */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-white rounded-2xl p-4 border-b-4 border-b-brand-navy shadow-sm transition-all hover:shadow-md">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 text-center">Total</p>
                <p className="text-3xl font-black text-slate-900 text-center">{stats.total}</p>
                <div className="mt-2 text-[10px] bg-slate-50 text-slate-500 font-bold py-1 rounded-full text-center">Eventos</div>
              </div>

              <div className="bg-white rounded-2xl p-4 border-b-4 border-b-red-500 shadow-sm transition-all hover:shadow-md">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 text-center">Atrasados</p>
                <p className="text-3xl font-black text-red-600 text-center">{stats.health.atrasado}</p>
                <div className="mt-2 text-[10px] bg-red-50 text-red-600 font-bold py-1 rounded-full text-center">Ação Necessária</div>
              </div>

              <div className="bg-white rounded-2xl p-4 border-b-4 border-b-orange-500 shadow-sm transition-all hover:shadow-md">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 text-center">Críticos</p>
                <p className="text-3xl font-black text-orange-600 text-center">{stats.health.critico}</p>
                <div className="mt-2 text-[10px] bg-orange-50 text-orange-600 font-bold py-1 rounded-full text-center">Urgente</div>
              </div>

              <div className="bg-white rounded-2xl p-4 border-b-4 border-b-amber-500 shadow-sm transition-all hover:shadow-md">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 text-center">Atenção</p>
                <p className="text-3xl font-black text-amber-600 text-center">{stats.health.atencao}</p>
                <div className="mt-2 text-[10px] bg-amber-50 text-amber-600 font-bold py-1 rounded-full text-center">Monitorando</div>
              </div>

              <div className="bg-white rounded-2xl p-4 border-b-4 border-b-sky-400 shadow-sm transition-all hover:shadow-md">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 text-center">Normal</p>
                <p className="text-3xl font-black text-sky-600 text-center">{stats.health.normal + stats.health.concluido}</p>
                <div className="mt-2 text-[10px] bg-sky-50 text-sky-600 font-bold py-1 rounded-full text-center">Em Dia</div>
              </div>
            </div>

            {/* Mission Accomplished Highlight */}
            {stats.accomplished > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-r from-sky-400 to-sky-600 rounded-3xl p-6 text-white shadow-xl shadow-sky-400/30 relative overflow-hidden group border border-sky-300/30"
              >
                <div className="absolute top-0 right-0 p-8 opacity-10 transition-transform group-hover:scale-150 duration-700">
                  <CheckCircle2 className="w-32 h-32" />
                </div>
                <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-5">
                    <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-md shadow-[0_0_15px_rgba(255,255,255,0.3)]">
                      <Zap className="w-8 h-8 text-yellow-300 fill-yellow-300" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black uppercase tracking-tight drop-shadow-sm">Evento Concluído</h3>
                      <p className="text-sky-50 font-bold text-sm uppercase tracking-widest">
                        {stats.accomplished} {stats.accomplished === 1 ? 'item atingiu' : 'itens atingiram'} 100% de execução física.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-white/10 px-6 py-3 rounded-2xl backdrop-blur-md border border-white/20 shadow-inner">
                    <CheckCircle className="w-5 h-5 text-sky-200" />
                    <span className="text-xs font-black uppercase tracking-widest">Ciclo Encerrado</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card p-6 min-h-[450px] flex flex-col relative">
                <div className="mb-6">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-brand-navy" />
                    Distribuição por Saúde do Processo
                  </h4>
                  <p className="text-[9px] text-slate-400 font-bold uppercase mt-1">Status baseado na coluna de Alerta da Planilha</p>
                </div>
                
                <div className="flex-1 w-full flex items-center justify-center relative">
                  {/* Central Text for Donut */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mb-10">
                    <span className="text-4xl font-black text-brand-navy">{stats.avgProgress}%</span>
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Progresso Médio</span>
                  </div>

                  <ResponsiveContainer width="100%" height={320}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Normais', value: stats.health.normal + stats.health.concluido, color: '#10b981' },
                          { name: 'Atrasados', value: stats.health.atrasado, color: '#f97316' },
                          { name: 'Críticos', value: stats.health.critico, color: '#ef4444' },
                          { name: 'Atenção', value: stats.health.atencao, color: '#f59e0b' }
                        ].filter(d => d.value > 0)}
                        cx="50%"
                        cy="45%"
                        innerRadius={85}
                        outerRadius={115}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {[
                          { color: '#10b981' },
                          { color: '#f97316' },
                          { color: '#ef4444' },
                          { color: '#f59e0b' }
                        ].map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        itemStyle={{ fontWeight: '800', fontSize: '12px' }}
                      />
                      <Legend 
                        layout="horizontal" 
                        verticalAlign="bottom" 
                        align="center"
                        iconType="circle"
                        formatter={(value) => <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">{value}</span>}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card p-6 min-h-[450px] flex flex-col">
                <div className="mb-6">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Zap className="w-4 h-4 text-orange-500" />
                    Performance de Entrega por OPM
                  </h4>
                  <p className="text-[9px] text-slate-400 font-bold uppercase mt-1">Média percentual de progresso por Unidade</p>
                </div>

                <div className="flex-1 w-full">
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart
                      layout="vertical"
                      data={stats.opmProgressData}
                      margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                      <XAxis type="number" domain={[0, 100]} hide />
                      <YAxis 
                        dataKey="name" 
                        type="category" 
                        fontSize={9} 
                        fontWeight="black" 
                        axisLine={false} 
                        tickLine={false}
                        width={100}
                        tick={{ fill: '#475569' }}
                      />
                      <Tooltip 
                        cursor={{ fill: '#f8fafc' }}
                        formatter={(value) => [`${value}%`, 'Tempo Decorrido:']}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Bar 
                        dataKey="avgProgress" 
                        radius={[0, 4, 4, 0]}
                        barSize={20}
                      >
                        {stats.opmProgressData.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={entry.avgProgress >= 90 ? '#10b981' : entry.avgProgress >= 50 ? '#1e293b' : '#f97316'} 
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 md:p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex flex-wrap items-center gap-4">
                {/* Status Toggle Tabs */}
                <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 w-full sm:w-auto">
                  <button 
                    onClick={() => setStatusFilter('all')}
                    className={cn(
                      "flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                      statusFilter === 'all' ? "bg-white text-brand-navy shadow-sm" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                    Todos
                  </button>
                  <button 
                    onClick={() => setStatusFilter('pending')}
                    className={cn(
                      "flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                      statusFilter === 'pending' ? "bg-white text-orange-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                    Pendentes
                  </button>
                  <button 
                    onClick={() => setStatusFilter('completed')}
                    className={cn(
                      "flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                      statusFilter === 'completed' ? "bg-white text-sky-500 shadow-sm" : "text-slate-400 hover:text-slate-600"
                    )}
                  >
                    Concluídos
                  </button>
                </div>

                {/* Search Input */}
                <div className="relative flex-1 min-w-[280px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Buscar local ou observações..." 
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-navy/10 transition-all text-sm"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                {/* OPM Multi-Select Dropdown */}
                <div className="relative w-full sm:w-auto sm:min-w-[220px]">
                  <button 
                    onClick={() => setActiveDropdown(activeDropdown === 'opm' ? null : 'opm')}
                    className={cn(
                      "w-full flex items-center justify-between px-4 py-2.5 rounded-xl border transition-all text-sm font-bold",
                      selectedOpms.length > 0 ? "bg-brand-navy border-brand-navy text-white shadow-md shadow-brand-navy/10" : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                    )}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Shield className="w-4 h-4 shrink-0" />
                      <span className="truncate">
                        {selectedOpms.length === 0 ? "Filtrar por OPM" : 
                         selectedOpms.length === 1 ? selectedOpms[0] : 
                         `${selectedOpms.length} OPMs`}
                      </span>
                    </div>
                    <RefreshCw className={cn("w-3 h-3 transition-transform ml-2", activeDropdown === 'opm' ? "rotate-180" : "")} />
                  </button>

                  <AnimatePresence>
                    {activeDropdown === 'opm' && (
                      <>
                        <div className="fixed inset-0 z-[110]" onClick={() => setActiveDropdown(null)} />
                        <motion.div 
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute top-full left-0 right-0 sm:min-w-[280px] mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 z-[120] overflow-hidden flex flex-col max-h-80"
                        >
                          <div className="p-3 border-b border-slate-50">
                            <div className="relative">
                              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                              <input 
                                type="text" 
                                placeholder="Procurar OPM..." 
                                className="w-full pl-9 pr-3 py-2 bg-slate-50 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-brand-navy/10"
                                value={opmSearch}
                                onChange={(e) => setOpmSearch(e.target.value)}
                                autoFocus
                              />
                            </div>
                          </div>
                          <div className="overflow-y-auto p-2 space-y-1 custom-scrollbar">
                            <button 
                              onClick={() => setSelectedOpms([])}
                              className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-brand-navy hover:bg-slate-50 transition-colors"
                            >
                              Limpar Seleção
                            </button>
                            {allOpms
                              .filter(opm => opm.toLowerCase().includes(opmSearch.toLowerCase()))
                              .map(opm => (
                                <button
                                  key={opm}
                                  onClick={() => {
                                    setSelectedOpms(prev => 
                                      prev.includes(opm) ? prev.filter(o => o !== opm) : [...prev, opm]
                                    );
                                  }}
                                  className={cn(
                                    "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition-all",
                                    selectedOpms.includes(opm) ? "bg-brand-navy/5 text-brand-navy font-bold" : "text-slate-600 hover:bg-slate-50"
                                  )}
                                >
                                  <div className={cn(
                                    "w-4 h-4 rounded border flex items-center justify-center transition-all",
                                    selectedOpms.includes(opm) ? "bg-brand-navy border-brand-navy" : "border-slate-300 bg-white"
                                  )}>
                                    {selectedOpms.includes(opm) && <CheckCircle2 className="w-3 h-3 text-white" />}
                                  </div>
                                  {opm}
                                </button>
                              ))}
                          </div>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>

                {/* Action Multi-Select Dropdown */}
                <div className="relative w-full sm:w-auto sm:min-w-[220px]">
                  <button 
                    onClick={() => setActiveDropdown(activeDropdown === 'action' ? null : 'action')}
                    className={cn(
                      "w-full flex items-center justify-between px-4 py-2.5 rounded-xl border transition-all text-sm font-bold",
                      selectedActions.length > 0 ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/10" : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                    )}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileText className="w-4 h-4 shrink-0" />
                      <span className="truncate">
                        {selectedActions.length === 0 ? "Filtrar por Ação" : 
                         selectedActions.length === 1 ? selectedActions[0] : 
                         `${selectedActions.length} Ações`}
                      </span>
                    </div>
                    <RefreshCw className={cn("w-3 h-3 transition-transform ml-2", activeDropdown === 'action' ? "rotate-180" : "")} />
                  </button>

                  <AnimatePresence>
                    {activeDropdown === 'action' && (
                      <>
                        <div className="fixed inset-0 z-[110]" onClick={() => setActiveDropdown(null)} />
                        <motion.div 
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute top-full left-0 right-0 sm:min-w-[280px] mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 z-[120] overflow-hidden flex flex-col max-h-80"
                        >
                          <div className="p-3 border-b border-slate-50">
                            <div className="relative">
                              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                              <input 
                                type="text" 
                                placeholder="Procurar Ação..." 
                                className="w-full pl-9 pr-3 py-2 bg-slate-50 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-600/10"
                                value={actionSearch}
                                onChange={(e) => setActionSearch(e.target.value)}
                                autoFocus
                              />
                            </div>
                          </div>
                          <div className="overflow-y-auto p-2 space-y-1 custom-scrollbar">
                            <button 
                              onClick={() => setSelectedActions([])}
                              className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-indigo-600 hover:bg-slate-50 transition-colors"
                            >
                              Limpar Seleção
                            </button>
                            {allActions
                              .filter(action => action.toLowerCase().includes(actionSearch.toLowerCase()))
                              .map(action => (
                                <button
                                  key={`action-filter-${action}`}
                                  onClick={() => {
                                    setSelectedActions(prev => 
                                      prev.includes(action) ? prev.filter(a => a !== action) : [...prev, action]
                                    );
                                  }}
                                  className={cn(
                                    "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition-all",
                                    selectedActions.includes(action) ? "bg-indigo-50 text-indigo-600 font-bold" : "text-slate-600 hover:bg-slate-50"
                                  )}
                                >
                                  <div className={cn(
                                    "w-4 h-4 rounded border flex items-center justify-center transition-all",
                                    selectedActions.includes(action) ? "bg-indigo-600 border-indigo-600" : "border-slate-300 bg-white"
                                  )}>
                                    {selectedActions.includes(action) && <CheckCircle2 className="w-3 h-3 text-white" />}
                                  </div>
                                  {action}
                                </button>
                              ))}
                          </div>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 ml-auto">
                  <button 
                    onClick={() => {
                      setSelectedOpms([]);
                      setSelectedActions([]);
                      setSearchTerm('');
                    }}
                    className="px-4 py-2.5 text-slate-500 hover:text-red-600 font-bold text-xs uppercase tracking-widest transition-all flex items-center gap-2"
                  >
                    <X className="w-3.5 h-3.5" />
                    Limpar
                  </button>
                  <button 
                    onClick={exportPDF}
                    className="px-6 py-2.5 bg-brand-navy text-white rounded-xl font-bold hover:bg-slate-800 transition-all flex items-center gap-2 shadow-lg shadow-brand-navy/20 text-sm whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    Exportar PDF
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card p-6">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Shield className="w-3 h-3" />
                  Ranking de OPMs (Top 5)
                </h4>
                <div className="space-y-3">
                  {Object.entries(
                    filteredData.reduce((acc, curr) => {
                      acc[curr.opm] = (acc[curr.opm] || 0) + 1;
                      return acc;
                    }, {} as Record<string, number>)
                  )
                    .sort((a, b) => (b[1] as number) - (a[1] as number))
                    .slice(0, 5)
                    .map(([opm, count], idx) => (
                      <div key={`ranking-opm-${opm}-${idx}`} className="flex items-center gap-3">
                        <span className="text-xs font-black text-slate-300 w-4">{idx + 1}.</span>
                        <div className="flex-1">
                          <div className="flex justify-between mb-1">
                            <span className="text-xs font-bold text-slate-700">{opm}</span>
                            <span className="text-xs font-black text-brand-navy">{count}</span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${((count as number) / (stats.total || 1)) * 100}%` }}
                              className="bg-brand-navy h-full rounded-full"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  {filteredData.length === 0 && <p className="text-xs text-slate-400 italic">Sem dados para exibir</p>}
                </div>
              </div>

              <div className="card p-6">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <FileText className="w-3 h-3" />
                  Ranking de Ações (Top 5)
                </h4>
                <div className="space-y-3">
                  {Object.entries(
                    filteredData.reduce((acc, curr) => {
                      acc[curr.action] = (acc[curr.action] || 0) + 1;
                      return acc;
                    }, {} as Record<string, number>)
                  )
                    .sort((a, b) => (b[1] as number) - (a[1] as number))
                    .slice(0, 5)
                    .map(([action, count], idx) => (
                      <div key={`ranking-action-${action}-${idx}`} className="flex items-center gap-3">
                        <span className="text-xs font-black text-slate-300 w-4">{idx + 1}.</span>
                        <div className="flex-1">
                          <div className="flex justify-between mb-1">
                            <span className="text-xs font-bold text-slate-700 truncate max-w-[200px]">{action}</span>
                            <span className="text-xs font-black text-indigo-600">{count}</span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${((count as number) / (stats.total || 1)) * 100}%` }}
                              className="bg-indigo-500 h-full rounded-full"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  {filteredData.length === 0 && <p className="text-xs text-slate-400 italic">Sem dados para exibir</p>}
                </div>
              </div>
            </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto overflow-y-auto max-h-[600px] custom-scrollbar">
            <table className="w-full text-left border-collapse min-w-[900px] sticky-header">
              <thead className="sticky top-0 z-20">
                <tr className="bg-slate-50 border-b border-slate-100 shadow-sm">
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest w-48">Ação</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest w-32">OPM</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest w-32">Local</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest w-28">Status</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest w-28">Alerta</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest w-24">Restam</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Progresso</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center w-20">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredData.length > 0 ? (
                  filteredData.map((item) => (
                    <tr 
                      key={item.id} 
                      onClick={() => setSelectedItem(item)}
                      className="hover:bg-slate-50 transition-colors group cursor-pointer"
                    >
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-brand-navy uppercase">{item.action}</span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {isValid(item.startDate) ? format(item.startDate, 'dd/MM/yyyy') : '-'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Shield className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-sm text-slate-600 font-medium">{item.opm}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-sm text-slate-600 truncate max-w-[120px]">{item.location || '-'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <span className={cn(
                            "px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider whitespace-nowrap border block text-center",
                            (item.status?.toLowerCase().includes('concluí') || item.status?.toLowerCase().includes('finalizado')) ? "bg-sky-50 text-sky-600 border-sky-100" :
                            "bg-slate-100 text-slate-600 border-slate-200"
                          )}>
                            {item.status || 'N/A'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <span className={cn(
                            "px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider whitespace-nowrap border block text-center shadow-sm",
                            (item.alert?.toLowerCase().includes('crit') || item.alert?.toLowerCase().includes('urgente')) ? "bg-red-500 text-white border-red-600 animate-pulse" :
                            item.alert?.toLowerCase().includes('atras') ? "bg-orange-500 text-white border-orange-600" :
                            item.alert?.toLowerCase().includes('aten') ? "bg-amber-500 text-white border-amber-600" :
                            item.alert?.toLowerCase().includes('norm') ? "bg-sky-400 text-white border-sky-500" :
                            "bg-slate-50 text-slate-400 border-slate-100"
                          )}>
                            {item.alert || 'NORMAL'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span className={cn(
                            "text-sm font-bold",
                            (item.daysRemaining !== undefined && item.daysRemaining < 0) ? "text-red-500" : "text-slate-600"
                          )}>
                            {(() => {
                              const isConcluido = (item.status?.toLowerCase().includes('conclu') || item.status?.toLowerCase().includes('final'));
                              if (isConcluido) {
                                return item.daysRemaining !== undefined && item.daysRemaining < 0 ? "Atrasado" : "No Prazo";
                              }
                              return item.daysRemaining !== undefined ? `${item.daysRemaining}d` : '-';
                            })()}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 min-w-[80px] h-2 bg-slate-100 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${item.progress || 0}%` }}
                              className={cn(
                                "h-full rounded-full",
                                (item.progress || 0) >= 100 ? "bg-sky-400" :
                                (item.status?.toLowerCase().includes('crítico') || item.status?.toLowerCase().includes('atrasado')) ? "bg-red-500" :
                                "bg-brand-navy"
                              )}
                            />
                          </div>
                          <span className="text-xs font-black text-slate-500">{item.progress !== undefined ? `${item.progress}%` : '-'}</span>
                          
                          {/* Mission Accomplished Badge */}
                          {(item.progress || 0) >= 100 && (item.status?.toLowerCase().includes('conclu') || item.status?.toLowerCase().includes('final')) && (
                            <div className={cn(
                              "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black text-white border shadow-sm",
                              (item.daysRemaining !== undefined && item.daysRemaining < 0) 
                              ? "bg-sky-600 border-sky-400" 
                              : "bg-sky-400 border-sky-300 shadow-[0_0_10px_rgba(56,189,248,0.5)]"
                            )}>
                              <CheckCircle2 className="w-2.5 h-2.5" /> 
                              {(item.daysRemaining !== undefined && item.daysRemaining < 0) ? "CONCLUÍDO (COM ATRASO)" : "CONCLUÍDO"}
                            </div>
                          )}

                          {/* Alert indicator like the image */}
                          {(item.status?.toLowerCase().includes('atrasado') || item.status?.toLowerCase().includes('crítico') || (item.daysRemaining !== undefined && item.daysRemaining < 0)) && (
                            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-red-50 text-[8px] font-black text-red-600 border border-red-100 animate-pulse">
                              <AlertCircle className="w-2.5 h-2.5" /> ALERTA
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="p-2 text-slate-300 group-hover:text-brand-navy transition-colors">
                          <Info className="w-4 h-4" />
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <div className="p-4 bg-slate-50 rounded-full">
                          <Search className="w-8 h-8 text-slate-300" />
                        </div>
                        <p className="text-slate-400 font-medium">Nenhum registro encontrado</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
          </>
        )}
      </main>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedItem && (
          <div 
            className="fixed inset-0 z-[300] flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setSelectedItem(null)}
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-hidden flex flex-col"
            >
              <div className="bg-brand-navy p-4 sm:p-6 text-white flex justify-between items-center shrink-0">
                <div className="flex items-center gap-3">
                  <div className="bg-white/10 p-1.5 sm:p-2 rounded-lg">
                    <FileText className="w-4 h-4 sm:w-5 h-5" />
                  </div>
                  <h3 className="text-sm sm:text-lg font-black uppercase tracking-tight">Detalhes do Registro</h3>
                </div>
                <button 
                  onClick={() => setSelectedItem(null)}
                  className="p-1.5 sm:p-2 hover:bg-white/10 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-5 sm:p-8 space-y-6 sm:space-y-8 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Ação / Tema</p>
                      <p className="text-lg font-bold text-brand-navy uppercase leading-tight">{selectedItem.action}</p>
                    </div>
                    {selectedItem.processNumber && (
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Número do Processo</p>
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-brand-navy" />
                          <p className="text-sm font-bold text-brand-navy">{selectedItem.processNumber}</p>
                        </div>
                      </div>
                    )}
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Unidade (OPM)</p>
                      <div className="flex items-center gap-2">
                        <Shield className="w-4 h-4 text-slate-400" />
                        <p className="text-sm font-bold text-slate-700">{selectedItem.opm}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Localização</p>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        <p className="text-sm font-bold text-slate-700">{selectedItem.location}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Data Início</p>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          <p className="text-sm font-bold text-slate-700">
                            {isValid(selectedItem.startDate) ? format(selectedItem.startDate, 'dd/MM/yyyy') : '-'}
                          </p>
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Data Término</p>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-sky-400" />
                          <p className="text-sm font-bold text-slate-700">
                            {selectedItem.endDate && isValid(selectedItem.endDate) ? format(selectedItem.endDate, 'dd/MM/yyyy') : 'Em andamento'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Prazo</p>
                        <p className="text-sm font-bold text-slate-700">{selectedItem.deadline || '-'}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Restam</p>
                        <p className={cn(
                          "text-sm font-bold",
                          (selectedItem.daysRemaining !== undefined && selectedItem.daysRemaining < 0) ? "text-red-500" : "text-slate-700"
                        )}>
                          {selectedItem.daysRemaining !== undefined ? `${selectedItem.daysRemaining} dias` : '-'}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Progresso do Evento</p>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-sky-400 rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(56,189,248,0.6)]" 
                            style={{ width: `${selectedItem.progress || 0}%` }}
                          />
                        </div>
                        <span className="text-sm font-black text-brand-navy">{selectedItem.progress || 0}%</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Status</p>
                        <span className={cn(
                          "px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider border",
                          (selectedItem.status?.toLowerCase().includes('concluí') || selectedItem.status?.toLowerCase().includes('finalizado') || selectedItem.status?.toUpperCase() === 'NORMAL') ? "bg-sky-100 text-sky-700 border-sky-200" :
                          (selectedItem.status?.toLowerCase().includes('andamento') || selectedItem.status?.toLowerCase().includes('concluído')) ? "bg-sky-100 text-sky-700 border-sky-200" :
                          (selectedItem.status?.toLowerCase().includes('atrasado') || selectedItem.status?.toUpperCase() === 'ATRASADO' || selectedItem.status?.toLowerCase().includes('urgente') || selectedItem.status?.toUpperCase() === 'CRÍTICO') ? "bg-red-100 text-red-700 border-red-200" :
                          "bg-slate-100 text-slate-600 border-slate-200"
                        )}>
                          {selectedItem.status || 'N/A'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Responsável</p>
                      <p className="text-sm font-bold text-slate-700">
                        {selectedItem.responsible || '-'} {selectedItem.phone ? `(${selectedItem.phone})` : ''}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Observações e Publicação</p>
                  <p className="text-sm text-slate-600 leading-relaxed italic mb-4">
                    {selectedItem.observations || 'Nenhuma observação registrada.'}
                  </p>
                  {selectedItem.publication && (
                    <div className="flex items-center gap-2 pt-4 border-t border-slate-200">
                      <Link className="w-4 h-4 text-brand-navy" />
                      <span className="text-xs font-bold text-brand-navy uppercase tracking-wider">Publicação: {selectedItem.publication}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 sm:p-6 border-t border-slate-100 bg-slate-50 flex justify-end">
                <button 
                  onClick={() => setSelectedItem(null)}
                  className="w-full sm:w-auto px-8 py-3 bg-brand-navy text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg shadow-brand-navy/20"
                >
                  Fechar Detalhes
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
