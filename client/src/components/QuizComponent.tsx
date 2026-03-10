import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuiz } from "@/context/QuizContext";
import { quizQuestions, getResult } from "@/lib/quizDataEnhanced";
import { useLocation } from "wouter";

export default function QuizComponent() {
  const { state, answerQuestion, goBack, resetQuiz } = useQuiz();
  const [, navigate] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);

  const currentQuestion = state.currentQuestionId ? quizQuestions[state.currentQuestionId] : null;
  const totalQuestions = Object.keys(quizQuestions).length;
  const currentIndex = state.history.length;
  const progress = (currentIndex / totalQuestions) * 100;

  useEffect(() => {
    if (state.isCompleted && !isProcessing) {
      setIsProcessing(true);
      const result = getResult(state.answers);
      setTimeout(() => {
        navigate(`/blueprint/${result.id}`);
      }, 2000);
    }
  }, [state.isCompleted]);

  if (isProcessing) {
    return (
      <div className="max-w-2xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-8"
        >
          <div className="w-24 h-24 bg-[#2D1B2A] rounded-full flex items-center justify-center mx-auto">
            <Loader2 className="w-10 h-10 text-white animate-spin" />
          </div>
          <h2 className="text-3xl font-display font-bold text-[#2D1B2A]">
            Analyzing Your Brand...
          </h2>
          <p className="text-gray-600 text-lg">
            We're generating your personalized Brand Growth Blueprint based on your responses.
          </p>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <motion.div
              className="h-full bg-[#2D1B2A] rounded-full"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 2, ease: "easeInOut" }}
            />
          </div>
        </motion.div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="max-w-2xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="w-20 h-20 bg-[#2D1B2A]/10 rounded-full flex items-center justify-center mx-auto">
            <Sparkles className="w-10 h-10 text-[#2D1B2A]" />
          </div>
          <h2 className="text-4xl font-display font-bold text-[#2D1B2A]">
            Brand Growth Quiz
          </h2>
          <p className="text-gray-600 text-lg max-w-md mx-auto">
            Answer 8 quick questions to get your personalized Brand Growth Blueprint with actionable recommendations.
          </p>
          <p className="text-sm text-gray-400">Takes about 2 minutes</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 w-full">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-gray-500 mb-2">
          <span>Question {currentIndex + 1} of {totalQuestions}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
          <motion.div
            className="h-full bg-[#2D1B2A] rounded-full"
            initial={{ width: "0%" }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <h2 className="text-2xl md:text-3xl font-display font-bold text-[#2D1B2A] mb-2">
            {currentQuestion.text}
          </h2>
          {currentQuestion.subtitle && (
            <p className="text-gray-500 mb-8">{currentQuestion.subtitle}</p>
          )}

          <div className="space-y-4 mt-8">
            {currentQuestion.options.map((option, index) => (
              <motion.button
                key={option.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => answerQuestion(currentQuestion.id, option)}
                className="w-full text-left p-5 rounded-2xl border-2 border-gray-200 hover:border-[#2D1B2A] hover:bg-[#2D1B2A]/5 transition-all duration-200 group"
              >
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-full border-2 border-gray-300 group-hover:border-[#2D1B2A] group-hover:bg-[#2D1B2A] group-hover:text-white flex items-center justify-center text-sm font-medium mr-4 transition-all">
                    {String.fromCharCode(65 + index)}
                  </div>
                  <span className="text-gray-700 group-hover:text-[#2D1B2A] font-medium">
                    {option.text}
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="mt-8 flex justify-between items-center">
        <Button
          variant="ghost"
          onClick={goBack}
          disabled={state.history.length === 0}
          className="text-gray-500 hover:text-[#2D1B2A]"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
        <Button
          variant="ghost"
          onClick={resetQuiz}
          className="text-gray-400 hover:text-gray-600 text-sm"
        >
          Start Over
        </Button>
      </div>
    </div>
  );
}
