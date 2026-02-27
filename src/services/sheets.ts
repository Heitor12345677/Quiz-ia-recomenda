import { DB_CONFIG } from '../config';
import { EnrichedUserProfile, ScoredTool, RecommendationResult } from './types';

export const SCHEMAS = {
  db_leads: [
    'id_sessao', 'timestamp', 'email', 'nome', 'foco',
    'complexidade', 'estilo', 'orcamento_max', 'so_gratis',
    'status', 'origem', 'ip_hash',
  ],
  db_recomendacoes: [
    'id_sessao', 'timestamp', 'email', 'posicao_ranking',
    'tool_id', 'tool_nome', 'tool_categoria', 'tool_preco',
    'tool_tem_free', 'tool_link', 'score_total', 'score_foco',
    'score_estilo', 'score_free_plan', 'score_prioridade', 'score_categoria',
  ],
  db_log: [
    'id_sessao', 'timestamp', 'evento', 'descricao', 'dados_extras',
  ],
};

export interface SessionData {
  id_sessao: string;
  timestamp: string;
  origem?: string;
  ip_hash?: string;
}

/**
 * Saves lead data matching db_leads schema
 */
export async function saveLead(session: SessionData, profile: EnrichedUserProfile, email: string, nome: string): Promise<boolean> {
  const sheetName = DB_CONFIG.sheets.leads;
  
  const row = {
    id_sessao: session.id_sessao,
    timestamp: session.timestamp,
    email: email,
    nome: nome,
    foco: profile.foco.join(', '),
    complexidade: profile.complexidade,
    estilo: profile.estilo,
    orcamento_max: profile.orcamento.maxPreco,
    so_gratis: profile.orcamento.soGratis,
    status: DB_CONFIG.statusPadrao,
    origem: session.origem || 'web',
    ip_hash: session.ip_hash || 'anon'
  };

  console.log(`[Google Sheets Service] Saving to "${sheetName}"`);
  console.log('Row Data:', JSON.stringify(row, null, 2));
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  return true;
}

/**
 * Saves a single recommendation row matching db_recomendacoes schema
 */
async function saveRecommendationRow(session: SessionData, email: string, tool: ScoredTool, rank: number): Promise<boolean> {
  const sheetName = DB_CONFIG.sheets.recomendacoes;

  const row = {
    id_sessao: session.id_sessao,
    timestamp: session.timestamp,
    email: email,
    posicao_ranking: rank,
    tool_id: tool.id,
    tool_nome: tool.nome,
    tool_categoria: tool.categoria,
    tool_preco: tool.preco_mensal,
    tool_tem_free: tool.tem_free,
    tool_link: tool.link_afiliado,
    score_total: tool.score,
    score_foco: tool.breakdown.focoExato || 0,
    score_estilo: tool.breakdown.estiloCompativel || 0,
    score_free_plan: tool.breakdown.freePlanSeguro || 0,
    score_prioridade: tool.breakdown.prioridadeAlta || 0,
    score_categoria: tool.breakdown.categoriaEstrategica || 0
  };

  console.log(`[Google Sheets Service] Saving to "${sheetName}" (Rank #${rank})`);
  console.log('Row Data:', JSON.stringify(row, null, 2));

  return true;
}

/**
 * Saves all recommendations from the result
 */
export async function saveRecommendations(session: SessionData, email: string, result: RecommendationResult): Promise<boolean> {
  if (result.top) {
    await saveRecommendationRow(session, email, result.top, 1);
  }
  if (result.alternative) {
    await saveRecommendationRow(session, email, result.alternative, 2);
  }
  return true;
}

/**
 * Logs an event matching db_log schema
 */
export async function logEvent(session: SessionData, evento: string, descricao: string, dados_extras?: any): Promise<boolean> {
  const sheetName = DB_CONFIG.sheets.log;
  
  const row = {
    id_sessao: session.id_sessao,
    timestamp: new Date().toISOString(),
    evento: evento,
    descricao: descricao,
    dados_extras: dados_extras ? JSON.stringify(dados_extras) : ''
  };

  // Only log if we have a spreadsheet ID or for debug
  console.log(`[Google Sheets Service] Logging to "${sheetName}"`);
  console.log('Log Data:', JSON.stringify(row, null, 2));
  
  return true;
}

