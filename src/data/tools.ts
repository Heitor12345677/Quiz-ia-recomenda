export interface Tool {
  id: string;
  nome: string;
  categoria: string;
  perfil_indicado: string[];
  nivel_minimo: string;
  preco_mensal: number;
  tem_free: boolean;
  foco: string;
  prioridade: number; // 1 (highest) to 5 (lowest)
  link_afiliado: string;
  description: string;
}

export const TOOLS_DB: Tool[] = [
  {
    id: '1',
    nome: 'ChatGPT Plus',
    categoria: 'Texto/Assistente',
    perfil_indicado: ['iniciante', 'autonomo', 'avancado'],
    nivel_minimo: 'Básico',
    preco_mensal: 20,
    tem_free: true,
    foco: 'texto',
    prioridade: 1,
    link_afiliado: 'https://chat.openai.com',
    description: 'O assistente de IA mais versátil para escrita, análise e codificação.'
  },
  {
    id: '2',
    nome: 'Midjourney',
    categoria: 'Imagem',
    perfil_indicado: ['autonomo', 'avancado'],
    nivel_minimo: 'Intermediário',
    preco_mensal: 10,
    tem_free: false,
    foco: 'design',
    prioridade: 2,
    link_afiliado: 'https://midjourney.com',
    description: 'Geração de imagens artísticas de altíssima qualidade via comandos de texto.'
  },
  {
    id: '3',
    nome: 'Canva Pro',
    categoria: 'Design',
    perfil_indicado: ['iniciante', 'autonomo'],
    nivel_minimo: 'Básico',
    preco_mensal: 12,
    tem_free: true,
    foco: 'design',
    prioridade: 1,
    link_afiliado: 'https://canva.com',
    description: 'Plataforma de design intuitiva com recursos mágicos de IA integrados.'
  },
  {
    id: '4',
    nome: 'Zapier',
    categoria: 'Automação',
    perfil_indicado: ['autonomo', 'empresa'],
    nivel_minimo: 'Intermediário',
    preco_mensal: 29,
    tem_free: true,
    foco: 'automacao',
    prioridade: 2,
    link_afiliado: 'https://zapier.com',
    description: 'Conecte seus apps e automatize fluxos de trabalho sem saber programar.'
  },
  {
    id: '5',
    nome: 'Make (Integromat)',
    categoria: 'Automação',
    perfil_indicado: ['avancado', 'desenvolvedor'],
    nivel_minimo: 'Avançado',
    preco_mensal: 9,
    tem_free: true,
    foco: 'automacao',
    prioridade: 3,
    link_afiliado: 'https://make.com',
    description: 'Automação visual poderosa para fluxos de trabalho complexos.'
  },
  {
    id: '6',
    nome: 'Jasper',
    categoria: 'Copywriting',
    perfil_indicado: ['marketing', 'empresa'],
    nivel_minimo: 'Intermediário',
    preco_mensal: 49,
    tem_free: false,
    foco: 'texto',
    prioridade: 3,
    link_afiliado: 'https://jasper.ai',
    description: 'IA especializada em criar conteúdo de marketing que converte.'
  },
  {
    id: '7',
    nome: 'Descript',
    categoria: 'Vídeo/Áudio',
    perfil_indicado: ['criador', 'iniciante'],
    nivel_minimo: 'Básico',
    preco_mensal: 15,
    tem_free: true,
    foco: 'video',
    prioridade: 2,
    link_afiliado: 'https://descript.com',
    description: 'Edite vídeos e podcasts editando o texto da transcrição.'
  },
  {
    id: '8',
    nome: 'Runway Gen-2',
    categoria: 'Vídeo',
    perfil_indicado: ['avancado', 'artista'],
    nivel_minimo: 'Avançado',
    preco_mensal: 15,
    tem_free: true,
    foco: 'video',
    prioridade: 3,
    link_afiliado: 'https://runwayml.com',
    description: 'Ferramenta avançada para geração e edição de vídeos com IA.'
  },
  {
    id: '9',
    nome: 'Notion AI',
    categoria: 'Produtividade',
    perfil_indicado: ['iniciante', 'organizado'],
    nivel_minimo: 'Básico',
    preco_mensal: 10,
    tem_free: false,
    foco: 'texto',
    prioridade: 2,
    link_afiliado: 'https://notion.so',
    description: 'Seu espaço de trabalho conectado, agora com poderes de escrita de IA.'
  },
  {
    id: '10',
    nome: 'Leonardo.ai',
    categoria: 'Imagem',
    perfil_indicado: ['iniciante', 'artista'],
    nivel_minimo: 'Básico',
    preco_mensal: 0,
    tem_free: true,
    foco: 'design',
    prioridade: 2,
    link_afiliado: 'https://leonardo.ai',
    description: 'Alternativa poderosa ao Midjourney com ótima interface web.'
  },
  {
    id: '11',
    nome: 'Perplexity AI',
    categoria: 'IA/Pesquisa',
    perfil_indicado: ['aprender', 'estudante', 'avancado'],
    nivel_minimo: 'Básico',
    preco_mensal: 20,
    tem_free: true,
    foco: 'educacao',
    prioridade: 1,
    link_afiliado: 'https://perplexity.ai',
    description: 'Motor de resposta conversacional que cita fontes em tempo real para pesquisa rápida.'
  },
  {
    id: '12',
    nome: 'Otter.ai',
    categoria: 'Produtividade',
    perfil_indicado: ['profissional', 'estudante', 'colaborativo'],
    nivel_minimo: 'Básico',
    preco_mensal: 10,
    tem_free: true,
    foco: 'produtividade',
    prioridade: 2,
    link_afiliado: 'https://otter.ai',
    description: 'Assistente de reuniões que grava áudio, transcreve notas e captura slides automaticamente.'
  },
  {
    id: '13',
    nome: 'Bardeen',
    categoria: 'Automação',
    perfil_indicado: ['autonomo', 'marketing', 'intermediario'],
    nivel_minimo: 'Intermediário',
    preco_mensal: 0,
    tem_free: true,
    foco: 'automacao',
    prioridade: 2,
    link_afiliado: 'https://bardeen.ai',
    description: 'Automação de fluxo de trabalho diretamente no navegador para economizar tempo em tarefas repetitivas.'
  },
  {
    id: '14',
    nome: 'Gamma',
    categoria: 'Apresentação',
    perfil_indicado: ['criador', 'executivo', 'visual'],
    nivel_minimo: 'Básico',
    preco_mensal: 0,
    tem_free: true,
    foco: 'apresentacao',
    prioridade: 1,
    link_afiliado: 'https://gamma.app',
    description: 'Crie apresentações, documentos e páginas da web visualmente impressionantes em segundos com IA.'
  },
  {
    id: '15',
    nome: 'ElevenLabs',
    categoria: 'Áudio/Voz',
    perfil_indicado: ['criador', 'video', 'marketing'],
    nivel_minimo: 'Intermediário',
    preco_mensal: 5,
    tem_free: true,
    foco: 'audio',
    prioridade: 2,
    link_afiliado: 'https://elevenlabs.io',
    description: 'A tecnologia de síntese de voz (TTS) mais realista e versátil para criadores de conteúdo.'
  },
  {
    id: '16',
    nome: 'ChatGPT Team',
    categoria: 'Texto/Colaborativo',
    perfil_indicado: ['empresa', 'colaborativo'],
    nivel_minimo: 'Intermediário',
    preco_mensal: 30,
    tem_free: false,
    foco: 'texto, colaborativo',
    prioridade: 1,
    link_afiliado: 'https://chat.openai.com/team',
    description: 'Versão colaborativa do ChatGPT para equipes, com recursos avançados de gerenciamento e acesso prioritário.'
  }
];
