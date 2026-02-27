import React, { useState } from 'react';
import { Bot, ArrowRight } from 'lucide-react';
import { Quiz } from './components/Quiz';
import { Results } from './components/Results';
import { findBestTools } from './services/recommendation';
import { UserProfile, RecommendationResult } from './services/types';
import { motion } from 'motion/react';

function App() {
  const [started, setStarted] = useState(false);
  const [recommendation, setRecommendation] = useState<RecommendationResult | null>(null);

  const handleStart = () => {
    setStarted(true);
  };

  const handleQuizComplete = (userProfile: UserProfile) => {
    const rec = findBestTools(userProfile);
    setRecommendation(rec);
  };

  const handleReset = () => {
    setRecommendation(null);
    setStarted(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Bot className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-gray-900">AI ToolFinder</span>
          </div>
        </div>
      </header>

      <main>
        {!started && (
          <div className="relative overflow-hidden pt-16 pb-32">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="text-center">
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl"
                >
                  Encontre a ferramenta de IA <br />
                  <span className="text-indigo-600">perfeita para você</span>
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-600"
                >
                  Responda a 4 perguntas rápidas e nossa inteligência artificial analisará seu perfil para recomendar as melhores ferramentas do mercado.
                </motion.p>
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mt-10 flex items-center justify-center gap-x-6"
                >
                  <button
                    onClick={handleStart}
                    className="rounded-xl bg-indigo-600 px-8 py-4 text-lg font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-all hover:scale-105 flex items-center gap-2"
                  >
                    Começar Quiz <ArrowRight className="h-5 w-5" />
                  </button>
                </motion.div>
              </div>
            </div>
          </div>
        )}

        {started && !recommendation && (
          <Quiz onComplete={handleQuizComplete} />
        )}

        {recommendation && (
          <Results 
            recommendation={recommendation} 
            onReset={handleReset} 
          />
        )}
      </main>
    </div>
  );
}

export default App;
