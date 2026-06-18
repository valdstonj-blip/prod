import Papa from 'papaparse';
import { parse, isValid } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { TaskData, AdminData } from '../types';

const MONTH_MAP: Record<string, string> = {
  'janeiro': '01',
  'fevereiro': '02',
  'março': '03',
  'marco': '03',
  'abril': '04',
  'maio': '05',
  'junho': '06',
  'julho': '07',
  'agosto': '08',
  'setembro': '09',
  'outubro': '10',
  'novembro': '11',
  'dezembro': '12'
};

function parsePortugueseDate(dateStr: string): Date {
  if (!dateStr) return new Date();
  
  // Normalize: handle "14deabril" -> "14 de abril" and remove extra spaces
  const cleanStr = dateStr.trim()
    .toLowerCase()
    .replace(/(\d+)([a-z]+)/g, '$1 $2')
    .replace(/([a-z]+)(\d+)/g, '$1 $2')
    .replace(/\bde\b/g, ' ') // Remove standalone "de"
    .replace(/de([a-z]+)/g, ' $1') // Handle joined "deabril" -> " abril"
    .replace(/\s+/g, ' '); // Normalize spaces
  
  // Try standard DD/MM/YYYY
  let parsed = parse(cleanStr, 'dd/MM/yyyy', new Date());
  if (isValid(parsed)) return parsed;

  // Try YYYY-MM-DD (ISO)
  parsed = new Date(cleanStr);
  if (isValid(parsed) && !isNaN(parsed.getTime())) return parsed;

  // Try DD/MonthName/YYYY or DD de MonthName de YYYY
  const parts = cleanStr.split(/[\/\-\s\.]/).filter(p => p && p !== 'de');
  if (parts.length >= 2) {
    const day = parts[0].padStart(2, '0');
    let monthName = parts[1].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    let year = parts[2] || String(new Date().getFullYear());

    // If day is actually the year (YYYY-MM-DD), swap
    if (parts[0].length === 4) {
      const y = parts[0];
      const m = parts[1].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
      const d = parts[2]?.padStart(2, '0') || '01';
      
      const mNum = MONTH_MAP[m] || m.padStart(2, '0');
      const normalizedDate = `${d}/${mNum}/${y}`;
      parsed = parse(normalizedDate, 'dd/MM/yyyy', new Date());
      if (isValid(parsed)) return parsed;
    }
    
    const monthNum = MONTH_MAP[monthName];
    if (monthNum) {
      const fullYear = year.length === 2 ? `20${year}` : year;
      const normalizedDate = `${day}/${monthNum}/${fullYear}`;
      parsed = parse(normalizedDate, 'dd/MM/yyyy', new Date());
      if (isValid(parsed)) return parsed;
    }
    
    // Try if month is numeric but separated by something else
    if (!isNaN(parseInt(monthName))) {
      const fullYear = year.length === 2 ? `20${year}` : year;
      const normalizedDate = `${day}/${monthName.padStart(2, '0')}/${fullYear}`;
      parsed = parse(normalizedDate, 'dd/MM/yyyy', new Date());
      if (isValid(parsed)) return parsed;
    }
  }

  return new Date();
}

