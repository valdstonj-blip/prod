import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, LineChart, Line, AreaChart, Area
} from 'recharts';
import { 
  LayoutDashboard, CheckCircle2, FileText, 
  TrendingUp, Download, Upload, Filter, Search, ChevronRight, ChevronDown,
  ChevronLeft, ArrowUpRight, ArrowDownRight, Minus, Link, RefreshCw,
  Play, Pause, Calendar, Shield, ListCollapse, Layers, Clock, Network,
  AlertCircle, HelpCircle, Settings, MapPin, Map, User, BarChart2, Info, Maximize2, Minimize2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, parse, isValid } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import { TaskData } from '../types';
import { parseCSV } from '../lib/csvParser';
import { cn } from '../lib/utils';
import InteractiveMiniMap from './InteractiveMiniMap';
import SemesterProductionPanel from './SemesterProductionPanel';

// Cohesive Operating Slate Color Swatches
const THEME_COLORS = [
  '#0F172A', // Charcoal Dark
  '#0EA5E9', // Sky Accent
  '#00C27E', // Emerald Success
  '#F43F5E', // Rose Alert
  '#8B5CF6', // Violent Violet
  '#F59E0B', // Amber
  '#1E293B', // Navy Darker
];

// Default Spreadsheet URLs per Option
const DEFAULT_URLS = {
  anuario: 'https://docs.google.com/spreadsheets/d/1lANxU3KtiJSEL0cP_KKRRpR8ln_4WthswXu_giUpkRY/edit?gid=1295322560',
  apreensao: 'https://docs.google.com/spreadsheets/d/1lANxU3KtiJSEL0cP_KKRRpR8ln_4WthswXu_giUpkRY/edit?gid=1960735619',
  ebrat: 'https://docs.google.com/spreadsheets/d/1lANxU3KtiJSEL0cP_KKRRpR8ln_4WthswXu_giUpkRY/edit?gid=726967251',
  implantacao: 'https://docs.google.com/spreadsheets/d/1lANxU3KtiJSEL0cP_KKRRpR8ln_4WthswXu_giUpkRY/edit?gid=2102157056#gid=2102157056'
};

const TAB_TITLES = {
  anuario: 'Controle SsPD',
  apreensao: 'Apreensão de Fuzil',
  ebrat: 'EBRAT',
  implantacao: 'Implantação de OPM'
};

// Return robust, realistic localized pre-parsed Brazilian policing mock operations data so the dashboard never renders blank or loading
export function getFallbackSampleData(tab: 'anuario' | 'apreensao' | 'ebrat' | 'implantacao'): TaskData[] {
  const sampleAnuario: TaskData[] = [
    {
      id: "ANU-01",
      date: new Date(2026, 5, 1),
      type: "DIRETRIZES",
      status: "1º SEM",
      description: "Diretriz de Emprego de Tropa Integrada de Prontidão Tática de SubSec PM3",
      quantity: 5,
      isBrat: false,
      docRef: "DR-012/2026",
      unidade: "PM3/EMG",
      horario: "08:00 - 18:00",
      local: "Setores Estratégicos",
      detalhes: "Instruções específicas para grandes eventos e policiamento especializado",
      composicao: "04 Equipes Táticas / Cobertura Integrada",
    },
    {
      id: "ANU-02",
      date: new Date(2026, 5, 2),
      type: "INSTRUÇÕES NORMATIVAS",
      status: "1º SEM",
      description: "Atualização da Instrução Normativa nº 45/2026 - Controle de SsPD",
      quantity: 3,
      isBrat: false,
      docRef: "IN-045/2026",
      unidade: "PM3/EMG",
      horario: "Integral",
      local: "Geral PM-3",
      detalhes: "Normatização de trâmite de documentos táticos especiais",
      composicao: "Corpo Técnico de Processos SsPD",
    },
    {
      id: "ANU-03",
      date: new Date(2026, 5, 3),
      type: "PARECER FAVORÁVEL",
      status: "1º SEM",
      description: "Parecer Técnico de Viabilidade - Ampliação do Efetivo de Patrulha Recorrente",
      quantity: 8,
      isBrat: false,
      docRef: "PF-089/2026",
      unidade: "PM3/EMG",
      horario: "Admin",
      local: "SubSec PM3",
      detalhes: "Aprovação de ampliação de vagas em cursos de operações especiais",
      composicao: "Apreciação Técnico-Financeira",
    },
    {
      id: "ANU-04",
      date: new Date(2026, 5, 4),
      type: "MENSAGEM SEI",
      status: "1º SEM",
      description: "Aviso de Cooperação nº 311/2026 - Envio de Forças de Choque Operacionais",
      quantity: 12,
      isBrat: false,
      docRef: "MSG-SEI-311",
      unidade: "EMG",
      horario: "Imediato",
      local: "Região Metropolitana",
      detalhes: "Despacho operacional determinando reforço de segurança integrado",
      composicao: "12 Equipes Força Tática",
    },
    {
      id: "ANU-05",
      date: new Date(2026, 5, 5),
      type: "NORMAS REGULAMENTADORAS",
      status: "1º SEM",
      description: "Diretrizes de Operações Especiais em áreas de alta criminalidade de SsPD",
      quantity: 6,
      isBrat: false,
      docRef: "NR-08/2026",
      unidade: "PM3",
      horario: "24h rotativo",
      local: "Diversas OPMs",
      detalhes: "Uso defensivo de armas e blindagem em patrulhas externas",
      composicao: "Norma Técnica 14/2026",
    }
  ];

  const sampleApreensao: TaskData[] = [
    {
      id: "APR-2026-001",
      date: new Date(2026, 0, 10), // Jan 2026
      type: "FUZIL 5.56 AR-15",
      status: "CONCLUÍDO",
      description: "Apreensão de fuzil Colt calibre 5.56 com numeração suprimida pela guarnição",
      quantity: 1,
      isBrat: false,
      docRef: "RO-1025/2026",
      unidade: "BOPE",
      horario: "22:15",
      local: "Zona Norte",
      detalhes: "Ocorrência com confronto tático e apreensão de fuzil da plataforma AR-15",
      composicao: "Corpo de Choque Especial",
      rawRow: {
        "Processo": "SEI-00123/2026",
        "R.O.": "RO-1025/2026",
        "Laudo": "LAUDO-101/2026",
        "Mês": "Janeiro",
        "Ano": "2026",
        "OPM": "BOPE",
        "CPA": "CPA-1",
        "Nº de PM": "5",
        "Nº de Arma": "Colt 5.56 AR-15 Nº 459102",
        "Observação Detalhes": "Apreensão realizada pela equipe de Operações Especiais na incursão tática do Setor Norte."
      }
    },
    {
      id: "APR-2026-002",
      date: new Date(2026, 1, 15), // Feb 2026
      type: "FUZIL 7.62 FAL",
      status: "CONCLUÍDO",
      description: "Fuzil FAL localizado em esconderijo durante policiamento preventivo",
      quantity: 1,
      isBrat: false,
      docRef: "RO-2031/2026",
      unidade: "CHOQUE",
      horario: "14:20",
      local: "Zona Leste",
      detalhes: "Fuzil automático de calibre restrito localizado sob o assoalho de residência abandonada",
      rawRow: {
        "Processo": "SEI-00456/2026",
        "R.O.": "RO-2031/2026",
        "Laudo": "LAUDO-204/2026",
        "Mês": "Fevereiro",
        "Ano": "2026",
        "OPM": "CHOQUE",
        "CPA": "CPA-1",
        "Nº de PM": "4",
        "Nº de Arma": "Imbel 7.62 FAL Nº 88273",
        "Observação Detalhes": "Armamento em excelente estado de conservação, municiado com 20 cartuchos intactos."
      }
    },
    {
      id: "APR-2026-003",
      date: new Date(2026, 2, 22), // Mar 2026
      type: "FUZIL AK-47",
      status: "EM ANDAMENTO",
      description: "Apreensão de fuzil AK-47 calibre 7.62 durante cerco policial",
      quantity: 1,
      isBrat: false,
      docRef: "RO-3042/2026",
      unidade: "4º BPM",
      horario: "03:40",
      local: "Zona Sul",
      detalhes: "AK-47 de alto poder de fogo capturado com carregador caracol após fuga de veículo",
      rawRow: {
        "Processo": "SEI-00789/2026",
        "R.O.": "RO-3042/2026",
        "Laudo": "LAUDO-308/2026",
        "Mês": "Março",
        "Ano": "2026",
        "OPM": "4º BPM",
        "CPA": "CPA-2",
        "Nº de PM": "3",
        "Nº de Arma": "AK-47 7.62x39 Nº RU-99120",
        "Observação Detalhes": "Ação desencadeada por denúncia anônima sobre transporte de material ilícito."
      }
    },
    {
      id: "APR-2026-004",
      date: new Date(2026, 3, 5), // Apr 2026
      type: "FUZIL 5.56 AR-15",
      status: "CONCLUÍDO",
      description: "Apreensão de fuzil calibre 5.56 plataforma AR-15",
      quantity: 1,
      isBrat: false,
      docRef: "RO-4099/2026",
      unidade: "9º BPM",
      horario: "19:05",
      local: "Zona Oeste",
      detalhes: "Incursão tática que culminou na prisão de infrator portando arma de grande porte",
      rawRow: {
        "Processo": "SEI-01011/2026",
        "R.O.": "RO-4099/2026",
        "Laudo": "LAUDO-412/2026",
        "Mês": "Abril",
        "Ano": "2026",
        "OPM": "9º BPM",
        "CPA": "CPA-2",
        "Nº de PM": "6",
        "Nº de Arma": "Bushmaster 5.56 Nº 331002",
        "Observação Detalhes": "Equipe de Força Tática em patrulhamento preventivo em área identificada pelo serviço de inteligência."
      }
    },
    {
      id: "APR-2026-005",
      date: new Date(2026, 4, 18), // May 2026
      type: "FUZIL 7.62 FAL",
      status: "EM COMPLEMENTAÇÃO",
      description: "Fuzil FAL apreendido em ponto de bloqueio na rodovia de acesso",
      quantity: 1,
      isBrat: false,
      docRef: "RO-5122/2026",
      unidade: "BOPE",
      horario: "11:50",
      local: "Metropolitana",
      detalhes: "Bloqueio do BOPE interceptou veículo portando fuzil de calibre restrito na mala",
      rawRow: {
        "Processo": "SEI-01415/2026",
        "R.O.": "RO-5122/2026",
        "Laudo": "LAUDO-516/2026",
        "Mês": "Maio",
        "Ano": "2026",
        "OPM": "BOPE",
        "CPA": "CPA-3",
        "Nº de PM": "5",
        "Nº de Arma": "FAL Imbel 7.62 Nº M-10255",
        "Observação Detalhes": "Infrator confessou que a arma seria entregue no centro urbano. Flagrante flagrado."
      }
    },
    {
      id: "APR-2026-006",
      date: new Date(2026, 5, 29), // Jun 2026
      type: "FUZIL AK-47",
      status: "CONCLUÍDO",
      description: "Apreensão de fuzil AK-47 em operação planejada",
      quantity: 1,
      isBrat: false,
      docRef: "RO-6211/2026",
      unidade: "15º BPM",
      horario: "06:10",
      local: "Setor Sul",
      detalhes: "Cumprimento de mandado de busca e apreensão pelas equipes ordinárias e táticas",
      rawRow: {
        "Processo": "SEI-01718/2026",
        "R.O.": "RO-6211/2026",
        "Laudo": "LAUDO-622/2026",
        "Mês": "Junho",
        "Ano": "2026",
        "OPM": "15º BPM",
        "CPA": "CPA-3",
        "Nº de PM": "4",
        "Nº de Arma": "AK-47 Norinco 7.62 Nº 28816",
        "Observação Detalhes": "Inquérito policial em andamento para identificar a cadeia de suprimento de armamento pesado."
      }
    }
  ];

  const sampleEbrat: TaskData[] = [
    {
      id: "EBR-01",
      date: new Date(2026, 0, 15), // January 2026
      type: "INSTRUÇÃO OPERACIONAL",
      status: "1º SEM",
      description: "Curso de Multiplicador EBRAT em Doutrina de Patrulhamento Urbano",
      quantity: 5,
      isBrat: true,
      docRef: "EBR-2026-001",
      unidade: "EBRAT/PM3",
      horario: "08:00 - 18:00",
      local: "Academia de Polícia Militar",
      detalhes: "Capacitação tática de oficiais e sargentos na doutrina de policiamento preventivo",
      composicao: "04 Instrutores Seniores / 35 Alunos",
    },
    {
      id: "EBR-02",
      date: new Date(2026, 1, 10), // February 2026
      type: "AVALIAÇÃO DE RISCO",
      status: "1º SEM",
      description: "Laudo Técnico e Levantamento EBRAT de Riscos Estruturais",
      quantity: 3,
      isBrat: true,
      docRef: "EBR-2026-002",
      unidade: "EBRAT/PM3",
      horario: "Comercial",
      local: "Sede Comando Geral",
      detalhes: "Análise técnica de vulnerabilidades e proposta de correção em pontos sensíveis das instalações",
      composicao: "Corpo Técnico de Engenharia Operacional",
    },
    {
      id: "EBR-03",
      date: new Date(2026, 2, 8), // March 2026
      type: "MAPEAMENTO TÁTICO",
      status: "1º SEM",
      description: "Mapeamento Cartográfico de Áreas Críticas e Manchas de Criminalidade",
      quantity: 8,
      isBrat: true,
      docRef: "EBR-2026-003",
      unidade: "EBRAT/PM3",
      horario: "Período Integral",
      local: "SubSede Operacional de Estudos",
      detalhes: "Cruzamento inteligente de ocorrências e definição de perímetros quentes para emprego planejado de patrulha",
      composicao: "03 Especialistas de Geoprocessamento",
    },
    {
      id: "EBR-04",
      date: new Date(2026, 3, 14), // April 2026
      type: "VISTORIA TÉCNICA",
      status: "1º SEM",
      description: "Inspeção Operacional de Rotina nas Subunidades Territoriais",
      quantity: 6,
      isBrat: true,
      docRef: "EBR-2026-004",
      unidade: "EBRAT/PM3",
      horario: "Tarde",
      local: "Batalhões da Capital - OPMs",
      detalhes: "Vistoria presencial nos setores e salas de monitoramento eletrônico para atestar nível técnico",
      composicao: "02 Oficiais Supervisores SsPD",
    },
    {
      id: "EBR-05",
      date: new Date(2026, 4, 18), // May 2026
      type: "INSTRUÇÃO OPERACIONAL",
      status: "1º SEM",
      description: "Instrução Especializada EBRAT de Direção Defensiva PM",
      quantity: 11,
      isBrat: true,
      docRef: "EBR-2026-005",
      unidade: "EBRAT/PM3",
      horario: "08:00 - 17:00",
      local: "Pista de Testes do Estado Maior",
      detalhes: "Formação em técnicas avançadas de evasão e manobras evasivas em viaturas táticas",
      composicao: "08 Instrutores / 40 Alunos Cadetes/Soldados",
    },
    {
      id: "EBR-06",
      date: new Date(2026, 5, 5), // June 2026
      type: "ELABORAÇÃO DE DIRETRIZ",
      status: "1º SEM",
      description: "Desenvolvimento de Diretrizes Operacionais Unificadas",
      quantity: 4,
      isBrat: true,
      docRef: "EBR-2026-006",
      unidade: "EBRAT/PM3",
      horario: "Integral",
      local: "Estudos Estratégicos SsPD",
      detalhes: "Redação de manuais táticos e fluxos normativos para ações integradas de choque e trânsito",
      composicao: "Grupo de Trabalho Técnico PM3",
    },
    {
      id: "EBR-07",
      date: new Date(2026, 5, 20), // June 2026
      type: "AVALIAÇÃO DE RISCO",
      status: "1º SEM",
      description: "Mapeamento e Avaliação de Risco Estrutural em Sedes de OPMs",
      quantity: 7,
      isBrat: true,
      docRef: "EBR-2026-007",
      unidade: "EBRAT/PM3",
      horario: "Horário de Plantão",
      local: "Batalhões Metropolitanos",
      detalhes: "Inspeção detida de garagens, guaritas e acessos de segurança prioritários",
      composicao: "Engenharia Operacional de Fortificação",
    },
    {
      id: "EBR-08",
      date: new Date(2026, 6, 12), // July 2026
      type: "MAPEAMENTO TÁTICO",
      status: "2º SEM",
      description: "Atualização de Perfis Territoriais e Logística de Fronteira",
      quantity: 10,
      isBrat: true,
      docRef: "EBR-2026-008",
      unidade: "EBRAT/PM3",
      horario: "Comercial",
      local: "Zonas de Divisa de Comarca",
      detalhes: "Planejamento estruturado de barreiras móveis e pontos de bloqueio para o segundo semestre de 2026",
      composicao: "Comissão de Planejamento de Fronteiras",
    }
  ];

  const sampleImplantacao: TaskData[] = [
    {
      id: "IMP-01",
      date: new Date(2026, 5, 10),
      type: "IMPLANTAÇÃO DE BATALHÃO",
      status: "Em Andamento",
      description: "Implantação e instalação da nova sede da Companhia Tática Independente de Policiamento",
      quantity: 1,
      isBrat: false,
      docRef: "SEI-2026-00445",
      unidade: "45º BPM",
      horario: "Previsão Out/2026",
      local: "Zona Norte - Perímetro Metropolitano",
      detalhes: "Fase de adequação predial, instalação de cercas elétricas, mobília e novos computadores",
      composicao: "Efetivo de 120 Policiais Militares e 12 Viaturas Semiblindadas",
    },
    {
      id: "IMP-02",
      date: new Date(2026, 5, 12),
      type: "REFORMA E MODERNIZAÇÃO",
      status: "Concluído",
      description: "Reforma estrutural completa e blindagem de guarita avançada do posto de policiamento",
      quantity: 3,
      isBrat: false,
      docRef: "SEI-2026-00981",
      unidade: "BOPE",
      horario: "Concluído",
      local: "Região Central - Posto Integrado",
      detalhes: "Reforço de alvenaria e troca de vidros por soluções blindadas nível III-A",
      composicao: "Corpo Engenharia PM3",
    },
    {
      id: "IMP-03",
      date: new Date(2026, 5, 20),
      type: "ESTUDO DE INSTALAÇÃO",
      status: "Planejado",
      description: "Estudo estratégico de viabilidade para nova OPM no Distrito Industrial",
      quantity: 5,
      isBrat: false,
      docRef: "PF-2026-00213",
      unidade: "PM3/EMG",
      horario: "Pesquisa",
      local: "Distrito Industrial Oeste",
      detalhes: "Análise de índices criminais e densidade populacional para embasar a compra do terreno",
      composicao: "SubSec PM3 / Planejamento Estratégico",
    }
  ];

  if (tab === 'apreensao') return sampleApreensao;
  if (tab === 'ebrat') return sampleEbrat;
  if (tab === 'implantacao') return sampleImplantacao;
  return sampleAnuario;
}

// Safe helper getters to normalize and extract fields regardless of the Google Sheet columns used.
function getPublicacaoValue(item: TaskData): string {
  const row = item.rawRow || {};
  const keys = Object.keys(row);
  const match = keys.find(k => {
    const cleanK = k.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    return cleanK === 'publicacao' || cleanK === 'publicacao_sei' || cleanK.includes('publicação') || cleanK === 'pub' || cleanK.includes('publi');
  });
  return match ? String(row[match]).trim() : '';
}

function getDocRefValue(item: TaskData): string {
  const row = item.rawRow || {};
  const keys = Object.keys(row);
  
  // Try to find a precise Process/SEI key first, as it has the highest precedence.
  const preciseMatch = keys.find(k => {
    const cleanK = k.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    return cleanK.includes('processo') || cleanK.includes('sei');
  });
  if (preciseMatch && row[preciseMatch]) {
    const val = String(row[preciseMatch]).trim();
    if (val && !/^\d{2}\/\d{2}\/\d{4}$/.test(val) && !/^\d{4}-\d{2}-\d{2}$/.test(val)) {
      return val;
    }
  }

  // Fallback to item.docRef but ensure it doesn't look like a date
  if (item.docRef) {
    const val = item.docRef.trim();
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(val) && !/^\d{4}-\d{2}-\d{2}$/.test(val)) {
      return val;
    }
  }

  // Fallback to other columns like num, n, doc, ref
  const match = keys.find(k => {
    const cleanK = k.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    return cleanK.includes('num') || cleanK === 'n' || cleanK === 'nº' || cleanK.includes('doc') || cleanK.includes('ref');
  });
  if (match) {
    const val = String(row[match]).trim();
    if (val && !/^\d{2}\/\d{2}\/\d{4}$/.test(val) && !/^\d{4}-\d{2}-\d{2}$/.test(val)) {
      return val;
    }
  }
  return '';
}

function getResponsavelValue(item: TaskData): string {
  if (item.responsavel) return item.responsavel;
  const row = item.rawRow || {};
  const keys = Object.keys(row);
  const match = keys.find(k => {
    const cleanK = k.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    return cleanK === 'responsavel' || cleanK === 'responsavel pelo apoio' || cleanK.includes('responsável') || cleanK.includes('solicitante') || cleanK.includes('responsabilidade') || cleanK === 'quem' || cleanK.includes('responsible');
  });
  return match ? String(row[match]).trim() : '';
}

function getUnidadeValue(item: TaskData): string {
  if (item.unidade) return item.unidade;
  const row = item.rawRow || {};
  const keys = Object.keys(row);
  const match = keys.find(k => {
    const cleanK = k.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    return cleanK.includes('unidade') || cleanK.includes('opm') || cleanK.includes('bpm') || cleanK.includes('batalhao') || cleanK.includes('apoiada') || cleanK.includes('setor') || cleanK.includes('equipe');
  });
  return match ? String(row[match]).trim() : '';
}

function getLocalValue(item: TaskData): string {
  if (item.local) return item.local;
  const row = item.rawRow || {};
  const keys = Object.keys(row);
  const match = keys.find(k => {
    const cleanK = k.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    return cleanK === 'local' || cleanK.includes('endereco') || cleanK.includes('bairro') || cleanK.includes('area') || cleanK.includes('regiao') || cleanK.includes('municipio') || cleanK.includes('cidade') || cleanK.includes('location');
  });
  return match ? String(row[match]).trim() : '';
}

