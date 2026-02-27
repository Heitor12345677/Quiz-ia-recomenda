import { Tool, TOOLS_DB } from '../data/tools';
import { UserProfile, EnrichedUserProfile, ScoredTool, RecommendationResult } from './types';
import { salvarSessaoCompleta } from './sheets';
import { DB_CONFIG } from '../config';

// Helper functions for profile enrichment
function definirFoco(objetivo: string): string[] {
  const mapa: Record<string, string[]> = {
    'ganhar_dinheiro': ['monetizacao', 'automacao', 'design'],
    'aprender': ['educacao', 'video', 'texto'],
    'criar_conteudo': ['criacao', 'video', 'texto', 'design']
  };
  return mapa[objetivo] || [];
}

function definirComplexidade(risco: string, tempo: string): 'iniciante' | 'intermediario' | 'avancado' {
  if (risco === 'baixo' && tempo === '1h_dia') return 'iniciante';
  if (risco === 'alto' && (tempo === '5h_dia' || tempo === 'mais')) return 'avancado';
  if (risco === 'medio' || tempo === '3h_dia') return 'intermediario';
  return 'intermediario';
}

function definirOrcamento(risco: string): { maxPreco: number; soGratis: boolean } {
  switch (risco) {
    case 'baixo': return { maxPreco: 0, soGratis: true };
    case 'medio': return { maxPreco: 100, soGratis: false };
    case 'alto': return { maxPreco: Infinity, soGratis: false };
    default: return { maxPreco: 0, soGratis: true };
  }
}

export function getPerfilNome(profile: UserProfile): string {
  const { objetivo, estilo, risco, tempo } = profile;
  
  if (objetivo === 'ganhar_dinheiro') {
    if (estilo === 'automatico' && risco === 'baixo') return 'Construtor Estratégico';
    if (estilo === 'manual' && risco === 'alto') return 'Empreendedor Resiliente';
    if (tempo === '1h_dia') return 'Microempreendedor Focado';
    return 'Gerador de Renda';
  }
  
  if (objetivo === 'aprender') {
    if (tempo === '1h_dia') return 'Aprendiz Acelerado';
    if (tempo === '3h_dia') return 'Estudante Determinado';
    if (risco === 'baixo') return 'Explorador do Conhecimento';
    return 'Aprendiz Prático';
  }
  
  if (objetivo === 'criar_conteudo') {
    if (estilo === 'misto') return 'Criador Versátil';
    if (risco === 'medio') return 'Produtor de Conteúdo';
    if (tempo === '5h_dia') return 'Criador Dedicado';
    return 'Artista Digital';
  }
  
  return 'Explorador Digital';
}

/**
 * Configuração centralizada do sistema de pontuação.
 * Altere os pesos aqui sem tocar na lógica principal.
 */
const SCORE_CONFIG = {
  pesos: {
    FOCO_EXATO:          30,
    ALINHAMENTO_OBJETIVO: 20, // Adjusted
    OTIMIZACAO_TEMPO:    15, // Novo: Valoriza ferramentas rápidas para quem tem pouco tempo
    ORCAMENTO_OTIMO:     15,
    NIVEL_IDEAL:         20,
    ESTILO_COMPATIVEL:   20,
    PRIORIDADE_ALTA:     5,  // Reduced
  },

  // Categorias consideradas estratégicas para o ranqueamento
  categoriasEstrategicas: [
    'automacao',
    'monetizacao',
    'produtividade',
    'ia',
    'marketing',
    'vendas',
  ],

  // Estilos de trabalho e quais categorias de ferramenta combinam
  estiloMap: {
    visual:      ['design', 'video', 'apresentacao', 'ux', 'imagem'],
    analitico:   ['dados', 'financeiro', 'relatorio', 'bi', 'texto'],
    autonomo:    ['automacao', 'ia', 'produtividade', 'nocode'],
    colaborativo:['gestao', 'comunicacao', 'projeto', 'crm'],
    criativo:    ['conteudo', 'design', 'video', 'marketing', 'copywriting', 'texto'],
  } as Record<string, string[]>,
  
  // Mapeamento de objetivos para categorias que devem receber bônus
  objetivoMap: {
    'ganhar_dinheiro': ['monetizacao', 'vendas', 'marketing', 'automacao'],
    'aprender':        ['educacao', 'texto', 'assistente', 'produtividade', 'ia/pesquisa'],
    'criar_conteudo':  ['video', 'design', 'copywriting', 'imagem', 'audio', 'apresentacao'],
  } as Record<string, string[]>,

  // Categorias que economizam tempo (para quem tem pouco tempo)
  categoriasTempo: ['automacao', 'ia', 'produtividade', 'assistente', 'texto'],

  // Número de recomendações finais a retornar
  topN: 2,
};