export function getCanonicalFields(keys: string[]): Record<string, string | undefined> {
  const clean = (val: string) => {
    if (!val) return "";
    return val
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  };

  const findKey = (terms: string[], excludeKeys: string[] = []) => {
    for (const term of terms) {
      const termClean = clean(term);
      const exact = keys.find(k => clean(k) === termClean && !excludeKeys.includes(k));
      if (exact) return exact;
    }
    for (const term of terms) {
      const termClean = clean(term);
      if (termClean.length <= 2) continue; // Skip very short terms for partial matching
      const partial = keys.find(k => clean(k).includes(termClean) && !excludeKeys.includes(k));
      if (partial) return partial;
    }
    return undefined;
  };

  const idKey = findKey(['id', 'codigo', 'numero', 'ref', 'nº', 'n', 'processo']);
  const dateKey = findKey(['data', 'periodo', 'date', 'dia', 'mes', 'ano']);
  const tipoKey = findKey(['tema', 'tipo', 'assunto', 'documento', 'type', 'categoria', 'operacao', 'acao', 'atividade', 'atividades']);
  
  // Exclude the identified ID key to avoid mapping sequence number Nº column as quantity
  const excludeFromQty = idKey ? [idKey] : [];
  const qtyKey = findKey([
    'quantidade', 'quant', 'horas', 'volume', 'quantity', 'qtd', 'valor', 'total', 'docs', 'documentos',
    'ebrat', 'ebrats', 'realizado', 'realizados', 'finalizado', 'finalizados', 'atendido', 'atendidos'
  ], excludeFromQty);

  const statusKey = findKey(['semestre', 'status', 'situacao', 'concluido', 'state', 'fase']);
  const docRefKey = findKey(['doc', 'ref', 'codigo', 'id', 'n', 'numero', 'documento', 'processo']);
  const unidadeKey = findKey(['unidade', 'unidade apoiada', 'bpm', 'batalhao', 'opm', 'setor', 'equipe', 'unid']);
  const horarioKey = findKey(['horario', 'horaria', 'hora', 'turno', 'periodo', 'tempo', 'prazo']);
  const localKey = findKey(['local', 'local_mapa', 'local do emprego', 'endereco', 'bairro', 'rua', 'onde', 'location']);
  const composicaoKey = findKey(['composicao', 'composicao de forca', 'forca', 'efetivo', 'vtr', 'membros', 'policiais']);
  const respKey = findKey(['responsavel', 'responsável', 'responsabilidade', 'quem', 'solicitante', 'solicitacao', 'responsible']);

  return {
    id: idKey,
    date: dateKey,
    tipoDocumento: tipoKey,
    descricaoApoio: findKey(['msg', 'descricao', 'apoio', 'operacao', 'details', 'nota', 'comentario', 'detalhes_op', 'mensagem', 'detalhes', 'obs', 'observacoes']),
    quantidade: qtyKey,
    status: statusKey,
    docRef: docRefKey,
    unidadeApoiada: unidadeKey,
    horario: horarioKey,
    localEmprego: localKey,
    composicaoForce: composicaoKey,
    responsavel: respKey
  };
}

