export interface TaskData {
  id: string;
  date: Date;
  type: string;
  status: string;
  description: string;
  quantity: number;
  isBrat: boolean;
  docRef?: string;
  unidade?: string;
  horario?: string;
  local?: string;
  detalhes?: string;
  composicao?: string;
  responsavel?: string;
  rawRow?: Record<string, any>;
}

export interface AdminData {
  id: string;
  startDate: Date;
  action: string;
  opm: string;
  location: string;
  deadline?: string;
  status?: string;
  endDate?: Date;
  publication?: string;
  observations: string;
  responsible?: string;
  phone?: string;
  processNumber?: string;
  progress?: number;
  daysRemaining?: number;
  alert?: string;
}

export interface DataRow {
  data: string;
  tema: string;
  obs: string;
  quantidade: number;
}

export interface DashboardStats {
  totalTasks: number;
  totalBrat: number;
  totalOthers: number;
  completionRate: number;
  totalQuantity: number;
}

export interface ChartData {
  name: string;
  value: number;
}

export interface TimelineData {
  data: string;
  quantidade: number;
  acumulado: number;
}

export interface VariacaoMensalData {
  mes: string;
  quantidade: number;
  variacao: number;
  percentual: number;
}