// ------------------------------------------------------------------
// Main Orchestration Function
// ------------------------------------------------------------------

export async function salvarSessaoCompleta(
  profile: EnrichedUserProfile,
  email: string,
  result: RecommendationResult,
  origem: string = 'quiz'
): Promise<string> {
  const idSessao = gerarIdSessao();
  const session: SessionData = {
    id_sessao: idSessao,
    timestamp: getTimestamp(),
    origem,
    ip_hash: 'anon'
  };

  try {
    await logEvent(session, 'sessao_iniciada', `Nova sessão de ${email}`, { origem });

    // Use email username as name for now, or empty string
    const nome = email.split('@')[0];
    await saveLead(session, profile, email, nome);

    await saveRecommendations(session, email, result);

    const tools = [];
    if (result.top) tools.push(result.top);
    if (result.alternative) tools.push(result.alternative);

    await logEvent(session, 'resultado_entregue',
      `Top ${tools.length} ferramentas salvas com sucesso.`,
      {
        ferramentas: tools.map(r => ({ nome: r.nome, score: r.score })),
        status: DB_CONFIG.statusPadrao,
      }
    );

    console.log(`✅ Sessão ${idSessao} salva com sucesso.`);
    return idSessao;

  } catch (error: any) {
    await logEvent(session, 'erro', error.message, { stack: error.stack });
    console.log(`❌ Erro ao salvar sessão ${idSessao}: ${error.message}`);
    throw error;
  }
}

// ------------------------------------------------------------------
// Helper Functions (Adapted for Browser Environment)
// ------------------------------------------------------------------

export function gerarIdSessao(): string {
  const ts = new Date().getTime();
  const rand = Math.random().toString(36).substring(2, 6);
  return `sess_${ts}_${rand}`;
}

export function getTimestamp(): string {
  try {
    // Attempt to format in Sao Paulo time, similar to the requested format
    return new Date().toLocaleString('sv-SE', { 
      timeZone: 'America/Sao_Paulo' 
    }).replace(' ', 'T');
  } catch (e) {
    // Fallback if timezone is not supported
    return new Date().toISOString().slice(0, 19);
  }
}

export async function hashEmail(email: string): Promise<string> {
  const raw = email.trim().toLowerCase();
  const encoder = new TextEncoder();
  const data = encoder.encode(raw);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/*
// NOTE: The following function is for Google Apps Script environment (backend).
// It is kept here for reference of the database structure.

function setupDatabase() {
  const ss = SpreadsheetApp.openById(DB_CONFIG.spreadsheetId);

  const schemas = {
    db_leads: [
      'id_sessao', 'timestamp', 'email', 'nome', 'foco',
      'complexidade', 'estilo', 'orcamento_max', 'so_gratis',
      'status', 'origem', 'ip_hash',
    ],
    db_recomendacoes: [
      'id_sessao', 'timestamp', 'email', 'posicao_ranking',
      'tool_id', 'tool_nome', 'tool_categoria', 'tool_preco',
      'tool_tem_free', 'tool_link', 'score_total', 'score_foco',
      'score_estilo', 'score_free_plan', 'score_prioridade', 'score_categoria',
    ],
    db_log: [
      'id_sessao', 'timestamp', 'evento', 'descricao', 'dados_extras',
    ],
  };

  Object.entries(schemas).forEach(([nomePlanilha, cabecalho]) => {
    let sheet = ss.getSheetByName(nomePlanilha);

    if (!sheet) {
      sheet = ss.insertSheet(nomePlanilha);
      sheet.appendRow(cabecalho);

      const headerRange = sheet.getRange(1, 1, 1, cabecalho.length);
      headerRange.setFontWeight('bold');
      headerRange.setBackground('#1a1a2e');
      headerRange.setFontColor('#ffffff');
      sheet.setFrozenRows(1);

      Logger.log(`✅ Aba criada: ${nomePlanilha}`);
    } else {
      Logger.log(`ℹ️ Aba já existe: ${nomePlanilha}`);
    }
  });

  Logger.log('setupDatabase: banco de dados pronto.');
}
*/