export function parseCSV(csvString: string): TaskData[] {
  if (!csvString || csvString.trim().length === 0) return [];

  try {
    // Remove BOM if present
    const cleanCsvString = csvString.replace(/^\uFEFF/, '');

    const { data: rawRows, errors } = Papa.parse(cleanCsvString, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (header) => header.trim(),
      dynamicTyping: false,
      delimitersToGuess: [',', ';', '\t', '|']
    });

    if (errors.length > 0) {
      console.warn('PapaParse warnings:', errors);
    }

    if (!Array.isArray(rawRows) || rawRows.length === 0) return [];

    const keys = Object.keys(rawRows[0] || {});
    const map = getCanonicalFields(keys);

    return rawRows.filter(row => {
      if (!row) return false;
      const values = Object.values(row);
      if (values.length === 0) return false;
      
      const hasData = values.some(val => val !== null && val !== undefined && String(val).trim() !== '');
      if (!hasData) return false;
      
      const firstVal = String(values[0] || '').toLowerCase();
      const secondVal = String(values[1] || '').toLowerCase();
      if (firstVal === 'data' && (secondVal === 'tema' || secondVal === 'tipo' || secondVal === 'assunto')) return false;

      // Filter footer/summary/total calculation rows
      const isFooterOrSummary = values.some(val => {
        const valStr = String(val).toLowerCase();
        return valStr.includes('total de') || valStr === 'total' || valStr === 'soma' || valStr.includes('soma de') || valStr === 'media';
      });
      if (isFooterOrSummary) return false;
      
      return true;
    }).map((row, index) => {
      try {
        let parsedDate: Date;
        const anoKey = keys.find(k => {
          const l = k.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
          const cleanK = l.replace(/[^a-z0-9]/g, '');
          return l === 'ano' || cleanK === 'ano' || cleanK === 'dataano' || l.includes('anoreferencia') || l.includes('ano de referencia');
        });
        const mesKey = keys.find(k => {
          const l = k.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
          const cleanK = l.replace(/[^a-z0-9]/g, '');
          return l === 'mes' || cleanK === 'mes' || cleanK === 'datames' || l.includes('mesreferencia') || l.includes('mes de referencia');
        });
        
        if (anoKey && mesKey && row[anoKey] && row[mesKey]) {
          const anoVal = String(row[anoKey]).trim();
          const mesVal = String(row[mesKey]).trim();
          parsedDate = parsePortugueseDate(`01/${mesVal}/${anoVal}`);
        } else {
          const dateKey = map.date || keys[0];
          parsedDate = parsePortugueseDate(String(row[dateKey] || ''));
        }

        const typeKey = map.tipoDocumento || keys[1];
        const descKey = map.descricaoApoio || keys[2];
        const qtyKey = map.quantidade || keys[3];
        const statusKey = map.status || 'Status';
        const idKey = map.id || 'ID';

        const rawType = String(row[typeKey] || '').trim();
        const type = rawType.toUpperCase() || 'OUTROS';
        const rawDesc = String(row[descKey] || '').trim();
        const description = rawDesc;
        
        const isBrat = type.includes('BRAT') || description.toUpperCase().includes('BRAT');
        
        let qty = 0;
        const rawQty = row[qtyKey];
        
        if (rawQty === undefined || rawQty === null || String(rawQty).trim() === '') {
          qty = 1;
        } else {
          let cleanQty = String(rawQty).trim();
          cleanQty = cleanQty.replace(/[^\d.,-]/g, '');
          
          if (cleanQty === '' || cleanQty === '-') {
            qty = 1;
          } else if (cleanQty === '0') {
            qty = 0;
          } else {
            if (cleanQty.includes('.') && cleanQty.includes(',')) {
              if (cleanQty.indexOf('.') < cleanQty.indexOf(',')) {
                cleanQty = cleanQty.replace(/\./g, '').replace(',', '.');
              } else {
                cleanQty = cleanQty.replace(/,/g, '');
              }
            } else if (cleanQty.includes(',')) {
              const parts = cleanQty.split(',');
              if (parts[parts.length - 1].length === 3) {
                cleanQty = cleanQty.replace(',', '');
              } else {
                cleanQty = cleanQty.replace(',', '.');
              }
            } else if (cleanQty.includes('.')) {
              const parts = cleanQty.split('.');
              if (parts[parts.length - 1].length === 3) {
                cleanQty = cleanQty.replace(/\./g, '');
              }
            }
            
            qty = parseFloat(cleanQty);
            if (isNaN(qty)) qty = 1;
          }
        }

        return {
          id: row[idKey] ? `${String(row[idKey]).trim()}-${index}` : `DOC-${index}-${Date.now()}`,
          date: parsedDate,
          type,
          status: String(row[statusKey] || 'Concluído').trim(),
          description,
          quantity: qty,
          isBrat,
          docRef: map.docRef ? String(row[map.docRef] || '').trim() : undefined,
          unidade: map.unidadeApoiada ? String(row[map.unidadeApoiada] || '').trim() : undefined,
          horario: map.horario ? String(row[map.horario] || '').trim() : undefined,
          local: map.localEmprego ? String(row[map.localEmprego] || '').trim() : undefined,
          detalhes: map.descricaoApoio ? String(row[map.descricaoApoio] || '').trim() : undefined,
          composicao: map.composicaoForce ? String(row[map.composicaoForce] || '').trim() : undefined,
          responsavel: map.responsavel ? String(row[map.responsavel] || '').trim() : undefined,
          rawRow: row
        };
      } catch (err) {
        console.error(`Erro na linha ${index}:`, err);
        return {
          id: `ERR-${index}`,
          date: new Date(),
          type: 'ERRO',
          status: 'Erro',
          description: 'Erro na linha',
          quantity: 0,
          isBrat: false
        };
      }
    });
  } catch (globalError) {
    console.error('Erro global parseCSV:', globalError);
    return [];
  }
}