/**
 * Calcula a pontuação de um candidato com base no perfil do usuário.
 */
function calcularScore(candidato: any, profile: EnrichedUserProfile, config: typeof SCORE_CONFIG) {
  const pesos = config.pesos;
  const breakdown: Record<string, number> = {};
  let score = 0;

  // 1. FOCO EXATO (+30)
  const focosDesejados = profile.foco.map(f => f.trim().toLowerCase());
  // Normalize candidate focus/category
  const focosCandidato = (candidato.foco || candidato.categoria || '')
    .toString()
    .split(',')
    .map((f: string) => f.trim().toLowerCase());

  const focoExato = focosCandidato.some((f: string) => focosDesejados.includes(f));
  breakdown.focoExato = focoExato ? pesos.FOCO_EXATO : 0;
  score += breakdown.focoExato;

  // 2. ORÇAMENTO ÓTIMO (+15)
  const LIMITE_RISCO = 50;
  
  let scoreOrcamento = 0;
  if (profile.orcamento.soGratis) {
    if (candidato.tem_free || candidato.preco_mensal === 0) {
      scoreOrcamento = pesos.ORCAMENTO_OTIMO;
    }
  } else {
    // Se tem budget
    if (candidato.preco_mensal === 0 || candidato.tem_free) {
      scoreOrcamento = pesos.ORCAMENTO_OTIMO; // Economizar é sempre bom
    } else if (candidato.preco_mensal <= profile.orcamento.maxPreco * 0.5) {
      scoreOrcamento = pesos.ORCAMENTO_OTIMO; // Bem abaixo do budget
    } else if (candidato.preco_mensal <= profile.orcamento.maxPreco) {
      scoreOrcamento = Math.floor(pesos.ORCAMENTO_OTIMO * 0.5); // Dentro do budget, mas perto do limite
    }
  }
  
  breakdown.orcamentoOtimo = scoreOrcamento;
  score += scoreOrcamento;

  // 3. PRIORIDADE ALTA (+5)
  const LIMITE_PRIORIDADE_ALTA = 3;
  const prioridadeAlta = candidato.prioridade <= LIMITE_PRIORIDADE_ALTA && candidato.prioridade > 0;
  breakdown.prioridadeAlta = prioridadeAlta ? pesos.PRIORIDADE_ALTA : 0;
  score += breakdown.prioridadeAlta;

  // 4. ALINHAMENTO COM OBJETIVO (+20)
  // Verifica se a categoria da ferramenta ajuda diretamente no objetivo macro do usuário
  const categoriaLower = (candidato.categoria || '').toString().trim().toLowerCase();
  const objetivoUsuario = profile.objetivo;
  const categoriasDoObjetivo = config.objetivoMap[objetivoUsuario] || [];
  
  const alinhamentoObjetivo = categoriasDoObjetivo.includes(categoriaLower) ||
                              focosCandidato.some((f: string) => categoriasDoObjetivo.includes(f));

  breakdown.alinhamentoObjetivo = alinhamentoObjetivo ? pesos.ALINHAMENTO_OBJETIVO : 0;
  score += breakdown.alinhamentoObjetivo;

  // 5. COMPATIBILIDADE COM ESTILO (+20)
  const estiloUsuario = (profile.estilo || '').toString().trim().toLowerCase();
  const categoriasDoEstilo = config.estiloMap[estiloUsuario] || [];
  
  const estiloCompativel = categoriasDoEstilo.includes(categoriaLower) || 
                           focosCandidato.some((f: string) => categoriasDoEstilo.includes(f));
                           
  breakdown.estiloCompativel = estiloCompativel ? pesos.ESTILO_COMPATIVEL : 0;
  score += breakdown.estiloCompativel;

  // 6. NÍVEL IDEAL (+20 ou penalidade)
  const NIVEL_MAP: Record<string, number> = { iniciante: 1, intermediario: 2, avancado: 3 };
  const DB_NIVEL_TO_SCRIPT: Record<string, string> = {
    'Básico': 'iniciante',
    'Intermediário': 'intermediario',
    'Avançado': 'avancado'
  };
  
  const toolNivelStr = DB_NIVEL_TO_SCRIPT[candidato.nivel_minimo] || 'intermediario';
  const toolNivel = NIVEL_MAP[toolNivelStr] || 2;
  const nivelDesejado = NIVEL_MAP[profile.complexidade] || 2;
  const diff = toolNivel - nivelDesejado;

  let scoreNivel = 0;
  if (diff === 0) {
    scoreNivel = pesos.NIVEL_IDEAL; // Match perfeito (+20)
  } else if (diff < 0) {
    scoreNivel = pesos.NIVEL_IDEAL - 5; // Ferramenta mais simples (+15)
  } else if (diff === 1) {
    scoreNivel = 5; // Ferramenta um nível acima (+5, penalidade grande mas não zero)
  } else {
    scoreNivel = -10; // Muito acima (-10)
  }
  
  breakdown.nivelIdeal = scoreNivel;
  score += scoreNivel;

  // 7. OTIMIZAÇÃO DE TEMPO (+15)
  // Se o usuário tem pouco tempo (1h_dia), prioriza ferramentas de automação/IA
  let scoreTempo = 0;
  if (profile.tempo === '1h_dia') {
    const economizaTempo = config.categoriasTempo.some(cat => 
      categoriaLower.includes(cat) || focosCandidato.includes(cat)
    );
    if (economizaTempo) {
      scoreTempo = pesos.OTIMIZACAO_TEMPO;
    }
  }
  breakdown.otimizacaoTempo = scoreTempo;
  score += scoreTempo;

  return { score, breakdown };
}

