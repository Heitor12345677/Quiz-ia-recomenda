import { Tool } from '../data/tools';

export interface UserProfile {
  objetivo: 'ganhar_dinheiro' | 'aprender' | 'criar_conteudo';
  estilo: 'automatico' | 'manual' | 'misto';
  risco: 'baixo' | 'medio' | 'alto';
  tempo: '1h_dia' | '3h_dia' | '5h_dia';
  email?: string;
}

export interface EnrichedUserProfile extends UserProfile {
  foco: string[];
  complexidade: 'iniciante' | 'intermediario' | 'avancado';
  orcamento: { maxPreco: number; soGratis: boolean };
  perfilNome: string;
}

export interface ScoredTool extends Tool {
  score: number;
  breakdown: Record<string, number>;
}

export interface RecommendationResult {
  top: ScoredTool | null;
  alternative: ScoredTool | null;
  enrichedProfile: EnrichedUserProfile;
}