export function parseAdminCSV(csvString: string): AdminData[] {
  if (!csvString || csvString.trim().length === 0) return [];

  const cleanCsvString = csvString.replace(/^\uFEFF/, '');

  const { data } = Papa.parse(cleanCsvString, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (header) => header.trim(),
    delimitersToGuess: [',', ';', '\t', '|']
  });

  return (data as any[]).filter(row => {
    const values = Object.values(row);
    return values.some(val => val !== null && val !== undefined && val !== '');
  }).map((row, index) => {
    const keys = Object.keys(row);
    const findKey = (terms: string[]) => {
      for (const term of terms) {
        const exact = keys.find(k => k.toLowerCase() === term.toLowerCase());
        if (exact) return exact;
      }
      for (const term of terms) {
        const partial = keys.find(k => k.toLowerCase().includes(term.toLowerCase()));
        if (partial) return partial;
      }
      return undefined;
    };

    const startKey = findKey(['data inicio', 'inicio', 'data', 'start']) || keys[0];
    const actionKey = findKey(['ação', 'tema', 'assunto', 'theme', 'action']) || keys[1];
    const opmKey = findKey(['opm', 'unidade', 'setor']) || keys[2];
    const localKey = findKey(['local', 'onde', 'location']) || keys[3];
    const deadlineKey = findKey(['prazo', 'limite', 'deadline']) || keys[4];
    const statusKey = findKey(['status', 'situação', 'state']) || keys[5];
    const endKey = findKey(['data termino', 'termino', 'fim', 'end']) || keys[6];
    const pubKey = findKey(['publicação', 'pub', 'publication']) || keys[7];
    const obsKey = findKey(['observações', 'obs', 'description']) || keys[8];
    const respKey = findKey(['responsavel', 'responsável', 'responsible']) || keys[9];
    const phoneKey = findKey(['telefone', 'tel', 'phone']) || keys[10];
    const processKey = findKey(['numero do processo', 'processo', 'nº processo', 'n processo']) || keys[11];
    const progressKey = findKey(['progresso', 'progress', 'barra prog']) || keys[12];
    const daysKey = findKey(['dias restan', 'restantes', 'days remaining']) || keys[13];
    const alertKey = findKey(['alerta', 'alert', 'sinal']) || keys[14];
    const idKey = findKey(['id', 'código', 'número', 'ref', 'nº']) || 'id';

    // Helper to parse percentages like "87,4%"
    const parsePercent = (val: string) => {
      if (!val) return undefined;
      const clean = val.replace('%', '').replace(',', '.').trim();
      return parseFloat(clean);
    };

    return {
      id: row[idKey] ? `${String(row[idKey]).trim()}-${index}` : `ADM-${index}`,
      startDate: parsePortugueseDate(String(row[startKey] || '')),
      action: String(row[actionKey] || '').trim(),
      opm: String(row[opmKey] || '').trim(),
      location: String(row[localKey] || '').trim(),
      deadline: String(row[deadlineKey] || '').trim(),
      status: String(row[statusKey] || '').trim(),
      endDate: row[endKey] ? parsePortugueseDate(String(row[endKey])) : undefined,
      publication: String(row[pubKey] || '').trim(),
      observations: String(row[obsKey] || '').trim(),
      responsible: String(row[respKey] || '').trim(),
      phone: String(row[phoneKey] || '').trim(),
      processNumber: String(row[processKey] || '').trim(),
      progress: parsePercent(String(row[progressKey] || '')),
      daysRemaining: parseInt(String(row[daysKey] || '')) || undefined,
      alert: String(row[alertKey] || '').trim(),
    };
  });
}