/**
 * Aplica o sistema de pontuação profissional sobre os candidatos filtrados,
 * ordena por score decrescente e retorna o Top N como recomendação final.
 */
function getRanking(candidatos: Tool[], profile: EnrichedUserProfile, config = SCORE_CONFIG): ScoredTool[] {
  if (!candidatos || candidatos.length === 0) {
    console.log('getRanking: nenhum candidato recebido.');
    return [];
  }

  // Aplica o cálculo de score em cada candidato
  const ranqueados = candidatos.map(candidato => {
    const { score, breakdown } = calcularScore(candidato, profile, config);
    return {
      ...candidato,
      score,
      breakdown,
    };
  });

  // Ordena por score decrescente
  ranqueados.sort((a, b) => b.score - a.score);

  // Retorna apenas o Top N
  const topN = ranqueados.slice(0, config.topN);

  console.log(`getRanking: Top ${config.topN} selecionados:`);
  topN.forEach((r, i) => {
    console.log(`  #${i + 1} | ${r.nome} | Score: ${r.score} | Breakdown: ${JSON.stringify(r.breakdown)}`);
  });

  return topN;
}

/**
 * Filtra candidatos compatíveis com o perfil (Hard Constraints)
 */
function getCandidatos(profile: EnrichedUserProfile): Tool[] {
  const NIVEL_MAP: Record<string, number> = { iniciante: 1, intermediario: 2, avancado: 3 };
  
  // Map DB values to script normalized values
  const DB_NIVEL_TO_SCRIPT: Record<string, string> = {
    'Básico': 'iniciante',
    'Intermediário': 'intermediario',
    'Avançado': 'avancado'
  };

  const nivelDesejado = NIVEL_MAP[profile.complexidade] || 2;
  const focosDesejados = profile.foco.map(f => f.trim().toLowerCase());
  const orc = profile.orcamento;

  return TOOLS_DB.filter(tool => {
    // Normalize tool data
    const toolFocos = tool.foco.split(',').map(v => v.trim().toLowerCase());
    
    const toolNivelStr = DB_NIVEL_TO_SCRIPT[tool.nivel_minimo] || 'intermediario';
    const toolNivel = NIVEL_MAP[toolNivelStr] || 2;
    
    const toolPreco = tool.preco_mensal;
    const toolTemFree = tool.tem_free;
    const toolPerfilIndicado = tool.perfil_indicado.map(p => p.trim().toLowerCase());

    // FILTRO 1 — FOCO
    const focoCompativel = toolFocos.some(f => focosDesejados.includes(f));
    if (!focoCompativel) return false;

    // FILTRO 2 — NÍVEL / COMPLEXIDADE (Flexível)
    // Permite ferramentas de nível igual, inferior, ou até 1 nível acima (com penalidade no score)
    // Exclui apenas se a ferramenta for muito avançada para um iniciante (ex: Iniciante vs Avançado)
    if (toolNivel > nivelDesejado + 1) return false;

    // FILTRO 3 — ORÇAMENTO
    if (orc.soGratis) {
      if (!toolTemFree && toolPreco !== 0) return false;
    } else {
      if (toolPreco > orc.maxPreco && !toolTemFree) return false;
    }

    // FILTRO 4 — PERFIL INDICADO
    if (toolPerfilIndicado.length > 0) {
      if (!toolPerfilIndicado.includes(profile.complexidade.trim().toLowerCase())) {
        return false;
      }
    }
    
    return true;
  });
}

