import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, ExternalLink, RefreshCw, Award, ThumbsUp, User } from 'lucide-react';
import { RecommendationResult } from '../services/types';
import { generateAIExplanation } from '../services/gemini';
import { Button } from './UI';
import ReactMarkdown from 'react-markdown';

interface ResultsProps {
  recommendation: RecommendationResult;
  onReset: () => void;
}

export function Results({ recommendation, onReset }: ResultsProps) {
  const [aiText, setAiText] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchAI = async () => {
      const text = await generateAIExplanation(recommendation);
      if (mounted) {
        setAiText(text);
        setLoading(false);
      }
    };
    fetchAI();
    return () => { mounted = false; };
  }, [recommendation]);

  const { top, alternative, enrichedProfile } = recommendation;

  if (!top) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <h2 className="text-2xl font-bold text-gray-900">Nenhuma ferramenta encontrada</h2>
        <p className="mt-2 text-gray-600">Não encontramos uma ferramenta perfeita para esse perfil exato, mas tente ajustar suas respostas.</p>
        <Button onClick={onReset} className="mt-6">Tentar Novamente</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center justify-center rounded-full bg-indigo-100 px-4 py-1.5 text-sm font-medium text-indigo-800 mb-4">
          <User className="mr-2 h-4 w-4" /> Perfil Identificado: {enrichedProfile.perfilNome}
        </div>
        <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
          Sua Recomendação Personalizada
        </h1>
        <p className="mt-4 text-lg text-gray-600">
          Analisamos seu objetivo de <strong>{enrichedProfile.objetivo.replace('_', ' ')}</strong> e estilo <strong>{enrichedProfile.estilo}</strong>.
        </p>
      </motion.div>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Top Choice */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="relative overflow-hidden rounded-2xl border-2 border-indigo-600 bg-white p-8 shadow-xl"
        >
          <div className="absolute top-0 right-0 bg-indigo-600 px-4 py-1 text-xs font-bold uppercase tracking-wider text-white rounded-bl-xl">
            Melhor Escolha
          </div>
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Award className="h-8 w-8" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{top.nome}</h3>
          <p className="mt-2 text-sm font-medium text-indigo-600">{top.categoria}</p>
          <p className="mt-4 text-gray-600">{top.description}</p>
          
          <div className="mt-6 space-y-3 border-t border-gray-100 pt-6">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Preço</span>
              <span className="font-medium text-gray-900">
                {top.preco_mensal === 0 ? 'Gratuito' : `US$ ${top.preco_mensal}/mês`}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Plano Grátis?</span>
              <span className={`font-medium ${top.tem_free ? 'text-emerald-600' : 'text-amber-600'}`}>
                {top.tem_free ? 'Sim' : 'Não'}
              </span>
            </div>
          </div>

          <div className="mt-8">
            <a 
              href={top.link_afiliado} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              Acessar Ferramenta <ExternalLink className="ml-2 h-4 w-4" />
            </a>
          </div>
        </motion.div>

        {/* Alternative */}
        {alternative && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col rounded-2xl border border-gray-200 bg-gray-50 p-8"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-gray-600 shadow-sm">
              <ThumbsUp className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">{alternative.nome}</h3>
            <p className="mt-1 text-sm font-medium text-gray-500">{alternative.categoria}</p>
            <p className="mt-4 flex-grow text-gray-600">{alternative.description}</p>
            
            <div className="mt-6 pt-6">
              <a 
                href={alternative.link_afiliado} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center rounded-xl border-2 border-gray-200 bg-white px-6 py-3 font-semibold text-gray-700 transition-colors hover:bg-gray-50 hover:border-gray-300"
              >
                Ver Alternativa <ExternalLink className="ml-2 h-4 w-4" />
              </a>
            </div>
          </motion.div>
        )}
      </div>

      {/* AI Explanation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-12 rounded-2xl bg-gradient-to-br from-indigo-900 to-purple-900 p-8 text-white shadow-xl"
      >
        <div className="flex items-center gap-3 mb-6">
          <Sparkles className="h-6 w-6 text-yellow-300" />
          <h3 className="text-xl font-bold">Análise da IA</h3>
        </div>
        
        {loading ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-white/30 border-t-white"></div>
            <p className="text-indigo-200 animate-pulse">Gerando explicação personalizada...</p>
          </div>
        ) : (
          <div className="prose prose-invert max-w-none text-indigo-100">
            <ReactMarkdown>{aiText}</ReactMarkdown>
          </div>
        )}
      </motion.div>

      <div className="mt-12 text-center">
        <Button variant="outline" onClick={onReset}>
          <RefreshCw className="mr-2 h-4 w-4" /> Fazer Novo Quiz
        </Button>
      </div>
    </div>
  );
}