function getComposicaoValue(item: TaskData): string {
  if (item.composicao) return item.composicao;
  const row = item.rawRow || {};
  const keys = Object.keys(row);
  const match = keys.find(k => {
    const cleanK = k.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    return cleanK.includes('composicao') || cleanK.includes('efetivo') || cleanK.includes('recurso') || cleanK.includes('forca') || cleanK.includes('viatura') || cleanK.includes('vtr');
  });
  return match ? String(row[match]).trim() : '';
}

function getDetalhesValue(item: TaskData): string {
  if (item.detalhes) return item.detalhes;
  const row = item.rawRow || {};
  const keys = Object.keys(row);
  const match = keys.find(k => {
    const cleanK = k.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    return cleanK === 'detalhe' || cleanK === 'detalhes' || cleanK === 'observacoes' || cleanK === 'obs' || cleanK === 'observaca' || cleanK.includes('nota') || cleanK.includes('descricao');
  });
  return match ? String(row[match]).trim() : item.description || '';
}

function MultiSelectFilter({ 
  label, 
  options, 
  selected, 
  onChange, 
  placeholder 
}: { 
  label: string; 
  options: string[]; 
  selected: string[]; 
  onChange: (val: string[]) => void; 
  placeholder: string; 
}) {
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (option: string) => {
    if (selected.includes(option)) {
      onChange(selected.filter(item => item !== option));
    } else {
      onChange([...selected, option]);
    }
  };

  return (
    <div className="relative space-y-1.5" ref={containerRef}>
      <label className="text-xs font-black uppercase text-slate-500 font-mono tracking-wider">{label}</label>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs bg-[#F8FAFC] text-slate-700 font-bold outline-none cursor-pointer flex justify-between items-center min-h-[36px]"
      >
        <span className="truncate max-w-[170px] select-none text-[11px]">
          {selected.length === 0 
            ? placeholder 
            : selected.length === 1 
              ? selected[0].toUpperCase() 
              : `${selected.length} SELECIONADOS`}
        </span>
        <span className="text-slate-400 select-none text-[9px]">▼</span>
      </div>

      {isOpen && (
        <div className="absolute z-[250] mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-xl max-h-60 overflow-y-auto p-2.5 space-y-1">
          <div className="flex justify-between items-center text-[9px] font-mono pb-1.5 border-b border-slate-100 select-none">
            <button 
              type="button"
              onClick={() => onChange([])}
              className="text-slate-400 hover:text-brand-navy font-bold uppercase transition-colors"
            >
              Limpar
            </button>
            <button 
              type="button"
              onClick={() => onChange(options)}
              className="text-blue-600 hover:text-blue-800 font-bold uppercase transition-colors"
            >
              Marcar Todos
            </button>
          </div>
          <div className="space-y-1 pt-1">
            {options.map(opt => {
              const isChecked = selected.includes(opt);
              return (
                <label 
                  key={opt} 
                  className={cn(
                    "flex items-center gap-2 p-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold cursor-pointer transition-colors hover:bg-slate-50 select-none",
                    isChecked ? "bg-slate-100/70 text-brand-navy" : "text-slate-600"
                  )}
                >
                  <input 
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleOption(opt)}
                    className="rounded border-slate-300 text-brand-navy focus:ring-0 cursor-pointer w-3.5 h-3.5 accent-brand-navy"
                  />
                  <span className="uppercase truncate">{opt}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function displayTypeFullName(item: TaskData) {
  if (item.rawRow) {
    const keys = Object.keys(item.rawRow);
    const foundKey = keys.find(k => {
      const cleanK = k.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      return cleanK === 'tipo' || cleanK === 'tipodedocumento' || cleanK === 'documento' || cleanK === 'tema' || cleanK === 'assunto';
    });
    if (foundKey && item.rawRow[foundKey]) {
      return String(item.rawRow[foundKey]).trim();
    }
  }
  return item.type;
}

export function getApreensaoValue(item: TaskData, field: 'processo' | 'ro' | 'laudo' | 'mes' | 'ano' | 'opm' | 'cpa' | 'numPm' | 'numArma' | 'detalhes'): string {
  if (!item) return '';
  const row = item.rawRow || {};
  const keys = Object.keys(row);

  const normalize = (s: string) => {
    let n = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    n = n.replace(/º/g, 'o').replace(/°/g, 'o').replace(/ª/g, 'a').replace(/\./g, '').replace(/[^a-z0-9]/g, '');
    return n.trim();
  };

  // 1. Let's list the potential exact/normalized target keys we look for
  let targets: string[] = [];
  if (field === 'processo') {
    targets = ['processo', 'sei', 'processosei', 'nprocesso', 'nprocessosei', 'numeroprocesso', 'numerosei', 'processonumero'];
  } else if (field === 'ro') {
    targets = ['ro', 'bo', 'r.o.', 'r.o', 'registro', 'registroocorrencia', 'numero_ro', 'boletim', 'ocorrencia'];
  } else if (field === 'laudo') {
    targets = ['laudo', 'laudotecnico', 'laudopericial', 'numerolaudo', 'nlaudo'];
  } else if (field === 'mes') {
    targets = ['mes', 'mesreferencia', 'datames', 'periodo'];
  } else if (field === 'ano') {
    targets = ['ano', 'anoreferencia', 'dataano'];
  } else if (field === 'opm') {
    targets = ['opm', 'unidade', 'batalhao', 'batalhaoopm', 'unidadeapoiada'];
  } else if (field === 'cpa') {
    targets = ['cpa', 'comando', 'comandodearea', 'comandodeareaopm'];
  } else if (field === 'numPm') {
    targets = ['num_pms', 'numpms', 'pms', 'numeropms', 'numerodepms', 'numpm', 'numeropm', 'numerodepm', 'ndepms', 'ndepm', 'efetivo', 'policiais', 'nrodepm', 'nrodepms', 'nropm', 'nropms'];
  } else if (field === 'numArma') {
    targets = ['num_armas', 'numarmas', 'armas', 'fuzis', 'fuzil', 'numeroarmas', 'numerofuzis', 'numerodearmas', 'numarma', 'numeroarma', 'numerodearma', 'ndearmas', 'ndearma', 'armasapreendidas', 'quantidade', 'qtd', 'qtdarmas', 'nrodearma', 'nrodearmas', 'nroarma', 'nroarmas'];
  } else if (field === 'detalhes') {
    targets = ['detalhes', 'observacao', 'observacoes', 'obs', 'detalhe', 'observacaodetalhes', 'detalhamento', 'comentario', 'descricao'];
  }

  // First pass: try exact match on normalized key
  for (const key of keys) {
    const normK = normalize(key);
    if (targets.includes(normK)) {
      const val = row[key];
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        return String(val).trim();
      }
    }
  }

  // Second pass: try intelligent partial matching with guarded rules to avoid cross-talk
  for (const key of keys) {
    const normK = normalize(key);
    
    // Processo
    if (field === 'processo' && (normK.includes('processo') || normK.includes('sei'))) {
      const val = row[key]; if (val !== undefined && val !== null && String(val).trim() !== '') return String(val).trim();
    }
    // R.O.
    if (field === 'ro' && (normK === 'ro' || normK === 'bo' || normK.includes('registroocorrencia') || normK === 'registro' || normK.includes('numeroro') || normK === 'boletim' || normK.includes('boletimdeocorrencia'))) {
      const val = row[key]; if (val !== undefined && val !== null && String(val).trim() !== '') return String(val).trim();
    }
    // Laudo
    if (field === 'laudo' && normK.includes('laudo')) {
      const val = row[key]; if (val !== undefined && val !== null && String(val).trim() !== '') return String(val).trim();
    }
    // OPM
    if (field === 'opm' && (normK.includes('opm') || normK.includes('unidade') || normK.includes('batalhao'))) {
      const val = row[key]; if (val !== undefined && val !== null && String(val).trim() !== '') return String(val).trim();
    }
    // CPA
    if (field === 'cpa' && normK.includes('cpa')) {
      const val = row[key]; if (val !== undefined && val !== null && String(val).trim() !== '') return String(val).trim();
    }
    // numPm
    if (field === 'numPm' && (normK.includes('pm') || normK.includes('efetivo') || normK.includes('policia')) && !normK.includes('arma') && !normK.includes('processo') && !normK.includes('opm')) {
      const val = row[key]; if (val !== undefined && val !== null && String(val).trim() !== '') return String(val).trim();
    }
    // numArma
    if (field === 'numArma' && (normK.includes('arma') || normK.includes('fuzil') || normK.includes('qtd') || normK.includes('quantidade')) && !normK.includes('pm') && !normK.includes('processo')) {
      const val = row[key]; if (val !== undefined && val !== null && String(val).trim() !== '') return String(val).trim();
    }
    // detalhes
    if (field === 'detalhes' && (normK.includes('obs') || normK.includes('detalhe') || normK.includes('coment'))) {
      const val = row[key]; if (val !== undefined && val !== null && String(val).trim() !== '') return String(val).trim();
    }
  }

  // Standard safe fallbacks if still not found
  if (field === 'processo') return item.docRef || item.id || '';
  if (field === 'ro') return '';
  if (field === 'laudo') return '';
  if (field === 'mes') {
    try {
      return format(item.date, 'MMMM', { locale: ptBR }).toUpperCase();
    } catch {
      return '';
    }
  }
  if (field === 'ano') {
    try {
      return item.date.getFullYear().toString();
    } catch {
      return '2026';
    }
  }
  if (field === 'opm') return item.unidade || '';
  if (field === 'cpa') return 'CPA-1';
  if (field === 'numPm') return '';
  if (field === 'numArma') return '';
  if (field === 'detalhes') return item.description || item.detalhes || '';

  return '';
}

interface DashboardProps {
  tab: 'anuario' | 'apreensao' | 'ebrat' | 'implantacao';
  setActiveTab?: (tab: 'anuario' | 'apreensao' | 'ebrat' | 'implantacao') => void;
}

export default function Dashboard({ tab, setActiveTab }: DashboardProps) {
  const isEbrat = tab === 'ebrat';
  const isImplantacao = tab === 'implantacao';
  const isAnuario = tab === 'anuario';
  const isApreensao = tab === 'apreensao';

  const [data, setData] = React.useState<TaskData[]>(() => getFallbackSampleData(tab));
  const [showBackgroundSyncToast, setShowBackgroundSyncToast] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedTypes, setSelectedTypes] = React.useState<string[]>([]);
  const [selectedMonths, setSelectedMonths] = React.useState<string[]>([]);
  const [selectedSemesters, setSelectedSemesters] = React.useState<string[]>([]);
  const [selectedYears, setSelectedYears] = React.useState<string[]>([]);
  const [showOnlyActive, setShowOnlyActive] = React.useState(false);
  
  const [carouselIdx, setCarouselIdx] = React.useState(0);
  const [isCarouselPlaying, setIsCarouselPlaying] = React.useState(true);
  const [showCarouselDetails, setShowCarouselDetails] = React.useState(false);
  const [carouselProgress, setCarouselProgress] = React.useState(0);
  const [isCarouselFullscreen, setIsCarouselFullscreen] = React.useState(false);
  const [isGlowActive, setIsGlowActive] = React.useState(false);
  
  const [isDragging, setIsDragging] = React.useState(false);
  const [selectedTask, setSelectedTask] = React.useState<TaskData | null>(null);
  
  // Custom Sheet URL state mapped to active tab
  const [sheetUrl, setSheetUrl] = React.useState(() => {
    return localStorage.getItem(`pm3_sheet_url_${tab}`) || DEFAULT_URLS[tab];
  });
  
  const [syncStatus, setSyncStatus] = React.useState<{ type: 'success' | 'error' | 'loading' | null, message: string }>({ type: null, message: '' });
  const [isBackgroundSyncing, setIsBackgroundSyncing] = React.useState(false);
  const [lastSync, setLastSync] = React.useState<string | null>(null);
  const [showSyncInput, setShowSyncInput] = React.useState(false);
  
  // Auto-refresh config state (Default 2 minutes / 120000ms)
  const [autoSyncInterval, setAutoSyncInterval] = React.useState<number>(() => {
    return Number(localStorage.getItem('pm3_auto_sync_interval') || '120000');
  });

  const [isAutoSyncEnabled, setIsAutoSyncEnabled] = React.useState<boolean>(() => {
    return localStorage.getItem('pm3_auto_sync_enabled') !== 'false';
  });

  const [countdownSeconds, setCountdownSeconds] = React.useState<number>(() => {
    const val = Number(localStorage.getItem('pm3_auto_sync_interval') || '120000');
    return val > 0 ? val / 1000 : 0;
  });

  // Multi-date PDF Interval Configurator state
  const [isPdfModalOpen, setIsPdfModalOpen] = React.useState(false);
  const [selectedPdfDates, setSelectedPdfDates] = React.useState<string[]>([]);
  const [pdfSearchTerm, setPdfSearchTerm] = React.useState('');
  const [pdfReportTitle, setPdfReportTitle] = React.useState('RELATÓRIO DE PRODUÇÃO SsPD/PM3');
  
  // EBRAT Period selections state
  const [pdfStartMonth, setPdfStartMonth] = React.useState('');
  const [pdfEndMonth, setPdfEndMonth] = React.useState('');

  // Non-EBRAT Period selections state
  const [pdfStartDate, setPdfStartDate] = React.useState('');
  const [pdfEndDate, setPdfEndDate] = React.useState('');

  // Non-EBRAT selected filters for PDF
  const [pdfSelectedYear, setPdfSelectedYear] = React.useState<string>('2026');
  const [pdfSelectedMonth, setPdfSelectedMonth] = React.useState<string>('todos');
  const [pdfSelectedSemester, setPdfSelectedSemester] = React.useState<string>('todos');

  const [isMonthDropdownOpen, setIsMonthDropdownOpen] = React.useState(false);
  const monthDropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (monthDropdownRef.current && !monthDropdownRef.current.contains(event.target as Node)) {
        setIsMonthDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Extract and sort unique dates from the active tab data stream chronologically
  const uniqueDatesSorted = React.useMemo(() => {
    const datesMap: Record<string, Date> = {};
    data.forEach(item => {
      try {
        if (item.date && isValid(item.date)) {
          const key = format(item.date, 'yyyy-MM-dd');
          datesMap[key] = item.date;
        }
      } catch {}
    });
    return Object.entries(datesMap)
      .sort(([keyA], [keyB]) => keyA.localeCompare(keyB))
      .map(([key, d]) => {
        const dayOfWeek = d.getDay(); // 0 Sunday, 6 Saturday
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        return {
          key,
          date: d,
          formatted: format(d, 'dd/MM/yyyy'),
          displayLong: format(d, "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR }),
          isWeekend
        };
      });
  }, [data]);

  // Extract unique month / year competencies for streamlined EBRAT filtering/PDF selection
  const uniqueMonthsSorted = React.useMemo(() => {
    const monthsMap: Record<string, { date: Date; totalQty: number; semester: string }> = {};
    data.forEach(item => {
      try {
        if (item.date && isValid(item.date)) {
          const key = format(item.date, 'yyyy-MM');
          if (!monthsMap[key]) {
            monthsMap[key] = {
              date: item.date,
              totalQty: 0,
              semester: item.status || (key.endsWith('-01') || key.endsWith('-02') || key.endsWith('-03') || key.endsWith('-04') || key.endsWith('-05') || key.endsWith('-06') ? '1º SEM' : '2º SEM')
            };
          }
          monthsMap[key].totalQty += item.quantity || 0;
        }
      } catch {}
    });
    return Object.entries(monthsMap)
      .sort(([keyA], [keyB]) => keyA.localeCompare(keyB))
      .map(([key, info]) => {
        return {
          key,
          date: info.date,
          formatted: format(info.date, 'MMMM / yyyy', { locale: ptBR }).toUpperCase(),
          totalQty: info.totalQty,
          semester: info.semester
        };
      });
  }, [data]);

  // Auto-set initial start/end months when uniqueMonthsSorted changes, and auto-sync selectedPdfDates in between them
  React.useEffect(() => {
    if (uniqueMonthsSorted.length > 0) {
      if (!pdfStartMonth) {
        setPdfStartMonth(uniqueMonthsSorted[0].key);
      }
      if (!pdfEndMonth) {
        setPdfEndMonth(uniqueMonthsSorted[uniqueMonthsSorted.length - 1].key);
      }
    }
  }, [uniqueMonthsSorted, pdfStartMonth, pdfEndMonth]);

  React.useEffect(() => {
    if (isEbrat && pdfStartMonth && pdfEndMonth && uniqueMonthsSorted.length > 0) {
      const keys = uniqueMonthsSorted.map(m => m.key);
      const startIdx = keys.indexOf(pdfStartMonth);
      const endIdx = keys.indexOf(pdfEndMonth);
      if (startIdx !== -1 && endIdx !== -1) {
        const minIdx = Math.min(startIdx, endIdx);
        const maxIdx = Math.max(startIdx, endIdx);
        const subKeys = keys.slice(minIdx, maxIdx + 1);
        setSelectedPdfDates(subKeys);
      }
    }
  }, [isEbrat, pdfStartMonth, pdfEndMonth, uniqueMonthsSorted]);

  // Auto-set initial start/end dates when uniqueDatesSorted changes, and auto-sync selectedPdfDates in between them
  React.useEffect(() => {
    if (uniqueDatesSorted.length > 0) {
      if (!pdfStartDate) {
        setPdfStartDate(uniqueDatesSorted[0].key);
      }
      if (!pdfEndDate) {
        setPdfEndDate(uniqueDatesSorted[uniqueDatesSorted.length - 1].key);
      }
    }
  }, [uniqueDatesSorted, pdfStartDate, pdfEndDate]);

  React.useEffect(() => {
    if (!isEbrat && pdfStartDate && pdfEndDate && uniqueDatesSorted.length > 0) {
      const keys = uniqueDatesSorted.map(d => d.key);
      const startIdx = keys.indexOf(pdfStartDate);
      const endIdx = keys.indexOf(pdfEndDate);
      if (startIdx !== -1 && endIdx !== -1) {
        const minIdx = Math.min(startIdx, endIdx);
        const maxIdx = Math.max(startIdx, endIdx);
        const subKeys = keys.slice(minIdx, maxIdx + 1);
        setSelectedPdfDates(subKeys);
      }
    }
  }, [isEbrat, pdfStartDate, pdfEndDate, uniqueDatesSorted]);

  // Extract unique years from the available data for standard control
  const uniqueYearsSorted = React.useMemo(() => {
    const yearsSet = new Set<string>();
    data.forEach(item => {
      try {
        if (item.date && isValid(item.date)) {
          yearsSet.add(item.date.getFullYear().toString());
        }
      } catch {}
    });
    return Array.from(yearsSet).sort((a, b) => b.localeCompare(a)); // desc
  }, [data]);

  // Auto-set initial selected year
  React.useEffect(() => {
    if (uniqueYearsSorted.length > 0 && !pdfSelectedYear) {
      setPdfSelectedYear(uniqueYearsSorted[0]);
    }
  }, [uniqueYearsSorted, pdfSelectedYear]);

  const tableContainerRef = React.useRef<HTMLDivElement>(null);

  // Synchronize dynamic URL state and load whenever active tab changes
  React.useEffect(() => {
    const activeUrl = localStorage.getItem(`pm3_sheet_url_${tab}`) || DEFAULT_URLS[tab];
    const savedLastSync = localStorage.getItem(`pm3_last_sync_${tab}`);
    setSheetUrl(activeUrl);
    setLastSync(savedLastSync);
    setData(getFallbackSampleData(tab));
    setSelectedTypes([]);
    setSelectedMonths([]);
    setSelectedSemesters([]);
    setCarouselIdx(0);
    setIsCarouselPlaying(true);
    
    fetchWebData(activeUrl);
  }, [tab]);

  // Handle local storage updates for auto refresh
  React.useEffect(() => {
    localStorage.setItem('pm3_auto_sync_interval', String(autoSyncInterval));
    if (autoSyncInterval > 0) {
      setCountdownSeconds(autoSyncInterval / 1000);
    } else {
      setCountdownSeconds(0);
    }
  }, [autoSyncInterval]);

  React.useEffect(() => {
    localStorage.setItem('pm3_auto_sync_enabled', String(isAutoSyncEnabled));
  }, [isAutoSyncEnabled]);

  const normalizeGoogleSheetUrl = (url: string) => {
    if (!url) return url;
    let normalized = url.trim();
    
    const gidMatch = normalized.match(/[#?&]gid=([0-9]+)/);
    const gid = gidMatch ? gidMatch[1] : null;
    
    if (normalized.includes('docs.google.com/spreadsheets/d/') && !normalized.includes('/pub')) {
      const idMatch = normalized.match(/\/d\/([a-zA-Z0-9-_]+)/);
      const spreadsheetId = idMatch ? idMatch[1] : null;
      if (spreadsheetId) {
        return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=${gid || '0'}`;
      }
    }
    
    if (normalized.includes('/pubhtml')) {
      let base = normalized.replace('/pubhtml', '/pub');
      if (!base.includes('output=csv')) {
        base += base.includes('?') ? '&output=csv' : '?output=csv';
      }
      return base;
    }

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
    
    setSyncStatus({ type: 'loading', message: 'Sincronizando dados da planilha...' });
    
    try {
      const proxyUrl = `/api/proxy-csv?url=${encodeURIComponent(urlWithBuster)}`;
      const response = await fetch(proxyUrl);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Erro HTTP: ${response.status}`);
      }
      
      const csvText = await response.text();
      if (!csvText || csvText.trim() === '') {
        throw new Error('A planilha está vazia!');
      }
      
      if (csvText.trim().toLowerCase().startsWith('<!doctype html') || csvText.includes('<html')) {
        throw new Error('O link retorna uma página HTML de login do Google. Certifique-se de que a planilha está compartilhada como "Qualquer pessoa com o link" ou foi publicada como Página na Web.');
      }

      const parsed = parseCSV(csvText);
      if (parsed.length === 0) {
        throw new Error('Não foi possível identificar registros compatíveis na planilha.');
      }
      
      setData(parsed);
      setCarouselIdx(0);
      setIsCarouselPlaying(true);
      const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setLastSync(now);
      localStorage.setItem(`pm3_sheet_url_${tab}`, url);
      localStorage.setItem(`pm3_last_sync_${tab}`, now);
      setSyncStatus({ type: 'success', message: 'Dados sincronizados!' });
      setShowSyncInput(false);
      
      setTimeout(() => setSyncStatus({ type: null, message: '' }), 4000);
    } catch (error) {
      console.error('Sheet fetch error:', error);
      setSyncStatus({ 
        type: 'error', 
        message: error instanceof Error ? error.message : 'Erro na sincronização.' 
      });
    }
  }, [tab]);

  // Silent update function for non-blocking background refreshes
  const fetchWebDataSilent = React.useCallback(async (url: string) => {
    if (!url || isBackgroundSyncing) return;
    const finalUrl = normalizeGoogleSheetUrl(url);
    const cacheBuster = `&t=${Date.now()}`;
    const urlWithBuster = finalUrl.includes('?') ? `${finalUrl}${cacheBuster}` : `${finalUrl}?${cacheBuster}`;
    
    setIsBackgroundSyncing(true);
    try {
      const proxyUrl = `/api/proxy-csv?url=${encodeURIComponent(urlWithBuster)}`;
      const response = await fetch(proxyUrl);
      if (response.ok) {
        const csvText = await response.text();
        if (csvText && csvText.trim() !== '' && !csvText.trim().toLowerCase().startsWith('<!doctype html')) {
          const parsed = parseCSV(csvText);
          if (parsed.length > 0) {
            setData(parsed);
            const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            setLastSync(now);
            localStorage.setItem(`pm3_last_sync_${tab}`, now);
            setShowBackgroundSyncToast(true);
            setTimeout(() => {
              setShowBackgroundSyncToast(false);
            }, 5000);
          }
        }
      }
    } catch (e) {
      console.warn('Background silent sync failed:', e);
    } finally {
      setIsBackgroundSyncing(false);
    }
  }, [tab, isBackgroundSyncing]);

  // Setup automatic background sync seconds countdown with play/pause compatibility
  React.useEffect(() => {
    if (!isAutoSyncEnabled || autoSyncInterval <= 0 || !sheetUrl) {
      return;
    }

    const timer = setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) {
          fetchWebDataSilent(sheetUrl);
          return autoSyncInterval / 1000;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isAutoSyncEnabled, autoSyncInterval, sheetUrl, fetchWebDataSilent]);

  // Filters logic & Memoized metrics
  const filteredData = React.useMemo(() => {
    let filtered = [...data];
    
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      filtered = filtered.filter(t => 
        t.description.toLowerCase().includes(lower) ||
        t.type.toLowerCase().includes(lower) ||
        t.status.toLowerCase().includes(lower)
      );
    }

    if (selectedTypes.length > 0) {
      filtered = filtered.filter(t => selectedTypes.includes(t.type));
    }

    if (selectedMonths.length > 0) {
      filtered = filtered.filter(t => {
        try {
          const label = format(t.date, 'MMMM', { locale: ptBR }).toUpperCase();
          return selectedMonths.includes(label);
        } catch {
          return false;
        }
      });
    }

    if (selectedSemesters.length > 0) {
      filtered = filtered.filter(t => {
        const itemSem = t.status ? t.status.toUpperCase() : '';
        if (isEbrat) {
          if (itemSem) {
            return selectedSemesters.includes(itemSem);
          }
          const sem = t.date && isValid(t.date)
            ? (t.date.getMonth() < 6 ? '1º SEMESTRE' : '2º SEMESTRE')
            : '1º SEMESTRE';
          return selectedSemesters.includes(sem);
        }
        return selectedSemesters.includes(itemSem || t.status);
      });
    }

    if (selectedYears.length > 0) {
      filtered = filtered.filter(t => {
        if (!t.date || !isValid(t.date)) return false;
        return selectedYears.includes(format(t.date, 'yyyy'));
      });
    }

    if (isImplantacao && showOnlyActive) {
      filtered = filtered.filter(t => {
        const statusLower = (t.status || '').toLowerCase();
        return !(statusLower.includes('conclui') || statusLower.includes('concluí') || statusLower.includes('finaliza'));
      });
    }

    return filtered;
  }, [data, searchTerm, selectedTypes, selectedMonths, selectedSemesters, selectedYears, isEbrat, isImplantacao, showOnlyActive]);

  // Dynamic values of months, types, status/semesters extracted from the active data
  const { uniqueTypes, uniqueMonths, uniqueSemesters, uniqueYears } = React.useMemo(() => {
    const typesSet = new Set<string>();
    const monthsSet = new Set<string>();
    const semSet = new Set<string>();
    const yearsSet = new Set<string>();
    
    data.forEach(t => {
      if (t.type) typesSet.add(t.type);
      
      if (isEbrat) {
        if (t.status) {
          semSet.add(t.status.toUpperCase());
        } else if (t.date && isValid(t.date)) {
          semSet.add(t.date.getMonth() < 6 ? '1º SEMESTRE' : '2º SEMESTRE');
        }
      } else {
        if (t.status) semSet.add(t.status.toUpperCase());
      }

      try {
        if (t.date && isValid(t.date)) {
          monthsSet.add(format(t.date, 'MMMM', { locale: ptBR }).toUpperCase());
          yearsSet.add(format(t.date, 'yyyy'));
        }
      } catch {}
    });

    return {
      uniqueTypes: Array.from(typesSet).sort(),
      uniqueMonths: Array.from(monthsSet),
      uniqueSemesters: Array.from(semSet).sort(),
      uniqueYears: Array.from(yearsSet).sort().reverse()
    };
  }, [data, isEbrat]);



  const isCountBased = isImplantacao || isAnuario;

  // Core metrics computations
  const totalRecords = filteredData.length;
  const totalQuantity = isCountBased 
    ? filteredData.length 
    : filteredData.reduce((acc, curr) => acc + (curr.quantity || 0), 0);
  const actualTotalQuantity = filteredData.reduce((acc, curr) => acc + (curr.quantity || 0), 0);

  // Specific Implantação status metrics
  const emAndamentoCount = React.useMemo(() => {
    if (!isImplantacao) return 0;
    return filteredData.filter(item => {
      const statusLower = (item.status || '').toLowerCase();
      return statusLower.includes('andamento') || statusLower.includes('execu');
    }).length;
  }, [filteredData, isImplantacao]);

  const concluidosCount = React.useMemo(() => {
    if (!isImplantacao) return 0;
    return filteredData.filter(item => {
      const statusLower = (item.status || '').toLowerCase();
      return statusLower.includes('conclui') || statusLower.includes('concluí') || statusLower.includes('finaliza');
    }).length;
  }, [filteredData, isImplantacao]);

  const planejadosCount = React.useMemo(() => {
    if (!isImplantacao) return 0;
    return filteredData.filter(item => {
      const statusLower = (item.status || '').toLowerCase();
      return statusLower.includes('planeja') || statusLower.includes('estudo') || statusLower.includes('não inici') || statusLower.includes('nao inici');
    }).length;
  }, [filteredData, isImplantacao]);

  const atrasadosCount = React.useMemo(() => {
    if (!isImplantacao) return 0;
    return filteredData.filter(item => {
      const statusLower = (item.status || '').toLowerCase();
      const alertLower = (item.rawRow?.alerta || item.rawRow?.Alerta || '').toLowerCase();
      const descLower = (item.description || '').toLowerCase();
      const detailLower = (item.detalhes || '').toLowerCase();
      return statusLower.includes('atras') || 
             statusLower.includes('alert') || 
             statusLower.includes('crític') || 
             statusLower.includes('critic') ||
             alertLower.includes('atras') || 
             alertLower.includes('alert') || 
             descLower.includes('atraso') || 
             descLower.includes('indefinid') ||
             detailLower.includes('atraso') ||
             detailLower.includes('atrasada');
    }).length;
  }, [filteredData, isImplantacao]);

  // Special parameters for Controle SsPD (anuario)
  const pareceresStats = React.useMemo(() => {
    if (!isAnuario) return { favoraveis: 0, desfavoraveis: 0, total: 0 };
    let favoraveis = 0;
    let desfavoraveis = 0;
    
    filteredData.forEach(item => {
      const typeClean = (item.type || '').normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const descClean = (item.description || '').normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      
      const isParecer = typeClean.includes("parecer") || descClean.includes("parecer");
      if (isParecer) {
        const isDesfavor = typeClean.includes("desfavor") || descClean.includes("desfavor") || 
                           typeClean.includes("contrario") || descClean.includes("contrario");
        if (isDesfavor) {
          desfavoraveis++;
        } else {
          favoraveis++;
        }
      }
    });

    return { 
      favoraveis, 
      desfavoraveis, 
      total: favoraveis + desfavoraveis 
    };
  }, [filteredData, isAnuario]);

  const inAndDiretrizesStats = React.useMemo(() => {
    if (!isAnuario) return { diretrizes: 0, instrucoes: 0, total: 0 };
    let diretrizes = 0;
    let instrucoes = 0;

    filteredData.forEach(item => {
      const typeClean = (item.type || '').normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const descClean = (item.description || '').normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

      if (typeClean.includes("diretriz") || descClean.includes("diretriz")) {
        diretrizes++;
      } else if (typeClean.includes("instruc") || descClean.includes("instruc") || typeClean.includes("normativa") || descClean.includes("normativa")) {
        instrucoes++;
      }
    });

    return {
      diretrizes,
      instrucoes,
      total: diretrizes + instrucoes
    };
  }, [filteredData, isAnuario]);

  const apreensaoMetrics = React.useMemo(() => {
    if (!isApreensao) return { totalProcessos: 0, totalArmas: 0, totalPms: 0, uniqueOpms: 0, uniqueCpas: 0 };
    
    let totalProcessos = filteredData.length;
    let totalArmas = 0;
    let totalPms = 0;
    const opmsSet = new Set<string>();
    const cpasSet = new Set<string>();
    
    filteredData.forEach(item => {
      // Process Armas count
      const armasValue = getApreensaoValue(item, 'numArma');
      const cleanArmas = armasValue.replace(/\D/g, '');
      const numArmas = parseInt(cleanArmas) || 1;
      totalArmas += numArmas;
      
      // Process PM count
      const pmValue = getApreensaoValue(item, 'numPm');
      const cleanPm = pmValue.replace(/\D/g, '');
      const numPm = parseInt(cleanPm) || 4;
      totalPms += numPm;
      
      // OPM
      const opm = getApreensaoValue(item, 'opm');
      if (opm) opmsSet.add(opm);
      
      // CPA
      const cpa = getApreensaoValue(item, 'cpa');
      if (cpa) cpasSet.add(cpa);
    });
    
    return {
      totalProcessos,
      totalArmas,
      totalPms,
      uniqueOpms: opmsSet.size,
      uniqueCpas: cpasSet.size
    };
  }, [filteredData, isApreensao]);

  const documentsByMonthDetails = React.useMemo(() => {
    const counts: Record<string, number> = {};
    filteredData.forEach(item => {
      try {
        const monthLabel = format(item.date, 'MMMM / yyyy', { locale: ptBR }).toUpperCase();
        counts[monthLabel] = (counts[monthLabel] || 0) + 1;
      } catch {}
    });
    return Object.entries(counts).map(([month, count]) => ({
      month,
      count
    })).sort((a, b) => b.count - a.count);
  }, [filteredData]);

  // Group dynamic type card counts
  const documentTypeCounts = React.useMemo(() => {
    const counts: Record<string, { recordCount: number; quantityCount: number }> = {};
    filteredData.forEach(item => {
      const key = item.type;
      if (!counts[key]) {
        counts[key] = { recordCount: 0, quantityCount: 0 };
      }
      counts[key].recordCount += 1;
      counts[key].quantityCount += (item.quantity || 1);
    });
    return Object.entries(counts).map(([type, stats]) => ({
      type,
      total: isCountBased ? stats.recordCount : stats.quantityCount,
      recordCount: stats.recordCount,
      quantityCount: stats.quantityCount
    })).sort((a, b) => b.quantityCount - a.quantityCount);
  }, [filteredData, isCountBased]);

  // Group dynamic OPM counts
  const opmCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    filteredData.forEach(item => {
      const key = (getUnidadeValue(item) || 'NÃO ESPECIFICADA').toUpperCase();
      counts[key] = (counts[key] || 0) + (isCountBased ? 1 : item.quantity);
    });
    return Object.entries(counts).map(([type, total]) => ({
      type,
      total
    })).sort((a, b) => b.total - a.total);
  }, [filteredData, isCountBased]);

  // EBRAT specialized statistics
  const ebratSemesters = React.useMemo(() => {
    if (!isEbrat) return { sem1: 0, sem2: 0 };
    let sem1 = 0;
    let sem2 = 0;
    filteredData.forEach(item => {
      if (item.date && isValid(item.date)) {
        if (item.date.getMonth() < 6) {
          sem1 += item.quantity || 0;
        } else {
          sem2 += item.quantity || 0;
        }
      }
    });
    return { sem1, sem2 };
  }, [filteredData, isEbrat]);

  const ebratMonthlyPeak = React.useMemo(() => {
    if (!isEbrat) return { month: 'N/A', total: 0 };
    const monthlyTotals: Record<string, number> = {};
    filteredData.forEach(item => {
      try {
        const monthLabel = format(item.date, 'MMMM / yyyy', { locale: ptBR }).toUpperCase();
        monthlyTotals[monthLabel] = (monthlyTotals[monthLabel] || 0) + (item.quantity || 0);
      } catch {}
    });
    const entries = Object.entries(monthlyTotals);
    if (entries.length === 0) return { month: 'N/A', total: 0 };
    entries.sort((a, b) => b[1] - a[1]);
    return { month: entries[0][0], total: entries[0][1] };
  }, [filteredData, isEbrat]);

  const ebratTrendStats = React.useMemo(() => {
    if (!isEbrat) return { percentage: 0, direction: 'stable', currentVal: 0, lastVal: 0 };
    const monthlyMap: Record<string, number> = {};
    filteredData.forEach(item => {
      if (item.date && isValid(item.date)) {
        const key = format(item.date, 'yyyy-MM');
        monthlyMap[key] = (monthlyMap[key] || 0) + (item.quantity || 0);
      }
    });
    const sortedMonths = Object.entries(monthlyMap).sort((a, b) => a[0].localeCompare(b[0]));
    if (sortedMonths.length < 2) {
      const currentVal = sortedMonths.length === 1 ? sortedMonths[0][1] : 0;
      return { percentage: 0, direction: 'stable', currentVal, lastVal: 0 };
    }
    const [lastMonthKey, lastMonthVal] = sortedMonths[sortedMonths.length - 1];
    const [prevMonthKey, prevMonthVal] = sortedMonths[sortedMonths.length - 2];
    
    if (prevMonthVal === 0) {
      return { percentage: 100, direction: 'up', currentVal: lastMonthVal, lastVal: prevMonthVal };
    }
    const diff = lastMonthVal - prevMonthVal;
    const pct = (diff / prevMonthVal) * 100;
    
    try {
      const lastMonthName = format(parse(lastMonthKey, 'yyyy-MM', new Date()), 'MMMM', { locale: ptBR }).toUpperCase();
      const prevMonthName = format(parse(prevMonthKey, 'yyyy-MM', new Date()), 'MMMM', { locale: ptBR }).toUpperCase();
      return {
        percentage: Math.abs(parseFloat(pct.toFixed(1))),
        direction: diff > 0 ? 'up' : diff < 0 ? 'down' : 'stable',
        currentVal: lastMonthVal,
        lastVal: prevMonthVal,
        lastMonthName,
        prevMonthName
      };
    } catch {
      return {
        percentage: Math.abs(parseFloat(pct.toFixed(1))),
        direction: diff > 0 ? 'up' : diff < 0 ? 'down' : 'stable',
        currentVal: lastMonthVal,
        lastVal: prevMonthVal
      };
    }
  }, [filteredData, isEbrat]);

  const ebratMonthlyProgression = React.useMemo(() => {
    if (!isEbrat) return [];
    const monthlyMap: Record<string, number> = {};
    filteredData.forEach(item => {
      if (item.date && isValid(item.date)) {
        const key = format(item.date, 'yyyy-MM');
        monthlyMap[key] = (monthlyMap[key] || 0) + (item.quantity || 0);
      }
    });
    const sortedMonths = Object.entries(monthlyMap).sort((a, b) => b[0].localeCompare(a[0])); // Recent first
    
    return sortedMonths.map(([key, value], idx) => {
      let changePercent = 0;
      let trend: 'up' | 'down' | 'stable' | 'start' = 'start';
      
      const prevMonthIdx = idx + 1;
      if (prevMonthIdx < sortedMonths.length) {
        const prevVal = sortedMonths[prevMonthIdx][1];
        if (prevVal > 0) {
          const diff = value - prevVal;
          changePercent = (diff / prevVal) * 100;
          trend = diff > 0 ? 'up' : diff < 0 ? 'down' : 'stable';
        } else {
          changePercent = 100;
          trend = 'up';
        }
      }
      
      let formattedLabel = key;
      try {
        formattedLabel = format(parse(key, 'yyyy-MM', new Date()), 'MMMM / yyyy', { locale: ptBR }).toUpperCase();
      } catch {}

      return {
        key,
        label: formattedLabel,
        value,
        changePercent: Math.abs(parseFloat(changePercent.toFixed(1))),
        trend
      };
    });
  }, [filteredData, isEbrat]);

  // Extract up to last 12 active months chronologically (dynamically showing recent/all competencies)
  const ebratLast6Months = React.useMemo(() => {
    if (!isEbrat) return [];
    const sliceRecent = ebratMonthlyProgression.slice(0, 12);
    return [...sliceRecent].reverse();
  }, [ebratMonthlyProgression, isEbrat]);

  // Recharts Monthly Quantities
  const chartMonthlyData = React.useMemo(() => {
    const map: Record<string, number> = {};
    filteredData.forEach(item => {
      try {
        const monthLabel = format(item.date, 'MMM/yy', { locale: ptBR }).toUpperCase();
        map[monthLabel] = (map[monthLabel] || 0) + (isCountBased ? 1 : item.quantity);
      } catch {}
    });
    return Object.entries(map).map(([month, total]) => ({
      month,
      quantidade: total
    }));
  }, [filteredData, isCountBased]);

  const apreensaoChartsData = React.useMemo(() => {
    if (!isApreensao) return { cpas: [], opms: [] };

    const cpaMap: Record<string, { processos: number, armas: number }> = {};
    const opmMap: Record<string, { processos: number, pms: number, armas: number }> = {};
    
    filteredData.forEach(item => {
      const cpa = getApreensaoValue(item, 'cpa') || 'OUTROS';
      const opm = getApreensaoValue(item, 'opm') || 'OUTROS';
      
      const armStr = getApreensaoValue(item, 'numArma');
      const numArmas = parseInt(armStr.replace(/\D/g, '')) || 1;
      
      const pmStr = getApreensaoValue(item, 'numPm');
      const numPms = parseInt(pmStr.replace(/\D/g, '')) || 4;

      // CPA
      if (!cpaMap[cpa]) cpaMap[cpa] = { processos: 0, armas: 0 };
      cpaMap[cpa].processos += 1;
      cpaMap[cpa].armas += numArmas;

      // OPM
      if (!opmMap[opm]) opmMap[opm] = { processos: 0, pms: 0, armas: 0 };
      opmMap[opm].processos += 1;
      opmMap[opm].pms += numPms;
      opmMap[opm].armas += numArmas;
    });

    const cpasList = Object.entries(cpaMap).map(([name, data]) => ({
      name,
      processos: data.processos,
      armas: data.armas
    })).sort((a, b) => b.processos - a.processos);

    const opmsList = Object.entries(opmMap).map(([name, data]) => ({
      name,
      processos: data.processos,
      pms: data.pms,
      armas: data.armas
    })).sort((a, b) => b.processos - a.processos);

    return {
      cpas: cpasList,
      opms: opmsList
    };
  }, [filteredData, isApreensao]);

  const activeCarouselItem = filteredData[carouselIdx];
  const activeEbrat = isEbrat ? ebratMonthlyProgression[carouselIdx] : null;
  const carouselLength = isEbrat ? ebratMonthlyProgression.length : filteredData.length;

  // Reset carousel index if exceeds filtered bounds
  React.useEffect(() => {
    const len = isEbrat ? ebratMonthlyProgression.length : filteredData.length;
    if (carouselIdx >= len) {
      setCarouselIdx(0);
    }
  }, [filteredData, ebratMonthlyProgression, carouselIdx, isEbrat]);

  // Reset carousel progress or advance slide when progress reaches/exceeds 100
  React.useEffect(() => {
    if (carouselProgress >= 100) {
      setCarouselProgress(0);
      const len = isEbrat ? ebratMonthlyProgression.length : filteredData.length;
      if (len > 1) {
        setCarouselIdx(prev => (prev + 1) % len);
      }
    }
  }, [carouselProgress, isEbrat, ebratMonthlyProgression.length, filteredData.length]);

  // Autoplay effect for tactical mission rotation with real-time progression
  React.useEffect(() => {
    const len = isEbrat ? ebratMonthlyProgression.length : filteredData.length;
    if (!isCarouselPlaying || len <= 1) {
      setCarouselProgress(0);
      return;
    }
    
    const intervalTime = 100; // update progress every 100ms
    const totalTime = 10000; // 10 seconds
    const step = (intervalTime / totalTime) * 100;
    
    const timer = setInterval(() => {
      setCarouselProgress(prev => prev + step);
    }, intervalTime);
    
    return () => clearInterval(timer);
  }, [isCarouselPlaying, filteredData.length, ebratMonthlyProgression.length, isEbrat]);

  // Transição Ativa Glow Flare Trigger
  React.useEffect(() => {
    setCarouselProgress(0); // Reset progress on manual or auto changes
    setIsGlowActive(true);
    const handler = setTimeout(() => {
      setIsGlowActive(false);
    }, 1200);
    return () => clearTimeout(handler);
  }, [carouselIdx]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSyncStatus({ type: 'loading', message: 'Carregando arquivo local...' });
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        try {
          const parsed = parseCSV(text);
          if (parsed.length > 0) {
            setData(parsed);
            setCarouselIdx(0);
            setIsCarouselPlaying(true);
            setLastSync('Código Local');
            setSyncStatus({ type: 'success', message: 'Dados locais carregados!' });
          } else {
            throw new Error('Sem registros compatíveis');
          }
        } catch (err) {
          setSyncStatus({ type: 'error', message: 'Formato inválido do CSV.' });
        }
      };
      reader.readAsText(file);
    }
  };

  const handleJumperChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCarouselIdx(Number(e.target.value));
    setIsCarouselPlaying(false);
  };

  const cleanAllFilters = () => {
    setSelectedTypes([]);
    setSelectedMonths([]);
    setSelectedSemesters([]);
    setSelectedYears([]);
    setSearchTerm('');
    setShowOnlyActive(false);
    setCarouselIdx(0);
    setIsCarouselPlaying(true);
  };

  const generatePDFReport = () => {
    // Open the Multi-date interval config modal instead of printing directly
    // Pre-select all unique dates available in the sheet by default for ease of use
    if (isEbrat) {
      if (uniqueMonthsSorted.length > 0) {
        setPdfStartMonth(uniqueMonthsSorted[0].key);
        setPdfEndMonth(uniqueMonthsSorted[uniqueMonthsSorted.length - 1].key);
        const keys = uniqueMonthsSorted.map(m => m.key);
        setSelectedPdfDates(keys);
      }
    } else {
      if (uniqueDatesSorted.length > 0) {
        setPdfStartDate(uniqueDatesSorted[0].key);
        setPdfEndDate(uniqueDatesSorted[uniqueDatesSorted.length - 1].key);
        const keys = uniqueDatesSorted.map(d => d.key);
        setSelectedPdfDates(keys);
      }
    }
    setPdfSearchTerm('');
    setIsPdfModalOpen(true);
  };

  const executePdfGeneration = () => {
    if (selectedPdfDates.length === 0) {
      alert("Por favor, selecione ao menos uma data para gerar o relatório consolidado.");
      return;
    }

    const doc = new jsPDF();
    const width = doc.internal.pageSize.getWidth();
    let currentY = 15;

    // Filter items actual records in selected dates or months
    const selectedItems = data.filter(item => {
      try {
        if (isEbrat) {
          const key = format(item.date, 'yyyy-MM');
          return selectedPdfDates.includes(key);
        } else {
          const key = format(item.date, 'yyyy-MM-dd');
          return selectedPdfDates.includes(key);
        }
      } catch {
        return false;
      }
    }).sort((a, b) => a.date.getTime() - b.date.getTime());

    if (isEbrat) {
      // ==========================================
      // STRIP-DOWN STREAMLINED EBRAT SPECIFIC PATH
      // ==========================================
      // Clean Administrative Header
      doc.setFillColor(15, 23, 42); // Charcoal Slate Navy Darker (High visual contrast)
      doc.rect(14, currentY, width - 28, 24, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text('ESTADO MAIOR GERAL - PM/3', width / 2, currentY + 9, { align: 'center' });
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('SUBSEÇÃO DE PESQUISA E DESENVOLVIMENTO (SsPD)', width / 2, currentY + 16, { align: 'center' });
      
      currentY += 32;

      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text((pdfReportTitle || 'RELATÓRIO DE EBRATs REALIZADOS').toUpperCase(), 14, currentY);
      currentY += 8;

      // Overview details
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.text(`Tabela Ativa: RELAÇÃO DE EBRATs LANÇADOS`, 14, currentY);
      doc.text(`Data do Relatório: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`, width - 14, currentY, { align: 'right' });
      currentY += 6;

      const sortedSelectedMonths = uniqueMonthsSorted
        .filter(m => selectedPdfDates.includes(m.key));
      const periodStr = sortedSelectedMonths.length > 0
        ? `${sortedSelectedMonths[0].formatted} a ${sortedSelectedMonths[sortedSelectedMonths.length - 1].formatted}`
        : 'Não especificado';
      
      const totalPeriodQty = selectedItems.reduce((acc, curr) => acc + (curr.quantity || 0), 0);
      
      doc.text(`Período Consolidado: ${periodStr}`, 14, currentY);
      doc.text(`Total de EBRATs no Período: ${totalPeriodQty.toLocaleString()}`, width - 14, currentY, { align: 'right' });
      currentY += 12;

      // Group by month
      const monthlyConsolidatedMap: Record<string, { label: string; semester: string; qty: number }> = {};
      selectedItems.forEach((item) => {
        try {
          const key = format(item.date, 'yyyy-MM');
          if (!monthlyConsolidatedMap[key]) {
            const semesterStr = item.status || (key.endsWith('-01') || key.endsWith('-02') || key.endsWith('-03') || key.endsWith('-04') || key.endsWith('-05') || key.endsWith('-06') ? '1º SEM' : '2º SEM');
            monthlyConsolidatedMap[key] = {
              label: format(item.date, 'MMMM / yyyy', { locale: ptBR }).toUpperCase(),
              semester: semesterStr,
              qty: 0
            };
          }
          monthlyConsolidatedMap[key].qty += item.quantity || 0;
        } catch {}
      });

      const sortedMonthKeys = Object.keys(monthlyConsolidatedMap).sort();
      const ebratTableBody = sortedMonthKeys.map((key) => {
        const info = monthlyConsolidatedMap[key];
        return [
          info.label,
          info.semester,
          info.qty.toLocaleString()
        ];
      });

      // Append general consolidated total row
      ebratTableBody.push([
        'TOTAL GERAL DO PERÍODO SELECIONADO',
        '-',
        totalPeriodQty.toLocaleString()
      ]);

      const ebratTableHead = [
        ['MÊS / COMPETÊNCIA', 'SEMESTRE REFERÊNCIA', 'TOTAL DE EBRATs REALIZADOS']
      ];

      autoTable(doc, {
        startY: currentY,
        head: ebratTableHead,
        body: ebratTableBody,
        theme: 'grid',
        headStyles: { fillColor: [15, 23, 42], fontSize: 9, fontStyle: 'bold', halign: 'center' },
        styles: { fontSize: 8.5, font: 'helvetica', overflow: 'linebreak' },
        columnStyles: {
          0: { cellWidth: 'auto', halign: 'left' },               // MÊS / COMPETÊNCIA
          1: { cellWidth: 55, halign: 'center' },                // SEMESTRE REFERÊNCIA
          2: { cellWidth: 65, halign: 'center' }                 // TOTAL DE EBRATs REALIZADOS
        }
      });
    } else {
      if (isImplantacao) {
        // ==========================================
        // IMPLANTAÇÃO DE OPM PATH - TWO TABLES SPECIALIZED REPORT
        // ==========================================
        
        // Filter raw data by selected Year and Month of the reference "Data de Início"
        const selectedItems = data.filter(item => {
          try {
            if (!item.date || !isValid(item.date)) return false;
            
            const itemYear = item.date.getFullYear().toString();
            if (pdfSelectedYear && itemYear !== pdfSelectedYear) return false;
            
            if (pdfSelectedMonth !== 'todos') {
              const itemMonthStr = (item.date.getMonth() + 1).toString().padStart(2, '0');
              if (itemMonthStr !== pdfSelectedMonth) return false;
            }
            return true;
          } catch {
            return false;
          }
        }).sort((a, b) => a.date.getTime() - b.date.getTime());

        // If no items match, alert the user and abort to prevent blank PDFs
        if (selectedItems.length === 0) {
          alert("Nenhum registro encontrado para os filtros selecionados.");
          return;
        }

        // Clean Administrative Header
        doc.setFillColor(15, 23, 42); // Charcoal Slate Navy Darker (High visual contrast)
        doc.rect(14, currentY, width - 28, 24, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.text('ESTADO MAIOR GERAL - PM/3', width / 2, currentY + 9, { align: 'center' });
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text('SUBSEÇÃO DE PESQUISA E DESENVOLVIMENTO (SsPD)', width / 2, currentY + 16, { align: 'center' });
        
        currentY += 32;

        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text((pdfReportTitle || 'RELATÓRIO DE IMPLANTAÇÃO DE OPM').toUpperCase(), 14, currentY);
        currentY += 8;

        // Overview details
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.text(`Tabela Ativa: ${(TAB_TITLES[tab] || 'Não identificada').toUpperCase()}`, 14, currentY);
        doc.text(`Data de Emissão: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`, width - 14, currentY, { align: 'right' });
        currentY += 6;

        const monthLabel = pdfSelectedMonth === 'todos' ? 'TODOS' : format(new Date(2026, parseInt(pdfSelectedMonth) - 1, 1), 'MMMM', { locale: ptBR }).toUpperCase();
        doc.text(`Filtro Consolidado (Inic.): Ano ${pdfSelectedYear} | Mês: ${monthLabel}`, 14, currentY);
        currentY += 12;

        // Table 1: Cronograma e Responsabilidade
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(15, 23, 42);
        doc.text('1. CRONOGRAMA DE IMPLANTAÇÃO E RESPONSABILIDADES', 14, currentY);
        currentY += 5;

        autoTable(doc, {
          startY: currentY,
          head: [['AÇÃO / PROJETO', 'OPM BENEFICIADA', 'SITUAÇÃO / STATUS', 'Nº PROCESSO (SEI)', 'RESPONSÁVEL']],
          body: selectedItems.map(item => [
            (item.type || '').toUpperCase(),
            (getUnidadeValue(item) || '').toUpperCase(),
            (item.status || 'CONCLUÍDO').toUpperCase(),
            getDocRefValue(item) || '-',
            (getResponsavelValue(item) || '').toUpperCase()
          ]),
          theme: 'grid',
          headStyles: { fillColor: [15, 23, 42], fontSize: 8, fontStyle: 'bold', halign: 'center' },
          styles: { fontSize: 7.5, font: 'helvetica', overflow: 'linebreak' },
          columnStyles: {
            0: { cellWidth: 42 }, // Ação
            1: { cellWidth: 32, halign: 'center' }, // OPM
            2: { cellWidth: 28, halign: 'center' }, // Status
            3: { cellWidth: 38, halign: 'center' }, // Processo
            4: { cellWidth: 42, halign: 'center' }  // Responsável
          }
        });

        currentY = (doc as any).lastAutoTable.finalY + 12;

        // Page break check for Table 2
        if (currentY > doc.internal.pageSize.getHeight() - 55) {
          doc.addPage();
          currentY = 20;
        }

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(15, 23, 42);
        doc.text('2. PUBLICAÇÕES OFICIAIS E DETALHAMENTO DE ATIVIDADES', 14, currentY);
        currentY += 5;

        autoTable(doc, {
          startY: currentY,
          head: [['AÇÃO / PROJETO', 'OPM BENEFICIADA', 'Nº PUBLICAÇÃO', 'OBSERVAÇÕES E NOTAS DO IMPACTO']],
          body: selectedItems.map(item => [
            (item.type || '').toUpperCase(),
            (getUnidadeValue(item) || '').toUpperCase(),
            getPublicacaoValue(item) || '-',
            getDetalhesValue(item) || '-'
          ]),
          theme: 'grid',
          headStyles: { fillColor: [15, 23, 42], fontSize: 8, fontStyle: 'bold', halign: 'center' },
          styles: { fontSize: 7.5, font: 'helvetica', overflow: 'linebreak' },
          columnStyles: {
            0: { cellWidth: 45 }, // Ação
            1: { cellWidth: 35, halign: 'center' }, // OPM
            2: { cellWidth: 35, halign: 'center' }, // Publicação
            3: { cellWidth: 'auto' } // Obs
          }
        });
      } else if (isApreensao) {
        // ==========================================
        // APREENSÃO DE FUZIL PATH - DETAILED RECORDS REPORT
        // ==========================================
        
        // Filter raw data by selected Year and Month (No Semester filter)
        const selectedItems = data.filter(item => {
          try {
            if (!item.date || !isValid(item.date)) return false;
            
            const itemYear = item.date.getFullYear().toString();
            if (pdfSelectedYear && itemYear !== pdfSelectedYear) return false;
            
            if (pdfSelectedMonth !== 'todos') {
              const itemMonthStr = (item.date.getMonth() + 1).toString().padStart(2, '0');
              if (itemMonthStr !== pdfSelectedMonth) return false;
            }
            return true;
          } catch {
            return false;
          }
        }).sort((a, b) => a.date.getTime() - b.date.getTime());

        // If no items match, alert the user and abort to prevent blank PDFs
        if (selectedItems.length === 0) {
          alert("Nenhum registro de apreensão encontrado para os filtros selecionados.");
          return;
        }

        // Clean Administrative Header
        doc.setFillColor(15, 23, 42); // Charcoal Slate Navy Darker (High visual contrast)
        doc.rect(14, currentY, width - 28, 24, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.text('ESTADO MAIOR GERAL - PM/3', width / 2, currentY + 9, { align: 'center' });
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text('SUBSEÇÃO DE PESQUISA E DESENVOLVIMENTO (SsPD)', width / 2, currentY + 16, { align: 'center' });
        
        currentY += 32;

        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text((pdfReportTitle || 'RELATÓRIO DE APREENSÕES DE FUZIL').toUpperCase(), 14, currentY);
        currentY += 8;

        // Overview details
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.text(`Tabela Ativa: APREENSÃO DE FUZIL`, 14, currentY);
        doc.text(`Data de Emissão: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`, width - 14, currentY, { align: 'right' });
        currentY += 6;

        const monthLabel = pdfSelectedMonth === 'todos' ? 'TODOS' : format(new Date(2026, parseInt(pdfSelectedMonth) - 1, 1), 'MMMM', { locale: ptBR }).toUpperCase();
        doc.text(`Filtro Consolidado: Ano ${pdfSelectedYear} | Mês: ${monthLabel}`, 14, currentY);
        currentY += 12;

        const apreensaoTableHead = [
          ['MÊS / ANO', 'Nº PROCESSO (SEI)', 'REGISTRO (R.O.)', 'LAUDO PERICIAL', 'OPM', 'CPA', 'OBSERVAÇÕES']
        ];

        const apreensaoTableBody = selectedItems.map(item => [
          `${getApreensaoValue(item, 'mes')} / ${getApreensaoValue(item, 'ano')}`.toUpperCase(),
          getApreensaoValue(item, 'processo') || '-',
          getApreensaoValue(item, 'ro') || '-',
          getApreensaoValue(item, 'laudo') || '-',
          getApreensaoValue(item, 'opm').toUpperCase() || '-',
          getApreensaoValue(item, 'cpa').toUpperCase() || '-',
          getApreensaoValue(item, 'detalhes') || '-'
        ]);

        autoTable(doc, {
          startY: currentY,
          head: apreensaoTableHead,
          body: apreensaoTableBody,
          theme: 'grid',
          headStyles: { fillColor: [15, 23, 42], fontSize: 8, fontStyle: 'bold', halign: 'center' },
          styles: { fontSize: 7.5, font: 'helvetica', overflow: 'linebreak' },
          columnStyles: {
            0: { cellWidth: 22, halign: 'center' }, // Mês / Ano
            1: { cellWidth: 32, halign: 'center' }, // Processo
            2: { cellWidth: 20, halign: 'center' }, // R.O.
            3: { cellWidth: 22, halign: 'center' }, // Laudo
            4: { cellWidth: 18, halign: 'center' }, // OPM
            5: { cellWidth: 15, halign: 'center' }, // CPA
            6: { cellWidth: 'auto', halign: 'left' }  // OBSERVAÇÕES
          }
        });
      } else {
        // ==========================================
        // STANDARD PATROL / APREENSÃO PATH - SIMPLIFIED REPORT
        // ==========================================
        
        // Filter raw data by selected Year, Month, Semester
        const selectedItems = data.filter(item => {
          try {
            if (!item.date || !isValid(item.date)) return false;
            
            const itemYear = item.date.getFullYear().toString();
            if (pdfSelectedYear && itemYear !== pdfSelectedYear) return false;
            
            if (pdfSelectedMonth !== 'todos') {
              const itemMonthStr = (item.date.getMonth() + 1).toString().padStart(2, '0');
              if (itemMonthStr !== pdfSelectedMonth) return false;
            }

            if (pdfSelectedSemester !== 'todos') {
              const sVal = item.date.getMonth() < 6 ? '1' : '2';
              if (sVal !== pdfSelectedSemester) return false;
            }
            return true;
          } catch {
            return false;
          }
        }).sort((a, b) => a.date.getTime() - b.date.getTime());

        // If no items match, alert the user and abort to prevent blank PDFs
        if (selectedItems.length === 0) {
          alert("Nenhum registro encontrado para os filtros selecionados.");
          return;
        }

        // Clean Administrative Header
        doc.setFillColor(15, 23, 42); // Charcoal Slate Navy Darker (High visual contrast)
        doc.rect(14, currentY, width - 28, 24, 'F');
        
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.text('ESTADO MAIOR GERAL - PM/3', width / 2, currentY + 9, { align: 'center' });
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text('SUBSEÇÃO DE PESQUISA E DESENVOLVIMENTO (SsPD)', width / 2, currentY + 16, { align: 'center' });
        
        currentY += 32;

        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text((pdfReportTitle || 'RELATÓRIO DE DEVOLUÇÕES SsPD/PM3').toUpperCase(), 14, currentY);
        currentY += 8;

        // Overview details
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.text(`Tabela Ativa: ${(TAB_TITLES[tab] || 'Não identificada').toUpperCase()}`, 14, currentY);
        doc.text(`Data de Emissão: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`, width - 14, currentY, { align: 'right' });
        currentY += 6;

        const semesterLabel = pdfSelectedSemester === 'todos' ? 'TODOS' : `${pdfSelectedSemester}º SEMESTRE`;
        const monthLabel = pdfSelectedMonth === 'todos' ? 'TODOS' : format(new Date(2026, parseInt(pdfSelectedMonth) - 1, 1), 'MMMM', { locale: ptBR }).toUpperCase();
        
        doc.text(`Filtro Consolidado: Ano ${pdfSelectedYear} | Mês: ${monthLabel} | Semestre: ${semesterLabel}`, 14, currentY);
        
        const totalPeriodQty = selectedItems.reduce((acc, curr) => acc + (curr.quantity || 0), 0);
        doc.text(`Total Acumulado de Produção: ${totalPeriodQty.toLocaleString()}`, width - 14, currentY, { align: 'right' });
        currentY += 12;

        // Group/consolidate table rows: Ano | Mês | Semestre | Tipo de Documento / Categoria | Qtd
        const consolidatedMap: Record<string, { year: string; month: string; semester: string; type: string; quantity: number }> = {};
        selectedItems.forEach((item) => {
          try {
            const y = item.date.getFullYear().toString();
            const m = format(item.date, 'MMMM', { locale: ptBR }).toUpperCase();
            const sLabel = item.date.getMonth() < 6 ? '1º SEMESTRE' : '2º SEMESTRE';
            const t = item.type.toUpperCase();
            const key = `${y}-${m}-${sLabel}-${t}`;
            if (!consolidatedMap[key]) {
              consolidatedMap[key] = {
                year: y,
                month: m,
                semester: sLabel,
                type: t,
                quantity: 0
              };
            }
            consolidatedMap[key].quantity += item.quantity || 0;
          } catch {}
        });

        const sortedRows = Object.values(consolidatedMap).sort((a, b) => {
          return b.year.localeCompare(a.year) || a.month.localeCompare(b.month) || a.type.localeCompare(b.type);
        });

        const sspdTableBody = sortedRows.map((info) => [
          info.year,
          info.month,
          info.semester,
          info.type,
          info.quantity.toLocaleString()
        ]);

        // Append general consolidated total row
        sspdTableBody.push([
          'TOTAL GERAL',
          '-',
          '-',
          'TOTAL DE DOCUMENTOS NO PERÍODO',
          totalPeriodQty.toLocaleString()
        ]);

        const sspdTableHead = [
          ['ANO', 'MÊS', 'SEMESTRE', 'TIPO DE DOCUMENTO / CATEGORIA', 'QUANTIDADE']
        ];

        autoTable(doc, {
          startY: currentY,
          head: sspdTableHead,
          body: sspdTableBody,
          theme: 'grid',
          headStyles: { fillColor: [15, 23, 42], fontSize: 9, fontStyle: 'bold', halign: 'center' },
          styles: { fontSize: 8.5, font: 'helvetica', overflow: 'linebreak' },
          columnStyles: {
            0: { cellWidth: 20, halign: 'center' }, // ANO
            1: { cellWidth: 35, halign: 'center' }, // MÊS
            2: { cellWidth: 35, halign: 'center' }, // SEMESTRE
            3: { cellWidth: 'auto', halign: 'left' }, // TIPO DE DOCUMENTO
            4: { cellWidth: 30, halign: 'center' }  // QUANTIDADE
          }
        });
      }
    }

    // Beautiful footer pagination for all pages
    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text('SsPD / PM3 Subseção de Pesquisa e Desenvolvimento', 14, doc.internal.pageSize.getHeight() - 10);
      doc.text(`Página ${i} de ${pages}`, doc.internal.pageSize.getWidth() - 30, doc.internal.pageSize.getHeight() - 10);
    }

    doc.save(`relatorio-consolidado-multidatas-${tab}-${format(new Date(), 'yyyyMMdd-HHmm')}.pdf`);
    setIsPdfModalOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      
      {/* Premium Multi-state Navigation Bar */}
      <header className="bg-brand-navy text-white shadow-xl border-b border-slate-800 sticky top-0 z-[100] transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col lg:flex-row justify-between items-center gap-4">
          
          {/* Logo Brand / Active Tab Title Info */}
          <div className="flex items-center gap-3.5 w-full lg:w-auto shrink-0">
            <div className="bg-brand-blue-accent/10 p-2.5 rounded-xl border border-brand-blue-accent/20 shrink-0">
              <Shield className="w-6 h-6 text-brand-blue-accent" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-black font-display text-white tracking-tight uppercase leading-none">
                EMG-PM/3 - <span className="text-brand-blue-accent">{(TAB_TITLES[tab] || '').toUpperCase()}</span>
              </h1>
              <p className="text-[9px] text-[#94a3b8] font-mono tracking-wider uppercase mt-1 leading-none">
                PAINEL OPERACIONAL DE ATIVIDADES E RELATÓRIOS
              </p>
            </div>
          </div>

          {/* Core Controls: Link configs, countdown, pdf generate, manual sync */}
          <div className="flex flex-wrap items-center gap-3.5 w-full lg:w-auto justify-center lg:justify-end shrink-0">
            
            {/* Gear Button: Toggles settings drawer */}
            <button
              onClick={() => setShowSyncInput(!showSyncInput)}
              className={cn(
                "p-2 rounded-xl border transition-all shrink-0 bg-slate-800/80 border-slate-700/60 hover:bg-slate-700/80",
                showSyncInput ? "text-brand-blue-accent border-brand-blue-accent" : "text-slate-300"
              )}
              title="Configuração Conexão Tática do Sheets"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Elegant countdown timer display (glowing dot) */}
            <div 
              onClick={() => setIsAutoSyncEnabled(!isAutoSyncEnabled)}
              className={cn(
                "border px-3 py-1.5 rounded-full font-black text-[10px] flex items-center gap-1.5 font-mono cursor-pointer transition-all select-none shrink-0",
                isAutoSyncEnabled 
                  ? "border-emerald-500/30 bg-emerald-950/20 text-emerald-400 hover:bg-emerald-900/30" 
                  : "border-slate-700 bg-slate-900 text-slate-500 hover:bg-slate-800"
              )}
              title={isAutoSyncEnabled ? "Pausar Sincronismo Automático" : "Ativar Sincronismo Automático"}
            >
              <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", isAutoSyncEnabled ? "bg-[#22c55e] animate-ping" : "bg-slate-600")} />
              <span>{isAutoSyncEnabled ? `SYNC ${countdownSeconds}S` : 'PAUSADO'}</span>
            </div>

            {/* PDF Button */}
            <button
              onClick={() => setIsPdfModalOpen(true)}
              className="bg-slate-800 border border-slate-700/60 hover:bg-slate-700 text-slate-300 hover:text-white px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-all font-bold text-xs"
              title="Relatório PDF"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>PDF</span>
            </button>

            {/* Large Sincronizar Button */}
            <button 
              onClick={() => fetchWebData(sheetUrl)}
              disabled={syncStatus.type === 'loading'}
              className="bg-brand-blue-accent text-brand-navy font-black uppercase text-[11px] tracking-wider px-4 py-2 rounded-xl hover:bg-[#7dd3fc] transition-all shadow-md shadow-brand-blue-accent/20 flex items-center gap-2 shrink-0 border border-sky-400/20 disabled:opacity-50"
              title="Forçar Sincronismo da Planilha"
            >
              <RefreshCw className={cn("w-3.5 h-3.5", syncStatus.type === 'loading' && "animate-spin")} />
              <span>SINCRONIZAR</span>
            </button>

          </div>
        </div>

        {/* Dynamic Sheets Config Lateral Drawer */}
        <AnimatePresence>
          {showSyncInput && (
            <>
              {/* Backdrop */}
              <div 
                className="fixed inset-0 z-[250] bg-slate-950/50 backdrop-blur-xs"
                onClick={() => setShowSyncInput(false)}
              />
              {/* Drawer */}
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 26, stiffness: 220 }}
                className="fixed right-0 top-0 bottom-0 w-full sm:w-[460px] bg-[#0F172A] z-[300] shadow-2xl flex flex-col border-l border-slate-800 text-white"
              >
                {/* Drawer Header */}
                <div className="bg-[#1E293B] p-6 border-b border-slate-800 flex justify-between items-center shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="bg-[#0ea5e9]/10 p-2.5 rounded-xl border border-[#0ea5e9]/20">
                      <Network className="w-5 h-5 text-brand-blue-accent" />
                    </div>
                    <div>
                      <h3 className="text-sm font-display font-black uppercase tracking-wider text-white">CONEXÃO DINÂMICA</h3>
                      <p className="text-[10px] text-slate-400 font-mono">ESTADO MAIOR - SUBSEC PM3</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowSyncInput(false)}
                    className="p-2 bg-slate-800 hover:bg-slate-700 active:bg-slate-950 rounded-xl text-[10px] font-black font-mono transition-all text-slate-300 border border-slate-700/60 uppercase"
                  >
                    FECHAR TELA
                  </button>
                </div>

                {/* Drawer Content */}
                <div className="p-6 overflow-y-auto flex-1 space-y-6 custom-scrollbar">
                  
                  {/* Status Indicator Panel */}
                  <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 space-y-2.5">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block font-mono">STATUS DA CONEXÃO</span>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-300 font-bold">Canal de Dados</span>
                      <span className="text-[9px] bg-[#00c27e]/10 text-[#00c27e] border border-[#00c27e]/20 px-2 py-0.5 rounded-full font-black font-mono">● ATIVO</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-300 font-bold">Painel Associado</span>
                      <span className="text-xs font-black text-brand-blue-accent">{(TAB_TITLES[tab] || 'Não Identificada').toUpperCase()}</span>
                    </div>
                  </div>

                  {/* Input URL Group */}
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider font-mono">LINK DA PLANILHA NO GOOGLE SHEETS</label>
                    <textarea
                      rows={5}
                      placeholder="Sem links de rascunhos. Cole o link compartilhado público..."
                      className="w-full bg-[#1E293B] border border-slate-850 rounded-2xl p-4 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-brand-blue-accent bg-slate-900/60 text-slate-100 transition-all font-mono leading-relaxed resize-none"
                      value={sheetUrl}
                      onChange={(e) => setSheetUrl(e.target.value)}
                    />
                    <p className="text-[10px] text-slate-500 leading-normal font-mono">
                      * O link já fica salvo de forma persistente. Você não precisará colocá-lo novamente nas próximas sessões. Ele atualiza sozinho.
                    </p>
                  </div>

                  {/* Normalized Link */}
                  <div className="bg-[#1E293B]/40 border border-slate-800/80 rounded-2xl p-4 space-y-2">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block font-mono">URL DE OPERAÇÃO (CSV EXPORT)</span>
                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 font-mono text-[9px] text-brand-blue-accent break-all select-all leading-normal">
                      {normalizeGoogleSheetUrl(sheetUrl) || "Nenhuma URL válida identificada"}
                    </div>
                  </div>

                  {/* Countdown Custom Interval Config (Only shown for expert users) */}
                  <div className="space-y-2">
                    <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider font-mono">INTERVALO DE ATUALIZAÇÃO AUTOMÁTICA</label>
                    <select 
                      className="w-full bg-[#1E293B] border border-slate-800 rounded-2xl px-4 py-3 text-xs font-black text-slate-300 outline-none focus:ring-1 focus:ring-slate-750 transition-all cursor-pointer font-mono"
                      value={autoSyncInterval}
                      onChange={(e) => setAutoSyncInterval(Number(e.target.value))}
                    >
                      <option value={15000} className="bg-[#0F172A] text-white">15 SEGUNDOS (TESTE CONTÍNUO)</option>
                      <option value={30000} className="bg-[#0F172A] text-white">30 SEGUNDOS (ALTA FREQUÊNCIA)</option>
                      <option value={60000} className="bg-[#0F172A] text-white">1 MINUTO (TACTICAL CONSOLIDADO)</option>
                      <option value={120000} className="bg-[#0F172A] text-white">2 MINUTOS (PADRÃO OPERACIONAL)</option>
                      <option value={300000} className="bg-[#0F172A] text-white">5 MINUTOS (BAIXO VOLUME)</option>
                      <option value={0} className="bg-[#0F172A] text-white">SINCRONIZAR MANUALMENTE APENAS</option>
                    </select>
                  </div>

                  {/* Tactical Guideline */}
                  <div className="space-y-2 text-[10px] text-slate-400 leading-relaxed bg-[#1E293B]/60 p-4 rounded-2xl border border-slate-800/80">
                    <div className="flex gap-2.5 items-start">
                      <AlertCircle className="w-4 h-4 text-brand-blue-accent shrink-0 mt-0.5" />
                      <div>
                        <p className="font-extrabold text-white">INSTRUÇÃO DE SINCRONISMO:</p>
                        <ul className="list-disc list-inside space-y-1.5 mt-1 font-medium text-slate-300 leading-normal">
                          <li>Sua planilha deve estar configurada para "Qualquer pessoa com o link pode ler".</li>
                          <li>Não modifique os cabeçalhos das colunas primárias da planilha original.</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Drawer Actions Footer */}
                <div className="p-6 bg-[#131F35] border-t border-slate-800 gap-3 flex shrink-0 justify-stretch items-stretch">
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem(`pm3_sheet_url_${tab}`);
                      localStorage.removeItem(`pm3_last_sync_${tab}`);
                      setSheetUrl(DEFAULT_URLS[tab]);
                      fetchWebData(DEFAULT_URLS[tab]);
                    }}
                    className="flex-1 px-4 py-3 border border-slate-800 bg-[#0F172A] hover:bg-slate-900 text-slate-300 text-xs font-black uppercase tracking-wider rounded-xl transition-all"
                  >
                    RESTAURAR DEMO
                  </button>
                  <button
                    type="button"
                    onClick={() => fetchWebData(sheetUrl)}
                    disabled={syncStatus.type === 'loading' || !sheetUrl}
                    className="flex-1 px-4 py-3 bg-brand-blue-accent hover:bg-[#7dd3fc] text-[#0F172A] text-xs font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 shadow-md shadow-brand-blue-accent/10 disabled:opacity-50"
                  >
                    <RefreshCw className={cn("w-3.5 h-3.5", syncStatus.type === 'loading' && "animate-spin")} />
                    MAPEAR NOVA PLANILHA
                  </button>
                </div>

              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Global Toast Alerts */}
        <AnimatePresence>
          {syncStatus.type && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-full left-1/2 -translate-x-1/2 mt-3 z-[110]"
            >
              <div className={cn(
                "px-5 py-3 rounded-full shadow-2xl flex items-center gap-3 border backdrop-blur-md font-bold text-xs",
                syncStatus.type === 'success' ? "bg-brand-emerald text-brand-navy border-brand-emerald" : 
                syncStatus.type === 'error' ? "bg-brand-rose text-white border-brand-rose" : 
                "bg-slate-800 text-white border-slate-700"
              )}>
                {syncStatus.type === 'loading' ? (
                  <div className="w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                ) : syncStatus.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <AlertCircle className="w-4 h-4" />
                )}
                <span>{syncStatus.message}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Silent Background Sync Automatic Completed Toast Alert */}
        <AnimatePresence>
          {showBackgroundSyncToast && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="fixed bottom-6 right-6 z-[250]"
            >
              <div className="bg-[#0F172A] border border-emerald-500/30 text-white px-5 py-4 rounded-2xl shadow-2xl flex items-center gap-3.5 max-w-sm">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4 text-[#00c27e]" />
                </div>
                <div className="text-left">
                  <h4 className="text-xs font-black uppercase text-white tracking-wide">PAINEL ATUALIZADO</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">
                    Todos os registros da planilha foram sincronizados com sucesso!
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {data.length === 0 ? (
          /* Premium High-Contrast Strategic Loading View */
          <div className="bg-[#0F172A] border border-slate-800 rounded-3xl p-12 sm:p-20 flex flex-col items-center justify-center text-center min-h-[500px] shadow-2xl relative overflow-hidden">
            {/* Glowing background matrix effect */}
            <div className="absolute inset-0 bg-radial-gradient from-slate-900 via-[#0F172A] to-[#0F172A] opacity-80" />
            
            <div className="relative z-10 flex flex-col items-center mr-0">
              {/* Spinning Loader Ring with Shield Icon */}
              <div className="relative w-32 h-32 mb-8 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-4 border-slate-800" />
                <motion.div 
                  className="absolute inset-0 rounded-full border-4 border-t-brand-blue-accent border-r-transparent border-b-transparent border-l-transparent" 
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                />
                <Shield className="w-12 h-12 text-brand-blue-accent animate-pulse" />
              </div>

              {/* Loader Core Header */}
              <h2 className="text-xl sm:text-2xl font-black font-display text-white uppercase tracking-wider">
                Sincronizando com a base de dados...
              </h2>
              
              <p className="text-slate-400 text-sm mt-3 max-w-lg font-medium leading-relaxed">
                O console tático PM-3 está extraindo e consolidando em tempo de execução os registros da planilha integrada do Google Sheets.
              </p>

              {/* Dynamic countdown badge */}
              <div className="mt-8 px-5 py-2.5 bg-[#1E293B]/80 border border-slate-800 rounded-2xl flex items-center gap-3 font-mono">
                <span className="w-2 h-2 rounded-full bg-brand-blue-accent animate-ping" />
                <span className="text-xs text-brand-blue-accent font-black tracking-widest uppercase">
                  ATUALIZANDO EM {countdownSeconds}S
                </span>
              </div>

              {/* Control Buttons row */}
              <div className="mt-10 flex flex-wrap gap-4 justify-center">
                <button 
                  onClick={() => fetchWebData(sheetUrl)}
                  className="px-6 py-3 bg-brand-blue-accent hover:bg-[#7dd3fc] text-[#0F172A] text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-brand-blue-accent/20"
                >
                  FORÇAR CONEXÃO AGORA
                </button>
                <button 
                  onClick={() => {
                    setData(getFallbackSampleData(tab));
                  }}
                  className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all border border-slate-700/60"
                >
                  USAR BASE DE DADOS LOCAL
                </button>
              </div>

            </div>
          </div>
        ) : (
          <>
            {!isApreensao && !isEbrat && (
              <div className={cn(
              "text-white relative overflow-hidden p-6 sm:p-8 transition-[border-color,box-shadow] duration-500 border rounded-2xl bg-gradient-to-br from-brand-navy to-slate-900",
              isCarouselFullscreen 
                ? "fixed inset-0 z-[9999] bg-gradient-to-br from-slate-950 via-brand-navy to-slate-900 p-8 sm:p-14 flex flex-col justify-center overflow-y-auto border-0"
                : "shadow-xl shadow-slate-950/20",
              isGlowActive 
                ? "border-[#0ea5e9] shadow-[0_0_20px_rgba(14,165,233,0.45)]" 
                : "border-slate-850 shadow-[0_0_15px_rgba(14,165,233,0.05)]"
            )}>
              
              {/* Infinity Progress Bar (3px thin line at top) */}
              {isCarouselPlaying && (
                <div 
                  className="absolute top-0 left-0 h-[3px] bg-gradient-to-r from-[#0ea5e9] to-[#38bdf8] transition-all duration-100 ease-linear shadow-[0_0_10px_#0ea5e9]" 
                  style={{ width: `${carouselProgress}%` }} 
                />
              )}
              
              {/* Back ambient abstract design elements */}
              <div className="absolute right-0 top-0 w-96 h-96 bg-brand-blue-accent/5 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute left-1/4 bottom-0 w-64 h-64 bg-brand-emerald/5 rounded-full blur-2xl pointer-events-none" />

              <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-brand-emerald animate-pulse shrink-0" />
                  <span className="text-xs font-black uppercase tracking-widest text-[#94a3b8] font-mono">
                    {isEbrat 
                      ? `Evolução Mensal de EBRATs Realizados (${carouselIdx + 1} de ${carouselLength})`
                      : `Monitoramento Rotativo das Atividades Recentes (${carouselIdx + 1} de ${carouselLength})`}
                  </span>
                </div>

                {/* Controls & Date Jumper Dropdown (Abordagem B) */}
                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                  
                  <div className="flex items-center gap-1 bg-slate-950/80 rounded-xl p-1 border border-slate-800">
                    <button 
                      onClick={() => {
                        setCarouselIdx(prev => (prev - 1 + carouselLength) % carouselLength);
                        setIsCarouselPlaying(false);
                        setCarouselProgress(0);
                      }}
                      className="p-1.5 hover:bg-slate-800 text-white rounded-lg transition-colors"
                      title="Item Anterior"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    
                    <button 
                      onClick={() => {
                        setIsCarouselPlaying(!isCarouselPlaying);
                        setCarouselProgress(0);
                      }}
                      className="p-1.5 hover:bg-slate-800 text-white rounded-lg transition-colors"
                      title={isCarouselPlaying ? "Pausar Rotação" : "Iniciar Rotação"}
                    >
                      {isCarouselPlaying ? <Pause className="w-3.5 h-3.5 filled text-brand-blue-accent" /> : <Play className="w-3.5 h-3.5 text-slate-400" />}
                    </button>

                    <button 
                      onClick={() => {
                        setCarouselIdx(prev => (prev + 1) % carouselLength);
                        setIsCarouselPlaying(false);
                        setCarouselProgress(0);
                      }}
                      className="p-1.5 hover:bg-slate-800 text-white rounded-lg transition-colors"
                      title="Próximo Item"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    {/* Operational Fullscreen Toggle Button */}
                    <button 
                      onClick={() => setIsCarouselFullscreen(!isCarouselFullscreen)}
                      className={cn(
                        "p-1.5 rounded-lg transition-all flex items-center gap-1 text-[10px] font-black uppercase tracking-wider font-mono shrink-0",
                        isCarouselFullscreen 
                          ? "bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/10" 
                          : "hover:bg-slate-800 text-[#0ea5e9]"
                      )}
                      title={isCarouselFullscreen ? "Sair do Foco TV" : "Foco TV (Tela Cheia)"}
                    >
                      {isCarouselFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-rose-400" /> : <Maximize2 className="w-3.5 h-3.5 text-[#0ea5e9]" />}
                      <span className="hidden sm:inline-block px-1">
                        {isCarouselFullscreen ? "Sair" : "Foco TV"}
                      </span>
                    </button>
                  </div>

                  {/* Elegant Date Jumper Dropdown: Instant Jumper B */}
                  <div className="relative shrink-0 flex-1 sm:flex-none">
                    <select 
                      onChange={handleJumperChange}
                      value={carouselIdx}
                      className="w-full sm:w-auto bg-slate-950 text-slate-200 border border-slate-800 px-4 py-2.5 rounded-xl text-xs font-bold focus:border-brand-blue-accent outline-none cursor-pointer appearance-none pr-10"
                      title="Date Jumper / Atalho Rápido"
                    >
                      {isEbrat ? (
                        ebratMonthlyProgression.map((item, idx) => (
                          <option key={item.key} value={idx}>
                            {idx + 1}. {item.label.split(' / ')[0]} ({item.value} ebrats)
                          </option>
                        ))
                      ) : (
                        filteredData.map((item, idx) => {
                          let dateStr = 'Data Inválida';
                          try {
                            dateStr = isAnuario 
                              ? format(item.date, 'MMM/yyyy', { locale: ptBR }).toUpperCase()
                              : format(item.date, 'dd/MMM', { locale: ptBR }).toUpperCase();
                          } catch {}
                          return (
                            <option key={item.id} value={idx}>
                              {idx + 1}. {dateStr} - {item.type.substring(0, 18)}... {(!isCountBased && item.quantity) ? `(${item.quantity})` : ''}
                            </option>
                          );
                        })
                      )}
                    </select>
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                      <ChevronRight className="w-4 h-4 rotate-90" />
                    </div>
                  </div>

                </div>
              </div>

              {/* Active Item Showcase Area with fluid fade transitions */}
              {isEbrat ? (
                activeEbrat ? (
                  <div className="py-5 min-h-[120px] flex flex-col justify-between">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
                      
                      <div className="col-span-1 md:border-r border-white/5 pr-4 space-y-1">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest font-mono">Competência / Mês</span>
                        <div className="flex items-center gap-2 mt-1">
                          <Calendar className="w-5 h-5 text-brand-blue-accent shrink-0" />
                          <h4 className="text-base sm:text-lg font-mono font-black text-white shrink-0">
                            {activeEbrat.label}
                          </h4>
                        </div>
                        <div className="text-[11px] font-bold text-slate-400 font-mono">
                          {carouselIdx < ebratMonthlyProgression.length - 1 ? "Sequência Produtiva" : "Ponto Inicial Registrado"}
                        </div>
                      </div>

                      <div className="col-span-1 md:col-span-2 space-y-1.5 md:pl-4">
                        <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-widest block">Volume de EBRATs Realizados</span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-4xl font-extrabold font-mono tracking-tighter text-sky-400 leading-none">
                            {activeEbrat.value.toLocaleString()}
                          </span>
                          <span className="text-xs text-slate-300 font-bold uppercase">realizados</span>
                        </div>
                      </div>

                      <div className="col-span-1 bg-slate-950/40 p-4 rounded-xl border border-slate-800 flex flex-col justify-between h-full min-h-[80px]">
                        <div>
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block font-mono">Informativo de Variação</span>
                          <div className="flex items-center gap-1.5 mt-2">
                            {activeEbrat.trend === 'up' ? (
                              <>
                                <ArrowUpRight className="w-5 h-5 text-emerald-400 shrink-0" />
                                <span className="text-emerald-400 font-black font-mono text-sm">+{activeEbrat.changePercent}%</span>
                                <span className="text-[9px] text-slate-400 font-bold">vs mês anterior</span>
                              </>
                            ) : activeEbrat.trend === 'down' ? (
                              <>
                                <ArrowDownRight className="w-5 h-5 text-rose-400 shrink-0" />
                                <span className="text-rose-400 font-black font-mono text-sm">-{activeEbrat.changePercent}%</span>
                                <span className="text-[9px] text-slate-400 font-bold">vs mês anterior</span>
                              </>
                            ) : activeEbrat.trend === 'stable' ? (
                              <>
                                <Minus className="w-4 h-4 text-slate-300 shrink-0" />
                                <span className="text-slate-300 font-black font-mono text-sm">Estável</span>
                                <span className="text-[9px] text-slate-400 font-bold">Estabilidade</span>
                              </>
                            ) : (
                              <>
                                <span className="w-2 h-2 rounded-full bg-blue-450 shrink-0" />
                                <span className="text-blue-450 font-black font-mono text-xs uppercase tracking-tight">Referência Inicial</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-center text-slate-400">Nenhum dado mensal registrado</div>
                )
              ) : activeCarouselItem ? (
                (() => {
                  const statusText = (activeCarouselItem.status || '').toUpperCase();
                const isFinished = statusText.includes('CONCLU') || statusText.includes('FINALIZ') || statusText.includes('CONCLUI');
                const isAwaiting = statusText.includes('PUBLICAC') || statusText.includes('PUBLICAÇ') || statusText.includes('AGUARD') || statusText.includes('APRE') || statusText.includes('PROP') || statusText.includes('EDITA');
                const isOngoing = !isFinished && !isAwaiting;

                const OPMName = getUnidadeValue(activeCarouselItem);
                const hasDetails = activeCarouselItem.responsavel || activeCarouselItem.docRef || OPMName;

                return (
                  <div className="py-5 flex flex-col justify-between gap-5">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
                      
                      {/* Competence / Date Side */}
                      <div className="col-span-1 md:border-r border-white/5 pr-4 space-y-2">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest font-mono block">Data de Registro</span>
                        <div className="flex items-center gap-2 mt-1">
                          <Calendar className="w-5 h-5 text-brand-blue-accent shrink-0" />
                          <h4 className="text-base sm:text-lg font-mono font-black text-white leading-tight">
                            {isAnuario 
                              ? `${format(activeCarouselItem.date, 'MMMM / yyyy', { locale: ptBR }).toUpperCase()}`
                              : format(activeCarouselItem.date, 'dd/MMM/yyyy', { locale: ptBR }).toUpperCase()}
                          </h4>
                        </div>
                        <div className="mt-2.5">
                          <span className={cn(
                            "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider",
                            isFinished ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                            isAwaiting ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                            "bg-sky-500/10 text-sky-400 border border-sky-500/20 animate-pulse"
                          )}>
                            <span className={cn(
                              "w-1.5 h-1.5 rounded-full",
                              isFinished ? "bg-emerald-400" :
                              isAwaiting ? "bg-amber-400" : "bg-sky-400 animate-ping"
                            )} />
                            {activeCarouselItem.status || "ANDAMENTO"}
                          </span>
                        </div>
                      </div>

                      {/* Content / Metadata Side */}
                      <div className="col-span-1 md:col-span-3 space-y-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="bg-brand-blue-accent/15 text-brand-blue-accent border border-brand-blue-accent/20 text-[9px] font-black uppercase px-2.5 py-1 rounded-md font-mono tracking-wider">
                            {activeCarouselItem.type}
                          </span>
                          
                          {OPMName && (
                            <span className="bg-white/5 border border-white/10 text-slate-300 text-[9px] font-mono uppercase px-2.5 py-1 rounded-md flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#0ea5e9]" />
                              {OPMName}
                            </span>
                          )}
                        </div>
                        
                        {/* Title / Description */}
                        <div>
                          <p className="text-sm font-semibold text-slate-200 whitespace-normal break-words leading-relaxed pl-1">
                            {activeCarouselItem.description || "Nenhuma observação ou descrição complementar registrada para esta ação de produtividade."}
                          </p>
                        </div>

                        {/* Always-visible Technical Data Block */}
                        {hasDetails && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[10px] font-mono text-slate-400 mt-2 bg-slate-950/40 p-2.5 rounded-xl border border-white/5">
                            {activeCarouselItem.responsavel && (
                              <div className="flex items-center gap-2 truncate">
                                <User className="w-3.5 h-3.5 text-sky-450 shrink-0" />
                                <span className="font-extrabold uppercase text-slate-400 font-mono">RESP:</span>
                                <span className="truncate text-slate-200 font-sans font-bold">{activeCarouselItem.responsavel}</span>
                              </div>
                            )}
                            {activeCarouselItem.docRef && (
                              <div className="flex items-center gap-2 truncate">
                                <FileText className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                <span className="font-extrabold uppercase text-slate-400 font-mono">SEI:</span>
                                <span className="truncate text-slate-200">{activeCarouselItem.docRef}</span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Action buttons */}
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            onClick={() => setSelectedTask(activeCarouselItem)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-brand-blue-accent/15 hover:bg-brand-blue-accent/30 text-brand-blue-accent transition-colors border border-brand-blue-accent/20"
                          >
                            <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                            Visualizar Ficha Completa
                          </button>
                        </div>
                        
                      </div>

                    </div>

                  </div>
                );
              })()) : (
                <div className="py-8 text-center text-slate-400">Nenhum registro selecionado</div>
              )}

            </div>
            )}

            {/* Core Statistics Bento Column Cards (Top Cards pelo tipo de documento) */}
            <div className="space-y-4">
              <div className="flex justify-between items-center font-mono">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-500">
                  {isAnuario 
                    ? 'Indicadores de Controle de Documentos' 
                    : isImplantacao 
                      ? 'Monitoramento Estratégico de Projetos OPM' 
                      : isEbrat
                        ? 'Controle de EBRATs Realizados'
                        : 'Indicadores Chave de Quantitativos'}
                </h3>
                <span className="text-xs text-slate-400 font-bold">
                  {isAnuario 
                    ? `Total de Documentos: ${totalRecords}` 
                    : isImplantacao 
                      ? `Projetos Ativos: ${totalRecords}` 
                      : isEbrat
                        ? `Total Consolidado de EBRATs: ${totalQuantity.toLocaleString()}`
                        : `Total Consolidado Geral: ${totalQuantity.toLocaleString()}`}
                </span>
              </div>
              
              {isImplantacao ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  
                  {/* Card 1: Total Geral de Projetos */}
                  <div className="card p-5 bg-gradient-to-br from-white to-[#F8FAFC] border-slate-100 flex flex-col justify-between min-h-[120px] border-l-4 border-l-brand-blue-accent">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Total de Projetos</span>
                        <Layers className="w-4 h-4 text-brand-blue-accent opacity-85" />
                      </div>
                      <h4 className="text-3xl font-black text-brand-navy font-mono tracking-tighter mt-1">{totalRecords}</h4>
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold font-mono mt-2">Ações catalogadas no painel</p>
                  </div>

                  {/* Card 2: Alertas de Atraso */}
                  <div className={cn(
                    "card p-5 flex flex-col justify-between min-h-[120px] border-l-4 border-l-brand-rose transition-all duration-300",
                    atrasadosCount > 0 ? "bg-rose-50/20 border-rose-200" : "bg-white border-slate-100"
                  )}>
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Alertas / Atrasos</span>
                        <AlertCircle className={cn("w-4 h-4 text-brand-rose", atrasadosCount > 0 && "animate-pulse")} />
                      </div>
                      <h4 className="text-3xl font-black text-brand-navy font-mono tracking-tighter mt-1">{atrasadosCount}</h4>
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold font-mono mt-2 flex items-center gap-1">
                      {atrasadosCount > 0 ? (
                        <span className="text-brand-rose animate-pulse">Atenção requerida</span>
                      ) : (
                        <span>Nenhuma inconformidade</span>
                      )}
                    </p>
                  </div>

                  {/* Card 3: Em Andamento */}
                  <div className="card p-5 bg-white border-slate-100 border-l-4 border-l-[#F59E0B] flex flex-col justify-between min-h-[120px]">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Em Andamento</span>
                        <Clock className="w-4 h-4 text-[#F59E0B]" />
                      </div>
                      <h4 className="text-3xl font-black text-brand-navy font-mono tracking-tighter mt-1">{emAndamentoCount}</h4>
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold font-mono mt-2">Em fase de execução</p>
                  </div>

                  {/* Card 4: Concluído */}
                  <div className="card p-5 bg-white border-slate-100 border-l-4 border-l-[#00C27E] flex flex-col justify-between min-h-[120px]">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Concluídos</span>
                        <CheckCircle2 className="w-4 h-4 text-[#00C27E]" />
                      </div>
                      <h4 className="text-3xl font-black text-brand-navy font-mono tracking-tighter mt-1">{concluidosCount}</h4>
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold font-mono mt-2">Modernizações finalizadas</p>
                  </div>

                </div>
              ) : isAnuario ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  
                  {/* Card 1: Total Geral de Documentos */}
                  <div className="card p-5 bg-gradient-to-br from-white to-[#F8FAFC] border-slate-100 flex flex-col justify-between min-h-[120px] border-l-4 border-l-brand-blue-accent shadow-sm hover:shadow-md transition-all duration-300">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Total de Documentos</span>
                        <FileText className="w-4 h-4 text-brand-blue-accent opacity-85" />
                      </div>
                      <h4 className="text-3xl font-black text-brand-navy font-mono tracking-tighter mt-1">{totalRecords}</h4>
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold font-mono mt-2">Documentos catalogados</p>
                  </div>

                  {/* Card 2: PARECER FAVORÁVEL & DESFAVORÁVEL (Specialized Breakdown) */}
                  <div className="card p-5 bg-white border-slate-100 border-l-4 border-l-[#8B5CF6] flex flex-col justify-between min-h-[120px] shadow-sm hover:shadow-md transition-all duration-300">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Pareceres Emitidos</span>
                        <Shield className="w-4 h-4 text-[#8B5CF6] opacity-85" />
                      </div>
                      <h4 className="text-3xl font-black text-brand-navy font-mono tracking-tighter mt-1">{pareceresStats.total}</h4>
                    </div>
                    
                    <div className="flex items-center gap-3 mt-1.5 pt-1.5 border-t border-slate-50 text-[10px] font-mono leading-none">
                      <div className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-slate-500 font-bold">FAV:</span>
                        <span className="text-emerald-600 font-black">{pareceresStats.favoraveis}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-rose-500" />
                        <span className="text-slate-500 font-bold">DESF:</span>
                        <span className="text-rose-600 font-black">{pareceresStats.desfavoraveis}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: Instruções Normativas & Diretrizes (grouped to prevent cluttering) */}
                  <div className="card p-5 bg-white border-slate-100 border-l-4 border-l-[#F59E0B] flex flex-col justify-between min-h-[120px] shadow-sm hover:shadow-md transition-all duration-300">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Instruções & Diretrizes</span>
                        <Layers className="w-4 h-4 text-[#F59E0B]" />
                      </div>
                      <h4 className="text-3xl font-black text-brand-navy font-mono tracking-tighter mt-1">{inAndDiretrizesStats.total}</h4>
                    </div>
                    
                    <div className="flex items-center gap-3 mt-1.5 pt-1.5 border-t border-slate-50 text-[10px] font-mono leading-none">
                      <div className="flex items-center gap-1">
                        <span className="text-slate-500 font-bold">I.N:</span>
                        <span className="text-amber-600 font-black">{inAndDiretrizesStats.instrucoes}</span>
                      </div>
                      <div className="flex items-center gap-1 font-semibold text-slate-400">|</div>
                      <div className="flex items-center gap-1">
                        <span className="text-slate-500 font-bold">DIRETRIZES:</span>
                        <span className="text-amber-600 font-black">{inAndDiretrizesStats.diretrizes}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card 4: Busy Month Peak / Volume peak indicator */}
                  <div className="card p-5 bg-white border-slate-100 border-l-4 border-l-[#00C27E] flex flex-col justify-between min-h-[120px] shadow-sm hover:shadow-md transition-all duration-300">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Pico Mensal Recente</span>
                        <TrendingUp className="w-4 h-4 text-[#00C27E]" />
                      </div>
                      <h4 className="text-base font-black text-slate-700 uppercase font-mono mt-1 w-full truncate" title={documentsByMonthDetails[0]?.month || "N/A"}>
                        {documentsByMonthDetails[0]?.month?.split(' / ')[0] || "N/A"}
                      </h4>
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold font-mono mt-2">
                      Volume recorde: <span className="text-brand-navy font-black">{documentsByMonthDetails[0]?.count || 0}</span> documentos
                    </p>
                  </div>
                </div>
              ) : isEbrat ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  
                  {/* Card 1: Total Geral de EBRATs */}
                  <div className="card p-5 bg-gradient-to-br from-white to-[#F8FAFC] border-slate-100 flex flex-col justify-between min-h-[140px] border-l-4 border-l-brand-blue-accent shadow-sm hover:shadow-md transition-all duration-300">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">EBRATs realizados</span>
                        <FileText className="w-4 h-4 text-brand-blue-accent opacity-85" />
                      </div>
                      <h4 className="text-3xl font-black text-brand-navy font-mono tracking-tighter mt-1">{totalQuantity.toLocaleString()}</h4>
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold font-mono mt-2">Soma total de registros ativos</p>
                  </div>

                  {/* Card 2: Distribuição Semestral */}
                  <div className="card p-5 bg-white border-slate-100 border-l-4 border-l-[#8B5CF6] flex flex-col justify-between min-h-[140px] shadow-sm hover:shadow-md transition-all duration-300">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Visão Semestral</span>
                        <Layers className="w-4 h-4 text-[#8B5CF6] opacity-85" />
                      </div>
                      <h4 className="text-3xl font-black text-brand-navy font-mono tracking-tighter mt-1">
                        {ebratSemesters.sem1 + ebratSemesters.sem2}
                      </h4>
                    </div>
                    
                    <div className="flex items-center gap-3 mt-1.5 pt-1.5 border-t border-slate-50 text-[10px] font-mono leading-none">
                      <div className="flex items-center gap-1">
                        <span className="text-slate-500 font-bold">1º SEM:</span>
                        <span className="text-violet-600 font-black">{ebratSemesters.sem1}</span>
                      </div>
                      <div className="flex items-center gap-1 font-semibold text-slate-200 font-bold">|</div>
                      <div className="flex items-center gap-1">
                        <span className="text-slate-500 font-bold">2º SEM:</span>
                        <span className="text-[#8B5CF6] font-black">{ebratSemesters.sem2}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: Pico de Produtividade Mensal */}
                  <div className="card p-5 bg-white border-slate-100 border-l-4 border-l-[#F59E0B] flex flex-col justify-between min-h-[140px] shadow-sm hover:shadow-md transition-all duration-300">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Mês de Pico</span>
                        <TrendingUp className="w-4 h-4 text-[#F59E0B]" />
                      </div>
                      <h4 className="text-base font-black text-slate-700 uppercase font-mono mt-1 w-full truncate" title={ebratMonthlyPeak.month}>
                        {ebratMonthlyPeak.month.split(' / ')[0]}
                      </h4>
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold font-mono mt-2">
                      Recorde de: <span className="text-brand-navy font-black">{ebratMonthlyPeak.total}</span> realizados
                    </p>
                  </div>

                  {/* Card 4: Últimos Meses (Evolução / Produção) */}
                  <div className="card p-5 bg-white border-slate-100 border-l-4 border-l-[#00C27E] flex flex-col justify-between min-h-[140px] shadow-sm hover:shadow-md transition-all duration-300">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                          {isEbrat ? 'Produção por Competência' : 'Últimos 6 Meses (Produção)'}
                        </span>
                        <BarChart2 className="w-4 h-4 text-[#00C27E] opacity-90" />
                      </div>
                      
                      <div className="space-y-1.5 max-h-[92px] overflow-y-auto custom-scrollbar pr-0.5">
                        {ebratLast6Months.length > 0 ? (
                          ebratLast6Months.map((item) => {
                            const maxVal = Math.max(...ebratLast6Months.map(i => i.value), 1);
                            const percent = (item.value / maxVal) * 100;
                            const monthAbbrev = item.label.split(' / ')[0].substring(0, 3);
                            const yearAbbrev = item.label.split(' / ')[1]?.substring(2) || '26';
                            return (
                              <div key={item.key} className="flex items-center gap-2 text-[9px] font-mono leading-none">
                                <span className="text-slate-500 font-extrabold w-12">{monthAbbrev.toUpperCase()}/{yearAbbrev}</span>
                                <div className="flex-1 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                  <div 
                                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                                    style={{ width: `${percent}%` }}
                                  />
                                </div>
                                <span className="text-brand-navy font-black text-right w-10">{item.value.toLocaleString()}</span>
                              </div>
                            );
                          })
                        ) : (
                          <span className="text-[10px] text-slate-400 font-bold block pt-2 text-center">Aguardando dados...</span>
                        )}
                      </div>
                    </div>
                    <p className="text-[9px] text-slate-450 font-bold font-mono border-t border-slate-100 pt-1 mt-1">Evolução Mensal Reativa</p>
                  </div>

                </div>
              ) : isApreensao ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  
                  {/* Card 1: Total de Processos */}
                  <div className="card p-5 bg-gradient-to-br from-white to-[#F8FAFC] border-slate-100 flex flex-col justify-between min-h-[120px] border-l-4 border-l-brand-blue-accent shadow-sm hover:shadow-md transition-all duration-300 col-span-1">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Total de Processos</span>
                        <FileText className="w-4 h-4 text-brand-blue-accent opacity-85" />
                      </div>
                      <h4 className="text-3xl font-black text-brand-navy font-mono tracking-tighter mt-1">{apreensaoMetrics.totalProcessos}</h4>
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold font-mono mt-2">Processos / SEIs ativos</p>
                  </div>

                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  
                  {/* Grand total general card always first */}
                  <div className="card p-5 bg-gradient-to-br from-white to-[#F8FAFC] border-slate-100 flex flex-col justify-between min-h-[120px]">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Soma Geral</span>
                      <h4 className="text-3xl font-black text-brand-navy font-mono tracking-tighter mt-1">{totalQuantity.toLocaleString()}</h4>
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold font-mono mt-2">Registros totais: {totalRecords}</p>
                  </div>

                  {/* Dynamic cards compiled directly from sheet TIPO values sorted count descending */}
                  {documentTypeCounts.slice(0, 4).map((item, idx) => {
                    const gradientStyles = [
                      'border-l-4 border-l-brand-blue-accent',
                      'border-l-4 border-l-brand-emerald',
                      'border-l-4 border-l-brand-vibrant-blue',
                      'border-l-4 border-l-brand-rose'
                    ];
                    return (
                      <div 
                        key={item.type}
                        className={cn(
                          "card p-5 bg-white flex flex-col justify-between min-h-[120px]",
                          gradientStyles[idx % gradientStyles.length]
                        )}
                      >
                        <div>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono block truncate" title={item.type}>
                            {item.type}
                          </span>
                          <h4 className="text-2xl font-black text-brand-navy font-mono tracking-tighter mt-1">{item.total.toLocaleString()}</h4>
                        </div>
                        
                        {/* Meter percentage bar fill */}
                        <div className="mt-2 text-right">
                          <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                            <div 
                              className="bg-slate-700 h-full rounded-full" 
                              style={{ width: `${Math.min(100, (item.total / (totalQuantity || 1)) * 100)}%` }}
                            />
                          </div>
                          <span className="text-[9px] font-bold text-slate-400 mt-1 block">
                            {((item.total / (totalQuantity || 1)) * 100).toFixed(1)}% do total
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  {/* Minimal dynamic count indicator if more than 4 types exist to pad the grid */}
                  {documentTypeCounts.length > 4 && (
                    <div className="card p-5 bg-slate-50 border-dashed border-slate-200 flex flex-col justify-between items-start min-h-[120px]">
                      <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Demais Categorias</span>
                      <h5 className="text-lg font-mono font-bold text-slate-500">
                        +{documentTypeCounts.length - 4} Assuntos
                      </h5>
                      <p className="text-[9px] font-semibold text-slate-400">Expandidos na listagem</p>
                    </div>
                  )}

                </div>
              )}
            </div>

            {/* Configurable Filters & Search Panel */}
            <div className="card p-5 z-55">
              {isImplantacao && (
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-4 border-b border-slate-100">
                  <div>
                    <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider">Filtro de Status de Monitoramento</h4>
                    <p className="text-[10px] text-slate-400 font-bold font-mono">Controle de visualização de ações em andamento</p>
                  </div>
                  <button 
                    onClick={() => setShowOnlyActive(!showOnlyActive)}
                    className={cn(
                      "flex items-center gap-2.5 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all border",
                      showOnlyActive 
                        ? "bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-500/25"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    )}
                  >
                    <span className={cn(
                      "w-2 h-2 rounded-full",
                      showOnlyActive ? "bg-white animate-pulse" : "bg-slate-300"
                    )} />
                    {showOnlyActive ? "Exibindo: Somente Atuais" : "Filtrar: Ocultar Concluídos"}
                  </button>
                </div>
              )}
              <div className={cn(
                "grid grid-cols-1 gap-4 items-end",
                isApreensao 
                  ? "md:grid-cols-3" 
                  : isEbrat 
                  ? "md:grid-cols-4" 
                  : uniqueSemesters.length > 0 
                  ? "lg:grid-cols-5 md:grid-cols-3" 
                  : "md:grid-cols-4"
              )}>
                {/* Filter ANO dropdown (Always shown first) */}
                <MultiSelectFilter 
                  label="Ano Ref"
                  options={uniqueYears}
                  selected={selectedYears}
                  onChange={setSelectedYears}
                  placeholder="TODOS OS ANOS"
                />

                {isEbrat ? (
                  <>
                    {/* Filter MES dropdown */}
                    <MultiSelectFilter 
                      label="Mês Ref"
                      options={uniqueMonths}
                      selected={selectedMonths}
                      onChange={setSelectedMonths}
                      placeholder="TODOS OS MESES"
                    />

                    {/* Filter SEMESTRE dropdown */}
                    <MultiSelectFilter 
                      label="Semestre Ref"
                      options={uniqueSemesters}
                      selected={selectedSemesters}
                      onChange={setSelectedSemesters}
                      placeholder="TODOS OS SEMESTRES"
                    />
                  </>
                ) : isApreensao ? (
                  <>
                    {/* Filter MES dropdown only for Apreensão de Fuzil */}
                    <MultiSelectFilter 
                      label="Mês Ref"
                      options={uniqueMonths}
                      selected={selectedMonths}
                      onChange={setSelectedMonths}
                      placeholder="TODOS OS MESES"
                    />
                  </>
                ) : (
                  <>
                    {/* Filter TIPO dropdown */}
                    <MultiSelectFilter 
                      label={isImplantacao ? "Tipo de Ação" : "Tipo de Documento"}
                      options={uniqueTypes}
                      selected={selectedTypes}
                      onChange={setSelectedTypes}
                      placeholder="TODOS OS TIPOS"
                    />

                    {/* Filter MES dropdown */}
                    <MultiSelectFilter 
                      label="Mês Ref"
                      options={uniqueMonths}
                      selected={selectedMonths}
                      onChange={setSelectedMonths}
                      placeholder="TODOS OS MESES"
                    />

                    {/* Filter SEMESTRE dropdown */}
                    {uniqueSemesters.length > 0 && (
                      <MultiSelectFilter 
                        label="Semestre Ref"
                        options={uniqueSemesters}
                        selected={selectedSemesters}
                        onChange={setSelectedSemesters}
                        placeholder="TODOS OS SEMESTRES"
                      />
                    )}
                  </>
                )}

                {/* Actions: Clear and Generate PDF */}
                <div className="flex gap-2 w-full">
                  <button 
                    onClick={cleanAllFilters}
                    className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-black uppercase tracking-wider hover:bg-slate-50 bg-white transition-all text-center"
                  >
                    Limpar
                  </button>
                  <button 
                    onClick={generatePDFReport}
                    className="flex-1 py-2.5 bg-brand-navy text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5" />
                    PDF
                  </button>
                </div>

              </div>
            </div>

            {/* Dashboard Visual Charts section */}
            {isApreensao ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Chart 1: Processos por CPA */}
                <div className="card p-5 col-span-1">
                  <h3 className="text-sm font-black font-display uppercase tracking-widest text-[#0F172A] mb-6 flex items-center gap-2">
                    <Shield className="w-5 h-5 text-brand-blue-accent" />
                    Processos por CPA
                  </h3>
                  <div className="h-64 sm:h-72">
                    {apreensaoChartsData.cpas.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={apreensaoChartsData.cpas} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                          <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }} 
                          />
                          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }} />
                          <Tooltip 
                            contentStyle={{ background: '#0F172A', color: '#fff', borderRadius: '12px', border: 'none', fontSize: 11 }}
                            cursor={{ fill: 'rgba(15, 23, 42, 0.03)' }}
                          />
                          <Bar dataKey="processos" name="Processos" fill="#0EA5E9" radius={[4, 4, 0, 0]}>
                            {apreensaoChartsData.cpas.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={THEME_COLORS[index % THEME_COLORS.length]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                        Nenhum registro para esta seleção.
                      </div>
                    )}
                  </div>
                </div>

                {/* Chart 2: Processos por OPM */}
                <div className="card p-5 col-span-1">
                  <h3 className="text-sm font-black font-display uppercase tracking-widest text-[#0F172A] mb-6 flex items-center gap-2">
                    <Layers className="w-5 h-5 text-indigo-500" />
                    Processos por OPM
                  </h3>
                  <div className="h-64 sm:h-72">
                    {apreensaoChartsData.opms.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={apreensaoChartsData.opms} margin={{ top: 10, right: 10, left: -25, bottom: 10 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                          <XAxis 
                            dataKey="name" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: '#64748b', fontSize: 9, fontWeight: 'bold' }} 
                            tickFormatter={(v) => v.length > 8 ? `${v.substring(0, 8)}.` : v}
                          />
                          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }} />
                          <Tooltip 
                            contentStyle={{ background: '#0F172A', color: '#fff', borderRadius: '12px', border: 'none', fontSize: 11 }}
                            cursor={{ fill: 'rgba(15, 23, 42, 0.03)' }}
                          />
                          <Bar dataKey="processos" name="Processos" fill="#4F46E5" radius={[4, 4, 0, 0]}>
                            {apreensaoChartsData.opms.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={THEME_COLORS[(index + 2) % THEME_COLORS.length]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                        Nenhum registro para esta seleção.
                      </div>
                    )}
                  </div>
                </div>

                {/* Chart 3: Processos por Mês / Ano */}
                <div className="card p-5 col-span-1">
                  <h3 className="text-sm font-black font-display uppercase tracking-widest text-[#0F172A] mb-6 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-[#0D9488]" />
                    Processos por Mês / Ano
                  </h3>
                  <div className="h-64 sm:h-72">
                    {chartMonthlyData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartMonthlyData} margin={{ top: 10, right: 10, left: -25, bottom: 10 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                          <XAxis 
                            dataKey="month" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: '#64748b', fontSize: 9, fontWeight: 'bold' }} 
                          />
                          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }} />
                          <Tooltip 
                            contentStyle={{ background: '#0F172A', color: '#fff', borderRadius: '12px', border: 'none', fontSize: 11 }}
                            cursor={{ fill: 'rgba(15, 23, 42, 0.03)' }}
                          />
                          <Bar dataKey="quantidade" name="Processos" fill="#0D9488" radius={[4, 4, 0, 0]}>
                            {chartMonthlyData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={THEME_COLORS[(index + 4) % THEME_COLORS.length]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                        Nenhum registro para esta seleção.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Monthly totals overview graph */}
              <div className={cn("card p-5", isEbrat ? "col-span-1 lg:col-span-2" : "col-span-1")}>
                <h3 className="text-sm font-black font-display uppercase tracking-widest text-slate-700 mb-6 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-brand-navy" />
                  Evolução Quantitativa Temporal Mensal
                </h3>
                <div className="h-64 sm:h-72">
                  {chartMonthlyData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      {isEbrat ? (
                        <AreaChart data={chartMonthlyData}>
                          <defs>
                            <linearGradient id="colorEbrat" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.4}/>
                              <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0.0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }} />
                          <Tooltip 
                            contentStyle={{ background: '#0F172A', color: '#fff', borderRadius: '12px', border: 'none', fontSize: 11 }}
                            cursor={{ stroke: '#e2e8f0', strokeWidth: 1 }}
                          />
                          <Area type="monotone" dataKey="quantidade" name="EBRATs Realizados" stroke="#0EA5E9" strokeWidth={3} fillOpacity={1} fill="url(#colorEbrat)" />
                        </AreaChart>
                      ) : (
                        <BarChart data={chartMonthlyData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10, fontFamily: 'monospace' }} />
                          <Tooltip 
                            contentStyle={{ background: '#0F172A', color: '#fff', borderRadius: '12px', border: 'none', fontSize: 11 }}
                            cursor={{ fill: 'rgba(15, 23, 42, 0.03)' }}
                          />
                          <Bar dataKey="quantidade" name="Soma Lançamentos" fill="#0EA5E9" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      )}
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-400 text-xs">Aguardando dados estruturados...</div>
                  )}
                </div>
              </div>

              {/* Produção por Tipo de Documento - ONLY for standard SSPD control */}
              {!isEbrat && (
                <div className="card p-5 col-span-1">
                  <h3 className="text-sm font-black font-display uppercase tracking-widest text-slate-700 mb-6 flex items-center gap-2">
                    <BarChart2 className="w-5 h-5 text-brand-navy" />
                    {isImplantacao ? 'Solicitação de Ação por OPM' : 'Produção por Tipo de Documento'}
                  </h3>
                  <div className="h-64 sm:h-72">
                    {(isImplantacao ? opmCounts : documentTypeCounts).length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={isImplantacao ? opmCounts : documentTypeCounts} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                          <XAxis 
                            dataKey="type" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fill: '#64748b', fontSize: 8, fontWeight: 'bold' }} 
                            tickFormatter={(value) => value.length > 10 ? `${value.substring(0, 10)}.` : value}
                          />
                          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 9, fontFamily: 'monospace' }} />
                          <Tooltip 
                            contentStyle={{ background: '#0F172A', color: '#fff', borderRadius: '12px', border: 'none', fontSize: 11 }}
                            cursor={{ fill: 'rgba(15, 23, 42, 0.03)' }}
                          />
                          <Bar dataKey="total" name="Total" fill="#0EA5E9" radius={[4, 4, 0, 0]}>
                            {(isImplantacao ? opmCounts : documentTypeCounts).map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={THEME_COLORS[index % THEME_COLORS.length]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                        Aguardando dados...
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Dynamic Categories allocation or EBRAT Monthly progression variation */}
              <div className="card p-5 col-span-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-black font-display uppercase tracking-widest text-slate-700 mb-5 flex items-center gap-2">
                    {isEbrat ? (
                      <>
                        <TrendingUp className="w-5 h-5 text-brand-navy" />
                        Variação Mensal (Evolução)
                      </>
                    ) : (
                      <>
                        <Layers className="w-5 h-5 text-brand-navy" />
                        {isImplantacao ? "Tipo de Ação / Projeto" : "Lançamentos por Categoria"}
                      </>
                    )}
                  </h3>
                  
                  {isEbrat ? (
                    <div className="space-y-3 max-h-[220px] overflow-y-auto custom-scrollbar pr-1">
                      {ebratMonthlyProgression.length > 0 ? (
                        ebratMonthlyProgression.map((item, idx) => {
                          return (
                            <div key={item.key} className="space-y-1 pb-2 border-b border-slate-50 last:border-0 select-none">
                              <div className="flex justify-between items-center text-[11px] font-bold text-slate-700">
                                <span className="uppercase font-mono tracking-tight text-slate-600 truncate max-w-[130px]" title={item.label}>
                                  {item.label.split(' / ')[0]}
                                </span>
                                
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-brand-navy tracking-tight">{item.value} ebrats</span>
                                  {item.trend === 'up' ? (
                                    <span className="text-[10px] text-emerald-600 font-extrabold flex items-center bg-emerald-50 px-1.5 py-0.5 rounded font-mono">
                                      +{item.changePercent}% 📈
                                    </span>
                                  ) : item.trend === 'down' ? (
                                    <span className="text-[10px] text-rose-600 font-extrabold flex items-center bg-rose-50 px-1.5 py-0.5 rounded font-mono">
                                      -{item.changePercent}% 📉
                                    </span>
                                  ) : item.trend === 'stable' ? (
                                    <span className="text-[10px] text-slate-500 font-extrabold flex items-center bg-slate-50 px-1.5 py-0.5 rounded font-mono">
                                      = 0% 🔘
                                    </span>
                                  ) : (
                                    <span className="text-[9px] text-slate-400 font-bold flex items-center bg-slate-50 px-1.5 py-0.5 rounded">
                                      Início
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="h-44 flex items-center justify-center text-slate-400 text-xs">
                          Nenhum dado mensal registrado
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3.5 max-h-[260px] overflow-y-auto custom-scrollbar pr-1">
                      {documentTypeCounts.length > 0 ? (
                        documentTypeCounts.map((item, idx) => {
                          const colors = [
                            'bg-sky-500', 
                            'bg-emerald-500', 
                            'bg-amber-500', 
                            'bg-rose-500', 
                            'bg-violet-500', 
                            'bg-teal-500'
                          ];
                          const barColor = colors[idx % colors.length];
                          const percentageUnits = totalRecords > 0 ? (item.recordCount / totalRecords) * 100 : 0;
                          const percentageDocs = actualTotalQuantity > 0 ? (item.quantityCount / actualTotalQuantity) * 100 : 0;
                          return (
                            <div key={item.type} className="space-y-1 pb-1">
                              <div className="flex justify-between items-start gap-2 text-[11px] font-bold text-slate-700">
                                <span className="truncate max-w-[130px] sm:max-w-[160px] uppercase font-mono tracking-tight" title={item.type}>
                                  {item.type}
                                </span>
                                <div className="flex flex-wrap items-center gap-1.5 justify-end">
                                  <span className="text-[9px] font-semibold text-slate-500 font-mono bg-slate-100/80 px-1.5 py-0.5 rounded leading-none" title="Quantidade de lançamentos">
                                    {item.recordCount} un ({percentageUnits.toFixed(1)}%)
                                  </span>
                                  <span className="text-[9.5px] font-black text-[#0ea5e9] font-mono bg-sky-50 px-1.5 py-0.5 rounded leading-none" title="Volume físico de documentos">
                                    {item.quantityCount} docs ({percentageDocs.toFixed(1)}%)
                                  </span>
                                </div>
                              </div>
                              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                <div 
                                  className={cn("h-full rounded-full transition-all duration-500", barColor)}
                                  style={{ width: `${percentageDocs}%` }}
                                />
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="h-44 flex items-center justify-center text-slate-400 text-xs">
                          Nenhum registro para calcular
                        </div>
                      )}
                    </div>
                  )}

                </div>

                {isEbrat ? (
                  <div className="pt-3 border-t border-slate-100 mt-4 space-y-2">
                    <div className="flex justify-between text-[10px] text-slate-450 font-mono font-bold uppercase tracking-wider">
                      <span>Período Ativo:</span>
                      <span>{ebratMonthlyProgression.length} Meses</span>
                    </div>
                    <div className="text-[10px] text-slate-400 leading-relaxed italic bg-slate-50 p-2 rounded-xl border border-slate-100/75">
                      Os percentuais de variação indicam aumento (+) ou redução (-) do volume de EBRATs em comparação ao mês anterior.
                    </div>
                  </div>
                ) : (
                  documentTypeCounts.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 mt-4 space-y-3">
                      <div className="flex justify-between text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">
                        <span>Soma Categorias:</span>
                        <span>{documentTypeCounts.length} Tipos</span>
                      </div>
                    </div>
                  )
                )}
              </div>

            </div>
            )}

            {isAnuario && (
              <SemesterProductionPanel 
                data={data}
                onSelectTask={setSelectedTask}
                selectedMonthFilter={selectedMonths}
                onChangeMonthFilter={setSelectedMonths}
                selectedYears={selectedYears}
              />
            )}

            {/* Data Detail Listing Panel */}
            <div className="card overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-black uppercase text-slate-800 tracking-wider">Lançamentos Consolidados</h3>
                  <p className="text-slate-400 text-[10px] font-semibold uppercase tracking-widest font-mono">Total de {filteredData.length} registros selecionados</p>
                </div>

                {isEbrat && (
                  <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 w-full xl:w-auto">
                    {/* Highly visible EBRAT Total Card with a bright color */}
                    <div className="bg-[#0284c7] text-white rounded-xl p-3 px-5 flex items-center justify-between gap-5 shadow-md border border-[#0369a1] min-w-[200px]">
                      <div>
                        <span className="text-[9px] font-black uppercase tracking-widest block opacity-90">Total Consolidado</span>
                        <div className="text-2xl font-black font-mono leading-none mt-1">
                          {totalQuantity.toLocaleString()}
                        </div>
                      </div>
                      <div className="bg-white/20 p-2 rounded-lg">
                        <span className="text-xs font-black font-mono uppercase tracking-wider">EBRAT</span>
                      </div>
                    </div>

                    {/* Inline filters for EBRAT */}
                    <div className="flex flex-wrap items-center gap-2">
                      {/* ANO selector */}
                      <div className="flex flex-col">
                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Ano Ref</label>
                        <select
                          className="bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-sky-500"
                          value={selectedYears[0] || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setSelectedYears(val ? [val] : []);
                          }}
                        >
                          <option value="">TODOS OS ANOS</option>
                          {uniqueYears.map(yr => (
                            <option key={yr} value={yr}>{yr}</option>
                          ))}
                        </select>
                      </div>

                      {/* MES selector */}
                      <div className="flex flex-col relative" ref={monthDropdownRef}>
                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Mês Ref</label>
                        <button
                          type="button"
                          onClick={() => setIsMonthDropdownOpen(!isMonthDropdownOpen)}
                          className="bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-800 text-xs font-bold rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-sky-500 flex items-center justify-between min-w-[145px] gap-2 transition-all"
                        >
                          <span className="truncate">
                            {selectedMonths.length === 0 
                              ? "TODOS OS MESES" 
                              : selectedMonths.length === 1 
                              ? selectedMonths[0] 
                              : `${selectedMonths.length} MESES SEL.`}
                          </span>
                          <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        </button>
                        
                        {isMonthDropdownOpen && (
                          <div className="absolute top-full left-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-50 py-2 w-52 max-h-60 overflow-y-auto">
                            <div className="px-3 pb-1.5 border-b border-slate-100 flex items-center justify-between">
                              <span className="text-[9px] font-black text-slate-400 uppercase font-mono">Meses</span>
                              {selectedMonths.length > 0 && (
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedMonths([]);
                                  }}
                                  className="text-[9px] text-sky-600 hover:text-sky-700 font-black uppercase font-mono"
                                >
                                  Limpar
                                </button>
                              )}
                            </div>
                            <div className="pt-1.5 px-1 space-y-0.5">
                              {uniqueMonths.map(mo => {
                                const isChecked = selectedMonths.includes(mo);
                                return (
                                  <label 
                                    key={mo} 
                                    className="flex items-center gap-2 px-2.5 py-1 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors text-xs font-bold text-slate-700 select-none"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <input 
                                      type="checkbox" 
                                      checked={isChecked}
                                      onChange={() => {
                                        if (isChecked) {
                                          setSelectedMonths(selectedMonths.filter(m => m !== mo));
                                        } else {
                                          setSelectedMonths([...selectedMonths, mo]);
                                        }
                                      }}
                                      className="w-3.5 h-3.5 rounded border-slate-300 text-sky-600 focus:ring-sky-500 cursor-pointer"
                                    />
                                    <span className="uppercase text-[11px] truncate">{mo}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* SEMESTRE selector */}
                      <div className="flex flex-col">
                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Semestre</label>
                        <select
                          className="bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-sky-500"
                          value={selectedSemesters[0] || ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setSelectedSemesters(val ? [val] : []);
                          }}
                        >
                          <option value="">TODOS</option>
                          {uniqueSemesters.map(sem => (
                            <option key={sem} value={sem}>{sem}</option>
                          ))}
                        </select>
                      </div>

                      {/* Clear Filters Button */}
                      {(selectedYears.length > 0 || selectedMonths.length > 0 || selectedSemesters.length > 0) && (
                        <button
                          onClick={() => {
                            setSelectedYears([]);
                            setSelectedMonths([]);
                            setSelectedSemesters([]);
                          }}
                          className="mt-4 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-lg transition-colors border border-slate-200"
                        >
                          Limpar
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Data Table with scrolling wrapper */}
              <div 
                ref={tableContainerRef}
                className="overflow-x-auto overflow-y-scroll max-h-[340px] border border-slate-100 rounded-xl custom-scrollbar"
              >
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-slate-100 text-[9px] uppercase tracking-wider text-slate-400 font-bold">
                      {isImplantacao ? (
                        <>
                          <th className="px-5 py-3 font-mono sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Data de Registro</th>
                          <th className="px-5 py-3 sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Situação / Status</th>
                          <th className="px-5 py-3 sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Tipo de Ação / Projeto</th>
                          <th className="px-5 py-3 text-center font-mono text-brand-navy sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Nº Processo (SEI)</th>
                          <th className="px-5 py-3 sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Unidade Beneficiada</th>
                        </>
                      ) : isEbrat ? (
                        <>
                          <th className="px-5 py-3 font-mono text-center sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Ano</th>
                          <th className="px-5 py-3 text-center sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Mês</th>
                          <th className="px-5 py-3 text-center sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Semestre</th>
                          <th className="px-5 py-3 text-right sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Valor</th>
                        </>
                      ) : isApreensao ? (
                        <>
                          <th className="px-5 py-3 font-mono sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Mês / Ano</th>
                          <th className="px-5 py-3 sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Processo</th>
                          <th className="px-5 py-3 sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">R.O.</th>
                          <th className="px-5 py-3 sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Laudo</th>
                          <th className="px-5 py-3 sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Unidade (OPM/CPA)</th>
                        </>
                      ) : (
                        <>
                          <th className="px-5 py-3 font-mono text-center sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Ano</th>
                          <th className="px-5 py-3 text-center sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Mês</th>
                          <th className="px-5 py-3 text-center sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Semestre</th>
                          <th className="px-5 py-3 sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Tipo de Documento</th>
                          <th className="px-5 py-3 text-right sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Valor Qtd</th>
                        </>
                      )}
                      {!isEbrat && (
                        <th className="px-5 py-3 sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Notas / Detalhamento</th>
                      )}
                      {!isEbrat && (
                        <th className="px-5 py-3 text-center sticky top-0 bg-[#F8FAFC] z-10 shadow-[inset_0_-1px_0_rgba(15,23,42,0.05)]">Ações</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredData.map((item, idx) => {
                      let displayDate = 'Data Incomum';
                      try {
                        displayDate = format(item.date, 'dd/MM/yyyy');
                      } catch {}

                      let displayMonth = 'N/A';
                      try {
                        displayMonth = format(item.date, 'MMMM', { locale: ptBR }).toUpperCase();
                      } catch {}

                      const semesterLabel = item.status && (item.status.toUpperCase().includes('SEM') || item.status.toUpperCase().includes('SEMESTRE'))
                        ? item.status.toUpperCase()
                        : (item.date.getMonth() < 6 ? '1º SEM' : '2º SEM');

                      let displayYear = '2026';
                      try {
                        displayYear = item.date.getFullYear().toString();
                      } catch {}

                      return (
                        <tr 
                          key={item.id}
                          onClick={() => !isEbrat && setSelectedTask(item)}
                          className={cn(
                            "hover:bg-slate-55/60 transition-colors text-xs group",
                            !isEbrat ? "cursor-pointer" : "cursor-default"
                          )}
                        >
                          {isImplantacao ? (
                            <>
                              <td className="px-5 py-3 font-mono font-bold whitespace-nowrap text-brand-navy">
                                {displayDate}
                              </td>
                              <td className="px-5 py-3 whitespace-nowrap">
                                <span className={cn(
                                  "px-2 py-0.5 text-[10px] rounded-md font-bold",
                                  item.status?.toLowerCase().includes('conclui') || item.status?.toLowerCase().includes('final') 
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-150"
                                    : item.status?.toLowerCase().includes('andamento') || item.status?.toLowerCase().includes('execu')
                                    ? "bg-amber-50 text-amber-700 border border-amber-150"
                                    : "bg-slate-100 text-slate-700 border border-slate-200"
                                )}>
                                  {item.status || 'N/A'}
                                </span>
                              </td>
                              <td className="px-5 py-3 font-bold text-slate-705">
                                {displayTypeFullName(item)}
                              </td>
                              <td className="px-5 py-3 font-mono font-black text-center whitespace-nowrap text-blue-600">
                                {getDocRefValue(item) || '-'}
                              </td>
                              <td className="px-5 py-3 font-bold text-slate-700 uppercase whitespace-nowrap">
                                {getUnidadeValue(item) || '-'}
                              </td>
                            </>
                          ) : isEbrat ? (
                            <>
                              <td className="px-5 py-3 font-mono font-black text-center text-brand-navy whitespace-nowrap">
                                {displayYear}
                              </td>
                              <td className="px-5 py-3 font-bold text-slate-700 text-center uppercase whitespace-nowrap">
                                {displayMonth}
                              </td>
                              <td className="px-5 py-3 font-mono font-black text-center text-brand-navy whitespace-nowrap">
                                <span className="bg-sky-50 text-[#0ea5e9] border border-sky-100 px-2 py-0.5 rounded-md text-[10px] font-black uppercase font-bold">
                                  {semesterLabel}
                                </span>
                              </td>
                              <td className="px-5 py-3 font-mono font-black text-right text-brand-navy text-sm">
                                {item.quantity.toLocaleString()}
                              </td>
                            </>
                          ) : isApreensao ? (
                            <>
                              <td className="px-5 py-3 font-mono font-black text-brand-navy whitespace-nowrap">
                                {getApreensaoValue(item, 'mes')} / {getApreensaoValue(item, 'ano')}
                              </td>
                              <td className="px-5 py-3 font-bold text-slate-700 whitespace-nowrap">
                                {getApreensaoValue(item, 'processo')}
                              </td>
                              <td className="px-5 py-3 font-mono font-semibold text-slate-600 whitespace-nowrap">
                                {getApreensaoValue(item, 'ro')}
                              </td>
                              <td className="px-5 py-3 font-mono text-slate-600 whitespace-nowrap">
                                {getApreensaoValue(item, 'laudo')}
                              </td>
                              <td className="px-5 py-3 whitespace-nowrap">
                                <span className="px-2 py-0.5 rounded bg-brand-blue-accent/10 border border-brand-blue-accent/20 text-brand-blue-accent font-black text-[10px] uppercase font-mono mr-1.5">
                                  {getApreensaoValue(item, 'opm')}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-indigo-50 border border-indigo-100 text-indigo-700 font-extrabold text-[10px] uppercase font-mono font-bold">
                                  {getApreensaoValue(item, 'cpa')}
                                </span>
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="px-5 py-3 font-mono font-black text-center text-brand-navy whitespace-nowrap">
                                {displayYear}
                              </td>
                              <td className="px-5 py-3 font-bold text-slate-700 text-center uppercase whitespace-nowrap">
                                {displayMonth}
                              </td>
                              <td className="px-5 py-3 font-mono font-black text-center text-brand-navy whitespace-nowrap">
                                <span className="bg-sky-50 text-[#0ea5e9] border border-sky-100 px-2 py-0.5 rounded-md text-[10px] font-black uppercase font-bold">
                                  {semesterLabel}
                                </span>
                              </td>
                              <td className="px-5 py-3 font-bold text-slate-705">
                                {displayTypeFullName(item)}
                              </td>
                              <td className="px-5 py-3 font-mono font-black text-right text-brand-navy text-sm">
                                {item.quantity.toLocaleString()}
                              </td>
                            </>
                          )}
                          {!isEbrat && (
                            <td className="px-5 py-3 max-w-xs truncate text-slate-450 italic" title={isApreensao ? getApreensaoValue(item, 'detalhes') : (item.description || item.detalhes || '')}>
                              {isApreensao ? getApreensaoValue(item, 'detalhes') : (item.description || item.detalhes || '-')}
                            </td>
                          )}
                          {!isEbrat && (
                            <td className="px-5 py-3 text-center whitespace-nowrap">
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedTask(item);
                                }}
                                className="px-2.5 py-1 text-[11px] bg-slate-100 text-slate-650 font-bold hover:bg-brand-navy hover:text-white transition-all rounded-md"
                              >
                                Ver
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {filteredData.length === 0 && (
                <div className="py-12 text-center text-slate-400">
                  <HelpCircle className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                  Nenhum registro corresponde aos filtros selecionados.
                </div>
              )}

            </div>

          </>
        )}

      </main>

      {/* Corporate Admin Footer */}
      <footer className="bg-white border-t border-slate-100 py-6 px-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center text-xs gap-3">
          <p className="font-bold text-center sm:text-left leading-relaxed">
            <span className="text-brand-navy font-black tracking-wider border-r border-slate-200 pr-2.5 mr-2.5">ESTADO MAIOR GERAL - PM/3</span>
            <span className="text-[#0ea5e9] font-black uppercase tracking-wide">SUBSEÇÃO DE PESQUISA E DESENVOLVIMENTO (SsPD)</span>
          </p>
          <div className="flex items-center gap-3">
            <span className="bg-brand-navy/5 text-brand-navy px-3 py-1 rounded-full font-bold">DEV. FIEL.26</span>
          </div>
        </div>
      </footer>

      {/* Row details Popup Modal */}
      <AnimatePresence>
        {selectedTask && (
          <div 
            className="fixed inset-0 z-[350] flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm"
            onClick={() => setSelectedTask(null)}
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col border border-slate-100"
            >
              <div className="bg-brand-navy p-5 text-white flex justify-between items-center">
                <h3 className="text-normal font-display font-black uppercase tracking-wider">
                  {isEbrat ? 'Detalhamento de Registro - EBRAT' : isImplantacao ? 'Ficha de Detalhamento Estratégico - OPM' : 'Detalhes de Lançamento de Produtividade'}
                </h3>
                <button 
                  onClick={() => setSelectedTask(null)}
                  className="p-1 px-3 text-sm bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all font-bold font-mono"
                >
                  Sair
                </button>
              </div>

              <div className="p-6 space-y-4 flex-1 overflow-y-auto max-h-[70vh] custom-scrollbar">
                
                <div className={cn("grid gap-4", isApreensao ? "grid-cols-1" : "grid-cols-2")}>
                  
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/60">
                    <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest font-mono block pb-0.5">Data Competência</span>
                    <p className="text-sm font-black text-brand-navy mt-1 uppercase font-mono">
                      {isApreensao ? (
                        getApreensaoValue(selectedTask, 'mes') && getApreensaoValue(selectedTask, 'ano') ? (
                          `${getApreensaoValue(selectedTask, 'mes')} DE ${getApreensaoValue(selectedTask, 'ano')}`.toUpperCase()
                        ) : 'Não resolvida'
                      ) : (
                        isValid(selectedTask.date) ? format(selectedTask.date, isEbrat ? 'MMMM/yyyy' : 'dd/MM/yyyy', { locale: ptBR }).toUpperCase() : 'Não resolvida'
                      )}
                    </p>
                  </div>

                  {!isApreensao && (
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/60">
                      <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest font-mono block pb-0.5">
                        {isImplantacao ? 'Fase / Situação' : 'Semestre de Referência'}
                      </span>
                      <p className="text-sm font-black text-brand-navy mt-1 uppercase font-mono">
                        {selectedTask.status || 'Não configurado'}
                      </p>
                    </div>
                  )}

                </div>

                {!isApreensao && !isEbrat && (
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100/60">
                    <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest font-mono block pb-0.5">
                      {isImplantacao ? 'Ação / Unidade de Modernização' : 'Categoria do Documento (TIPO)'}
                    </span>
                    <p className="text-sm font-black text-brand-navy mt-1 uppercase leading-snug">
                      {selectedTask.type}
                    </p>
                  </div>
                )}

                {isImplantacao ? (
                  <div className="space-y-4">
                    {/* Implantação of OPM specialized fields using robust fallback getters */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-sky-50 border border-sky-100 p-3.5 rounded-xl">
                        <span className="text-[10px] font-black text-sky-600 uppercase tracking-widest font-mono block pb-0.5">Nº PROCESSO / SEI</span>
                        <p className="text-sm font-black text-sky-900 mt-1 font-mono tracking-tight selection:bg-sky-200">
                          {getDocRefValue(selectedTask) || 'Não informado'}
                        </p>
                      </div>

                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100/60">
                        <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest font-mono block font-mono pb-0.5">UNIDADE BENEFICIADA</span>
                        <p className="text-sm font-black text-brand-navy mt-1 uppercase font-mono">
                          {getUnidadeValue(selectedTask) || 'Não especificada'}
                        </p>
                      </div>
                    </div>

                    {getLocalValue(selectedTask) && (
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100/60 space-y-2.5">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest font-mono block pb-0.5">Localização / Área de Atuação</span>
                            <p className="text-xs font-black text-slate-900 mt-1 uppercase flex items-center gap-1.5 animate-fade-in font-sans">
                              <MapPin className="w-3.5 h-3.5 text-brand-navy shrink-0 animate-bounce" />
                              {getLocalValue(selectedTask)}
                            </p>
                          </div>
                          
                          <a 
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(getLocalValue(selectedTask))}`}
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-[9px] font-bold text-blue-600 hover:text-blue-800 transition-colors uppercase font-mono tracking-wider flex items-center gap-1 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100 shrink-0"
                          >
                            <Link className="w-2.5 h-2.5" />
                            Ver no Maps
                          </a>
                        </div>
                        
                        {/* Interactive Map */}
                        <InteractiveMiniMap location={getLocalValue(selectedTask)} />
                      </div>
                    )}

                    {getComposicaoValue(selectedTask) && (
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100/60">
                        <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest font-mono block font-mono pb-0.5">Composição Acordada / Viaturas / Efetivo</span>
                        <p className="text-xs font-black text-slate-900 mt-1.5 leading-relaxed bg-white border border-slate-200/70 p-3 rounded-lg shadow-sm">
                          {getComposicaoValue(selectedTask)}
                        </p>
                      </div>
                    )}

                    {getResponsavelValue(selectedTask) && (
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100/60 flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200/80 flex items-center justify-center shrink-0">
                          <User className="w-4 h-4 text-brand-navy" />
                        </div>
                        <div>
                          <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest font-mono block pb-0.5">Responsável pela Solicitação</span>
                          <p className="text-xs font-black text-slate-900 mt-0.5 uppercase">
                            {getResponsavelValue(selectedTask)}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100/60">
                      <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest font-mono block pb-0.5">Detalhamento da Ação</span>
                      <p className="text-xs text-slate-900 mt-1.5 leading-relaxed whitespace-pre-line text-justify font-bold bg-white border border-slate-200/70 p-3.5 rounded-lg shadow-inner">
                        {getDetalhesValue(selectedTask) || 'Sem notas adicionais para este projeto.'}
                      </p>
                    </div>
                  </div>
                ) : isApreensao ? (
                  <div className="space-y-4">
                    {/* Apreensão de Fuzil specialized modal fields */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-sky-50 border border-sky-100 p-3.5 rounded-xl">
                        <span className="text-[10px] font-black text-sky-600 uppercase tracking-widest font-mono block pb-0.5">Nº PROCESSO / SEI</span>
                        <p className="text-sm font-black text-sky-900 mt-1 font-mono tracking-tight">
                          {getApreensaoValue(selectedTask, 'processo') || 'N/A'}
                        </p>
                      </div>

                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100/60">
                        <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest font-mono block pb-0.5">R.O. (REGISTRO)</span>
                        <p className="text-sm font-black text-brand-navy mt-1 font-mono">
                          {getApreensaoValue(selectedTask, 'ro') || 'N/A'}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100/60">
                        <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest font-mono block pb-0.5 font-mono">LAUDO</span>
                        <p className="text-sm font-black text-brand-navy mt-1 font-mono">
                          {getApreensaoValue(selectedTask, 'laudo') || 'N/A'}
                        </p>
                      </div>

                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100/60">
                        <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest font-mono block pb-0.5 font-mono">ORGANIZAÇÃO (OPM/CPA)</span>
                        <p className="text-xs font-black text-brand-navy mt-1 uppercase font-mono">
                          {getApreensaoValue(selectedTask, 'opm')} ({getApreensaoValue(selectedTask, 'cpa')})
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100/60">
                        <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest font-mono block pb-0.5 font-mono">Nº DE PMS</span>
                        <p className="text-sm font-black text-brand-navy mt-1 font-mono">
                          {getApreensaoValue(selectedTask, 'numPm') || 'N/A'}
                        </p>
                      </div>

                      <div className="bg-[#FEF2F2] border border-[#FEE2E2] p-3.5 rounded-xl">
                        <span className="text-[10px] font-extrabold text-red-600 uppercase tracking-widest font-mono block pb-0.5 font-mono">Nº DE ARMAS</span>
                        <p className="text-sm font-black text-red-900 mt-1 font-mono">
                          {getApreensaoValue(selectedTask, 'numArma') || 'N/A'}
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100/60">
                      <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest font-mono block pb-0.5 font-mono font-bold">OBSERVAÇÃO DETALHES</span>
                      <p className="text-xs text-slate-900 mt-1.5 leading-relaxed whitespace-pre-line text-justify font-bold bg-white border border-slate-200/70 p-3.5 rounded-lg shadow-inner">
                        {getApreensaoValue(selectedTask, 'detalhes') || 'Nenhum detalhe extra registrado.'}
                      </p>
                    </div>
                  </div>
                ) : isEbrat ? (
                  <div className="space-y-4">
                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100/60 font-mono">
                      <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest block pb-0.5">Quantidade de EBRATs</span>
                      <p className="text-sm font-black text-brand-navy mt-1 uppercase">
                        {selectedTask.quantity.toLocaleString()}
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/60">
                        <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest font-mono block pb-0.5">Valor Quantidade</span>
                        <p className="text-2xl font-black text-brand-blue-accent mt-0.5 font-mono">
                          {selectedTask.quantity.toLocaleString()}
                        </p>
                      </div>
                      {getUnidadeValue(selectedTask) && (
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100/60">
                          <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest font-mono block pb-0.5">Unidade OPM Relacionada</span>
                          <p className="text-sm font-black text-brand-navy mt-1 uppercase font-mono">
                            {getUnidadeValue(selectedTask)}
                          </p>
                        </div>
                      )}
                    </div>

                    {getLocalValue(selectedTask) && (
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100/60 space-y-2.5">
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest font-mono block pb-0.5">Localização / Área de Atuação</span>
                            <p className="text-xs font-black text-slate-900 mt-1 uppercase flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-brand-navy shrink-0 animate-bounce" />
                              {getLocalValue(selectedTask)}
                            </p>
                          </div>
                          
                          <a 
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(getLocalValue(selectedTask))}`}
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-[9px] font-bold text-blue-600 hover:text-blue-800 transition-colors uppercase font-mono tracking-wider flex items-center gap-1 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100 shrink-0"
                          >
                            <Link className="w-2.5 h-2.5" />
                            Ver no Maps
                          </a>
                        </div>
                        
                        {/* Interactive Map */}
                        <InteractiveMiniMap location={getLocalValue(selectedTask)} />
                      </div>
                    )}

                    {getResponsavelValue(selectedTask) && (
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100/60 flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200/80 flex items-center justify-center shrink-0">
                          <User className="w-4 h-4 text-brand-navy" />
                        </div>
                        <div>
                          <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest font-mono block pb-0.5">Responsável pela Solicitação</span>
                          <p className="text-xs font-black text-slate-900 mt-0.5 uppercase">
                            {getResponsavelValue(selectedTask)}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="bg-slate-50 p-4 rounded-xl space-y-1.5 border border-slate-100/60">
                      <span className="text-[10px] font-extrabold text-slate-550 uppercase tracking-widest font-mono block pb-0.5">Nota de Observação (OBS)</span>
                      <p className="text-xs font-bold text-slate-950 leading-relaxed whitespace-normal break-words italic text-justify bg-white border border-slate-200/70 p-3.5 rounded-lg shadow-inner">
                        {selectedTask.description || (isAnuario ? "Nenhum detalhamento registrado para este documento." : "Nenhuma anotação explicativa registrada.")}
                      </p>
                    </div>
                  </>
                )}

              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button 
                  onClick={() => setSelectedTask(null)}
                  className="px-6 py-2 bg-brand-navy text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-slate-800 transition-colors"
                >
                  Fechar janela
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Interval configurator modal for multi-date Consolidated PDF (jsPDF + autoTable) */}
      <AnimatePresence>
        {isPdfModalOpen && (
          <div 
            className="fixed inset-0 z-[350] flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm"
            onClick={() => setIsPdfModalOpen(false)}
          >
            <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.95 }}
               onClick={(e) => e.stopPropagation()}
               className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col border border-slate-100 max-h-[85vh]"
            >
              {/* Header */}
              <div className="bg-brand-navy p-5 text-white flex justify-between items-center shrink-0">
                <div className="flex items-center gap-3">
                  <div className="bg-brand-blue-accent/20 p-2 rounded-lg">
                    <FileText className="w-5 h-5 text-brand-blue-accent" />
                  </div>
                  <div>
                    <h3 className="text-sm font-display font-black uppercase tracking-wider">{isEbrat ? 'Configurador de Relatório Mensal — EBRAT' : 'Configurador de Relatório — SsPD/PM3'}</h3>
                    <p className="text-[10px] text-slate-300 font-medium font-mono">{isEbrat ? 'Consolidação Mensal EBRAT SsPD/PM3' : 'Produção Consolidada SsPD/PM3'}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsPdfModalOpen(false)}
                  className="p-1 px-3 text-xs bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all font-bold"
                >
                  Sair
                </button>
               </div>

               {/* Report Title Configurator Field */}
               <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-100 space-y-1 shrink-0">
                <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider font-mono">Título Geral do Relatório</label>
                <input 
                  type="text" 
                  value={pdfReportTitle}
                  onChange={(e) => setPdfReportTitle(e.target.value)}
                  placeholder="Defina o título do dossiê consolidado..."
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-brand-navy outline-none"
                />
               </div>

               {/* Selection and List of Periods / Dates */}
               {isEbrat ? (
                  <div className="flex-1 p-6 overflow-y-auto space-y-5 custom-scrollbar">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                      Defina o Intervalo Mensal de Competências para Consolidação:
                    </span>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider font-mono">Competência Inicial</label>
                        <select 
                          value={pdfStartMonth}
                          onChange={(e) => setPdfStartMonth(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-brand-navy outline-none cursor-pointer"
                        >
                          {uniqueMonthsSorted.map(m => (
                            <option key={m.key} value={m.key}>{m.formatted}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider font-mono">Competência Final</label>
                        <select 
                          value={pdfEndMonth}
                          onChange={(e) => setPdfEndMonth(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-brand-navy outline-none cursor-pointer"
                        >
                          {uniqueMonthsSorted.map(m => (
                            <option key={m.key} value={m.key}>{m.formatted}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Highly aesthetic summary cards inside selection */}
                    <div className="p-4 bg-indigo-50/20 border border-slate-100 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                          Competências Selecionadas
                        </span>
                        <div className="flex flex-wrap gap-1.5 mt-2 max-h-24 overflow-y-auto custom-scrollbar">
                          {uniqueMonthsSorted
                            .filter(m => selectedPdfDates.includes(m.key))
                            .map(m => (
                              <span key={m.key} className="bg-brand-navy/5 text-brand-navy text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider font-mono">
                                {m.formatted.split(' / ')[0]}
                              </span>
                            ))}
                        </div>
                      </div>
                      <div className="shrink-0 text-left sm:text-right">
                        <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">
                          Acumulado do Período
                        </span>
                        <span className="font-mono text-sm font-black text-brand-navy block mt-0.5">
                          {uniqueMonthsSorted
                            .filter(m => selectedPdfDates.includes(m.key))
                            .reduce((acc, curr) => acc + curr.totalQty, 0).toLocaleString()} EBRATs
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 p-6 overflow-y-auto space-y-5 custom-scrollbar">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                      {isImplantacao ? "Selecione o filtro do Relatório (Ano e Mês da Data de Início):" : isApreensao ? "Selecione o filtro do Relatório (Ano e Mês):" : "Selecione o filtro do Relatório (Ano, Mês e Semestre):"}
                    </span>
                    
                    <div className={cn("grid grid-cols-1 gap-4", (isImplantacao || isApreensao) ? "sm:grid-cols-2" : "sm:grid-cols-3")}>
                      {/* Ano Dropdown */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider font-mono">
                          {isImplantacao ? "Ano de Início" : "Ano"}
                        </label>
                        <select 
                          value={pdfSelectedYear}
                          onChange={(e) => setPdfSelectedYear(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-brand-navy outline-none cursor-pointer"
                        >
                          {uniqueYearsSorted.map(year => (
                            <option key={year} value={year}>{year}</option>
                          ))}
                          {uniqueYearsSorted.length === 0 && (
                            <option value="2026">2026</option>
                          )}
                        </select>
                      </div>

                      {/* Mês Dropdown */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider font-mono">
                          {isImplantacao ? "Mês de Início" : "Mês"}
                        </label>
                        <select 
                          value={pdfSelectedMonth}
                          onChange={(e) => setPdfSelectedMonth(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-brand-navy outline-none cursor-pointer"
                        >
                          <option value="todos">Todos os Meses</option>
                          <option value="01">Janeiro</option>
                          <option value="02">Fevereiro</option>
                          <option value="03">Março</option>
                          <option value="04">Abril</option>
                          <option value="05">Maio</option>
                          <option value="06">Junho</option>
                          <option value="07">Julho</option>
                          <option value="08">Agosto</option>
                          <option value="09">Setembro</option>
                          <option value="10">Outubro</option>
                          <option value="11">Novembro</option>
                          <option value="12">Dezembro</option>
                        </select>
                      </div>

                      {/* Semestre Dropdown */}
                      {!isImplantacao && !isApreensao && (
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider font-mono">Semestre</label>
                          <select 
                            value={pdfSelectedSemester}
                            onChange={(e) => setPdfSelectedSemester(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-brand-navy outline-none cursor-pointer"
                          >
                            <option value="todos">Todos os Semestres</option>
                            <option value="1">1º Semestre</option>
                            <option value="2">2º Semestre</option>
                          </select>
                        </div>
                      )}
                    </div>

                    {/* Simple data summary preview info of current query */}
                    <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-2">
                      <div className="space-y-1">
                        <span className="text-[10px] text-emerald-600 font-extrabold uppercase tracking-wider block">
                          Filtro Ativo para Consolidação
                        </span>
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          <span className="bg-emerald-500/10 text-emerald-700 text-[10px] font-extrabold px-2.5 py-1 rounded-lg">
                            Ano: {pdfSelectedYear || 'Não selecionado'}
                          </span>
                          <span className="bg-emerald-500/10 text-emerald-700 text-[10px] font-extrabold px-2.5 py-1 rounded-lg font-mono">
                            Mês: {pdfSelectedMonth === 'todos' ? 'Todos' : format(new Date(2026, parseInt(pdfSelectedMonth) - 1, 1), 'MMMM', { locale: ptBR }).toUpperCase()}
                          </span>
                          {!isImplantacao && !isApreensao && (
                            <span className="bg-emerald-500/10 text-emerald-700 text-[10px] font-extrabold px-2.5 py-1 rounded-lg">
                              Semestre: {pdfSelectedSemester === 'todos' ? 'Todos' : `${pdfSelectedSemester}º Semestre`}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-left sm:text-right shrink-0">
                        <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block font-mono">
                          Registros Encontrados
                        </span>
                        <span className="font-mono text-sm font-black text-slate-700 block mt-0.5">
                          {(() => {
                            const matchingItems = data.filter(item => {
                              try {
                                if (!item.date || !isValid(item.date)) return false;
                                const itemYear = item.date.getFullYear().toString();
                                if (pdfSelectedYear && itemYear !== pdfSelectedYear) return false;
                                
                                if (pdfSelectedMonth !== 'todos') {
                                  const itemMonthStr = (item.date.getMonth() + 1).toString().padStart(2, '0');
                                  if (itemMonthStr !== pdfSelectedMonth) return false;
                                }

                                if (!isImplantacao && !isApreensao && pdfSelectedSemester !== 'todos') {
                                  const sVal = item.date.getMonth() < 6 ? '1' : '2';
                                  if (sVal !== pdfSelectedSemester) return false;
                                }
                                return true;
                              } catch {
                                return false;
                              }
                            });
                            if (isImplantacao || isApreensao) {
                              return `${matchingItems.length} registros`;
                            }
                            return `${matchingItems.length} registros (Soma: ${matchingItems.reduce((acc, curr) => acc + (curr.quantity || 0), 0)})`;
                          })()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
               {/* Actions Footer */}
               <div className="p-5 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 shrink-0">
                <span className="text-[11px] font-bold text-slate-500 font-mono">
                  {isEbrat 
                    ? `${selectedPdfDates.length} de ${uniqueMonthsSorted.length} meses selecionados`
                    : (isImplantacao || isApreensao)
                      ? `Filtro ativo: ${pdfSelectedYear}${pdfSelectedMonth !== 'todos' ? ` / Mês: ${pdfSelectedMonth}` : ''}`
                      : `Filtro ativo: ${pdfSelectedYear}${pdfSelectedMonth !== 'todos' ? ` / Mês: ${pdfSelectedMonth}` : ''}${pdfSelectedSemester !== 'todos' ? ` / Semestre: ${pdfSelectedSemester}º` : ''}`
                  }
                </span>
                
                <div className="flex gap-2 w-full sm:w-auto">
                  <button 
                    onClick={() => setIsPdfModalOpen(false)}
                    className="flex-1 sm:flex-none px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-705 text-xs font-bold uppercase tracking-wider rounded-xl transition-colors"
                  >
                    Voltar
                  </button>
                  <button 
                    onClick={executePdfGeneration}
                    className="flex-1 sm:flex-none px-6 py-2.5 bg-brand-navy text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 shadow-md"
                  >
                    <Download className="w-3.5 h-3.5 text-brand-blue-accent" />
                    Gerar PDF Consolidado
                  </button>
                </div>
               </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