/**
 * Função principal: orquestra o fluxo completo de filtragem → scoring → ranking.
 * Chame esta função a partir do seu webhook, gatilho ou endpoint de formulário.
 */
export function getRecomendacoes(profile: EnrichedUserProfile): ScoredTool[] {
  try {
    // ETAPA 1: Filtra candidatos compatíveis com o perfil
    const candidatos = getCandidatos(profile);

    if (candidatos.length === 0) {
      console.log('getRecomendacoes: nenhum candidato passou pelos filtros.');
      return [];
    }

    console.log(`getRecomendacoes: ${candidatos.length} candidato(s) após filtragem.`);

    // ETAPA 2: Aplica scoring profissional e retorna Top N
    const recomendacoes = getRanking(candidatos, profile, SCORE_CONFIG);

    return recomendacoes;

  } catch (error: any) {
    console.log(`getRecomendacoes ERROR: ${error.message}`);
    throw error;
  }
}

// Main logic ported from getCandidatos
export function findBestTools(profile: UserProfile): RecommendationResult {
  // 1. Enrich Profile
  const enrichedProfile: EnrichedUserProfile = {
    ...profile,
    foco: definirFoco(profile.objetivo),
    complexidade: definirComplexidade(profile.risco, profile.tempo),
    orcamento: definirOrcamento(profile.risco),
    perfilNome: getPerfilNome(profile)
  };

  // 2. Get Recommendations
  const topTools = getRecomendacoes(enrichedProfile);

  return {
    top: topTools[0] || null,
    alternative: topTools[1] || null,
    enrichedProfile
  };
}

// -------------------------------------------------------
// EXEMPLO DE USO / TESTE
// -------------------------------------------------------
export async function executarSistemaCompleto(
  profile: EnrichedUserProfile,
  email: string,
  origem: string = 'quiz'
) {
  // 1. Get Candidates (Filtered)
  const candidatos = getCandidatos(profile);

  // 2. Rank Candidates
  const recomendacoes = getRanking(candidatos, profile, SCORE_CONFIG);

  // 3. Prepare result object for saving
  const result: RecommendationResult = {
    top: recomendacoes[0] || null,
    alternative: recomendacoes[1] || null,
    enrichedProfile: profile
  };

  // 4. Save Session
  const idSessao = await salvarSessaoCompleta(profile, email, result, origem);

  // 5. Return formatted response
  return {
    idSessao,
    status: DB_CONFIG.statusPadrao,
    totalAnalisado: candidatos.length,
    recomendacoes: recomendacoes.map((rec, index) => ({
      posicao: index + 1,
      nome: rec.nome,
      categoria: rec.categoria,
      preco: rec.preco_mensal,
      temFree: rec.tem_free,
      link: rec.link_afiliado,
      score: rec.score,
    })),
  };
}

export function testarSistema() {
  const profileTeste: any = {
    foco:        ['monetizacao', 'automacao'],
    complexidade: 'intermediario',
    estilo:      'autonomo',
    orcamento: {
      maxPreco: 100,
      soGratis: false,
    },
    // Adding required fields to satisfy type checker if needed
    objetivo: 'ganhar_dinheiro',
    risco: 'medio',
    tempo: '3h_dia',
    perfilNome: 'Test User'
  };

  const resultado = getRecomendacoes(profileTeste);

  console.log('=== RECOMENDAÇÕES FINAIS ===');
  resultado.forEach((rec, i) => {
    console.log(`\n🏆 #${i + 1} — ${rec.nome}`);
    console.log(`   Score total : ${rec.score}`);
    console.log(`   Categoria   : ${rec.categoria}`);
    console.log(`   Preço       : R$${rec.preco_mensal}`);
    console.log(`   Free plan   : ${rec.tem_free ? 'Sim' : 'Não'}`);
    console.log(`   Link        : ${rec.link_afiliado}`);
    console.log(`   Detalhamento:`);
    console.log(`     ✔ Foco exato          : +${rec.breakdown.focoExato}`);
    console.log(`     ✔ Free plan seguro    : +${rec.breakdown.freePlanSeguro}`);
    console.log(`     ✔ Prioridade alta     : +${rec.breakdown.prioridadeAlta}`);
    console.log(`     ✔ Categoria estratég. : +${rec.breakdown.categoriaEstrategica}`);
    console.log(`     ✔ Estilo compatível   : +${rec.breakdown.estiloCompativel}`);
  });
}
