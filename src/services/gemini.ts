import { GoogleGenAI } from "@google/genai";
import { EnrichedUserProfile, RecommendationResult } from "./types";

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateAIExplanation(recResult: RecommendationResult): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    return "Chave de API do Gemini não configurada.";
  }

  const { enrichedProfile: profile, top, alternative } = recResult;

  const prompt = `
    Atue como um consultor especialista em ferramentas de IA.
    
    Analise este perfil de usuário:
    - Objetivo: ${profile.objetivo}
    - Estilo: ${profile.estilo}
    - Nível: ${profile.complexidade}
    - Foco: ${profile.foco.join(', ')}
    - Orçamento: ${profile.orcamento.soGratis ? 'Somente Grátis' : 'Até R$' + profile.orcamento.maxPreco}
    
    Recomendação Principal: ${top?.nome} (${top?.categoria})
    - Pontos fortes para este perfil: ${top?.breakdown ? JSON.stringify(top.breakdown) : 'N/A'}
    
    Recomendação Alternativa: ${alternative?.nome} (${alternative?.categoria})
    
    Gere uma explicação curta (2-3 parágrafos) e direta para o usuário.
    1. Comece validando o perfil dele ("Como um ${profile.perfilNome}, você precisa de...").
    2. Explique por que a ferramenta principal é a escolha ideal, citando benefícios específicos (ex: "O ${top?.nome} é perfeito porque...").
    3. Mencione como ela se adequa ao tempo disponível (${profile.tempo}) e orçamento.
    4. Mencione a alternativa como uma opção válida caso ele queira comparar.
    
    Tom de voz: Profissional, encorajador e direto.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    
    return response.text || "Não foi possível gerar a explicação.";
  } catch (error) {
    console.error("Erro ao chamar Gemini:", error);
    return "Desculpe, não consegui conectar com a IA no momento.";
  }
}
