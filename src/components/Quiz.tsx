import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ArrowLeft, Sparkles, Target, Zap, Clock, ShieldAlert, Mail } from 'lucide-react';
import { OptionCard, Button } from './UI';
import { UserProfile } from '../services/types';

interface QuizProps {
  onComplete: (profile: UserProfile) => void;
}

const STEPS = [
  {
    id: 'objetivo',
    question: 'Qual é o seu principal objetivo hoje?',
    icon: <Target className="h-6 w-6" />,
    options: [
      { value: 'ganhar_dinheiro', label: 'Ganhar Dinheiro', desc: 'Quero ferramentas para monetizar ou empreender.' },
      { value: 'aprender', label: 'Aprender & Estudar', desc: 'Quero acelerar meu aprendizado e pesquisa.' },
      { value: 'criar_conteudo', label: 'Criar Conteúdo', desc: 'Quero produzir vídeos, textos ou imagens.' },
    ]
  },
  {
    id: 'estilo',
    question: 'Como você prefere trabalhar?',
    icon: <Zap className="h-6 w-6" />,
    options: [
      { value: 'visual', label: 'Visual', desc: 'Gosto de ver para crer (Design, Vídeo).' },
      { value: 'analitico', label: 'Analítico', desc: 'Dados, lógica e relatórios.' },
      { value: 'autonomo', label: 'Autônomo', desc: 'Faço tudo sozinho com automação.' },
      { value: 'colaborativo', label: 'Colaborativo', desc: 'Trabalho melhor em equipe.' },
      { value: 'criativo', label: 'Criativo', desc: 'Foco em criar coisas novas e originais.' },
    ]
  },
  {
    id: 'risco',
    question: 'Qual sua disposição para investir?',
    icon: <ShieldAlert className="h-6 w-6" />,
    options: [
      { value: 'baixo', label: 'Baixo Risco', desc: 'Prefiro ferramentas gratuitas.' },
      { value: 'medio', label: 'Médio Risco', desc: 'Posso investir até R$100/mês.' },
      { value: 'alto', label: 'Investidor', desc: 'Não tenho limite se o retorno for bom.' },
    ]
  },
  {
    id: 'tempo',
    question: 'Quanto tempo você tem disponível?',
    icon: <Clock className="h-6 w-6" />,
    options: [
      { value: '1h_dia', label: 'Pouco tempo (~1h/dia)', desc: 'Preciso de algo rápido e direto ao ponto.' },
      { value: '3h_dia', label: 'Moderado (~3h/dia)', desc: 'Tenho algumas horas para dedicar.' },
      { value: '5h_dia', label: 'Bastante tempo (+5h/dia)', desc: 'Posso me dedicar integralmente.' },
    ]
  },
  {
    id: 'email',
    question: 'Para onde devemos enviar o resultado?',
    icon: <Mail className="h-6 w-6" />,
    options: [] // Input step
  }
];

export function Quiz({ onComplete }: QuizProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<UserProfile>>({});
  const [emailError, setEmailError] = useState('');

  const handleSelect = (value: string) => {
    setAnswers(prev => ({ ...prev, [STEPS[currentStep].id]: value }));
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const email = e.target.value;
    setAnswers(prev => ({ ...prev, email }));
    
    // Clear error as user types if it becomes valid
    if (emailError && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('');
    }
  };

  const handleEmailBlur = () => {
    const email = answers.email;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('Por favor, insira um e-mail válido.');
    }
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      // Finished
      onComplete(answers as UserProfile);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const step = STEPS[currentStep];
  const currentAnswer = answers[step.id as keyof UserProfile];
  
  // Validation logic
  const isEmailStep = step.id === 'email';
  const isValidEmail = isEmailStep && currentAnswer && !emailError && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(currentAnswer as string);
  const canProceed = isEmailStep ? isValidEmail : !!currentAnswer;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-12">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm font-medium text-gray-500 mb-2">
          <span>Passo {currentStep + 1} de {STEPS.length}</span>
          <span>{Math.round(((currentStep + 1) / STEPS.length) * 100)}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
          <motion.div 
            className="h-full bg-indigo-600"
            initial={{ width: 0 }}
            animate={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
              {step.icon}
            </div>
            <h2 className="text-2xl font-bold text-gray-900">{step.question}</h2>
          </div>

          {isEmailStep ? (
            <div className="mt-4">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Seu melhor e-mail
              </label>
              <input
                type="email"
                id="email"
                className={`
                  block w-full rounded-xl border-2 px-4 py-3 text-gray-900 shadow-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none transition-colors
                  ${emailError ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : 'border-gray-200 focus:border-indigo-600 focus:ring-indigo-100'}
                `}
                placeholder="exemplo@email.com"
                value={answers.email || ''}
                onChange={handleEmailChange}
                onBlur={handleEmailBlur}
                autoFocus
              />
              {emailError && (
                <p className="mt-2 text-sm text-red-600 flex items-center">
                  <ShieldAlert className="h-4 w-4 mr-1" /> {emailError}
                </p>
              )}
              <p className="mt-4 text-sm text-gray-500">
                Usaremos seu e-mail apenas para enviar o resultado detalhado e dicas personalizadas. Sem spam.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {step.options.map((opt) => (
                <OptionCard
                  key={opt.value}
                  title={opt.label}
                  description={opt.desc}
                  selected={currentAnswer === opt.value}
                  onClick={() => handleSelect(opt.value)}
                />
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="mt-8 flex justify-between">
        <Button 
          variant="outline" 
          onClick={handleBack}
          disabled={currentStep === 0}
          className={currentStep === 0 ? 'invisible' : ''}
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
        </Button>
        <Button 
          onClick={handleNext}
          disabled={!canProceed}
        >
          {currentStep === STEPS.length - 1 ? 'Ver Resultado' : 'Próximo'}
          {currentStep !== STEPS.length - 1 && <ArrowRight className="ml-2 h-4 w-4" />}
          {currentStep === STEPS.length - 1 && <Sparkles className="ml-2 h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}
