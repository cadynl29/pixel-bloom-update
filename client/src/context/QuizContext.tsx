import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface AnswerOption {
  id: string;
  text: string;
  image?: string;
  nextQuestionId?: string;
  value?: string;
}

export interface Question {
  id: string;
  text: string;
  subtitle?: string;
  options: AnswerOption[];
}

export interface QuizResult {
  id: string;
  title: string;
  description: string;
  diagnosis: string;
  bottleneck: string;
  recommendedPackage: {
    name: string;
    features: string[];
    priceRange?: string;
  };
  ctaText: string;
  ctaLink: string;
  dimensionScores: {
    brandClarity: number;
    visualIdentity: number;
    onlinePresence: number;
    marketPositioning: number;
    growthReadiness: number;
  };
}

interface QuizState {
  currentQuestionId: string | null;
  answers: Record<string, string>;
  isCompleted: boolean;
  history: string[];
}

interface QuizContextType {
  state: QuizState;
  startQuiz: () => void;
  answerQuestion: (questionId: string, answer: AnswerOption) => void;
  goBack: () => void;
  resetQuiz: () => void;
}

const QuizContext = createContext<QuizContextType | undefined>(undefined);

export const useQuiz = () => {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  return context;
};

export const QuizProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<QuizState>({
    currentQuestionId: null,
    answers: {},
    isCompleted: false,
    history: [],
  });

  const startQuiz = () => {
    setState({
      currentQuestionId: 'q1',
      answers: {},
      isCompleted: false,
      history: [],
    });
  };

  const answerQuestion = (questionId: string, answer: AnswerOption) => {
    setState((prev) => {
      const nextQuestionId = answer.nextQuestionId || null;
      const isCompleted = !nextQuestionId;
      return {
        ...prev,
        answers: { ...prev.answers, [questionId]: answer.value || answer.id },
        currentQuestionId: nextQuestionId,
        isCompleted,
        history: [...prev.history, questionId],
      };
    });
  };

  const goBack = () => {
    setState((prev) => {
      if (prev.history.length === 0) return prev;
      const updatedHistory = prev.history.slice(0, -1);
      const targetQuestionId = prev.history[prev.history.length - 1];
      return {
        ...prev,
        currentQuestionId: targetQuestionId,
        history: updatedHistory,
        isCompleted: false,
      };
    });
  };

  const resetQuiz = () => {
    setState({
      currentQuestionId: null,
      answers: {},
      isCompleted: false,
      history: [],
    });
  };

  return (
    <QuizContext.Provider value={{ state, startQuiz, answerQuestion, goBack, resetQuiz }}>
      {children}
    </QuizContext.Provider>
  );
};
