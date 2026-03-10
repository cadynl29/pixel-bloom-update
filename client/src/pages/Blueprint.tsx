import { useEffect, useState, useMemo } from "react";
import { useRoute, Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, ArrowLeft, Download, Share2, ChevronDown, ChevronUp, AlertTriangle, TrendingUp, Target, Eye, Globe, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { getResult } from "@/lib/quizDataEnhanced";

const dimensionIcons: Record<string, any> = {
  brandClarity: Target,
  visualIdentity: Eye,
  onlinePresence: Globe,
  marketPositioning: TrendingUp,
  growthReadiness: Rocket,
};

const dimensionLabels: Record<string, string> = {
  brandClarity: "Brand Clarity",
  visualIdentity: "Visual Identity",
  onlinePresence: "Online Presence",
  marketPositioning: "Market Positioning",
  growthReadiness: "Growth Readiness",
};

export default function Blueprint() {
  const [match, params] = useRoute("/blueprint/:resultId");
  const resultId = params?.resultId || "";
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  // Parse the result ID to reconstruct answers
  const result = useMemo(() => {
    // Try to get result from sessionStorage (set during quiz)
    const storedAnswers = sessionStorage.getItem("quizAnswers");
    if (storedAnswers) {
      try {
        const answers = JSON.parse(storedAnswers);
        return getResult(answers);
      } catch {
        // Fall through to default
      }
    }
    // Default fallback result
    return getResult({
      q1: "varies",
      q2: "decent",
      q3: "outdated",
      q4: "occasional",
      q5: "general",
      q6: "unclear_difference",
      q7: "medium",
      q8: "medium",
    });
  }, [resultId]);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return "text-green-600 bg-green-100";
    if (score >= 45) return "text-yellow-600 bg-yellow-100";
    return "text-red-600 bg-red-100";
  };

  const getBarColor = (score: number) => {
    if (score >= 70) return "bg-green-500";
    if (score >= 45) return "bg-yellow-500";
    return "bg-red-500";
  };

  const diagnosisSections = result.diagnosis.split("\n\n").filter(Boolean);

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col font-sans">
      <Navigation variant="dark" />

      <main className="flex-grow pt-28 pb-20">
        <div className="max-w-4xl mx-auto px-6">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center px-4 py-2 bg-[#2D1B2A]/10 text-[#2D1B2A] rounded-full text-sm font-medium mb-6">
              <TrendingUp className="w-4 h-4 mr-2" />
              Brand Growth Blueprint
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-bold text-[#2D1B2A] mb-4">
              {result.title}
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              {result.description}
            </p>
          </motion.div>

          {/* Dimension Scores */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-gray-100 mb-8"
          >
            <h2 className="text-2xl font-display font-bold text-[#2D1B2A] mb-8">
              Your Brand Health Scores
            </h2>
            <div className="space-y-6">
              {Object.entries(result.dimensionScores).map(([key, score], index) => {
                const Icon = dimensionIcons[key] || Target;
                return (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className="flex items-center gap-4"
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getScoreColor(score)}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-grow">
                      <div className="flex justify-between mb-1">
                        <span className="font-medium text-gray-700">{dimensionLabels[key]}</span>
                        <span className={`font-bold ${score >= 70 ? "text-green-600" : score >= 45 ? "text-yellow-600" : "text-red-600"}`}>
                          {score}/100
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                        <motion.div
                          className={`h-full rounded-full ${getBarColor(score)}`}
                          initial={{ width: "0%" }}
                          animate={{ width: `${score}%` }}
                          transition={{ duration: 0.8, delay: 0.5 + index * 0.1 }}
                        />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Bottleneck Alert */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-red-50 border border-red-200 rounded-3xl p-8 mb-8"
          >
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-red-800 mb-2">Primary Bottleneck</h3>
                <p className="text-red-700">{result.bottleneck}</p>
              </div>
            </div>
          </motion.div>

          {/* Detailed Diagnosis */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-gray-100 mb-8"
          >
            <h2 className="text-2xl font-display font-bold text-[#2D1B2A] mb-6">
              Detailed Analysis
            </h2>
            <div className="space-y-4">
              {diagnosisSections.map((section, index) => {
                const isExpanded = expandedSections[`diag-${index}`] !== false;
                const titleMatch = section.match(/\*\*(.*?)\*\*/);
                const title = titleMatch ? titleMatch[1] : `Section ${index + 1}`;
                const content = section.replace(/\*\*(.*?)\*\*:?\s*/, "");

                return (
                  <div key={index} className="border border-gray-100 rounded-2xl overflow-hidden">
                    <button
                      onClick={() => toggleSection(`diag-${index}`)}
                      className="w-full flex items-center justify-between p-5 hover:bg-gray-50 transition-colors"
                    >
                      <span className="font-semibold text-[#2D1B2A] text-left">{title}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      )}
                    </button>
                    {isExpanded && (
                      <div className="px-5 pb-5 text-gray-600 leading-relaxed">
                        {content}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Recommended Package */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-[#2D1B2A] text-white rounded-3xl p-8 md:p-10 mb-8"
          >
            <h2 className="text-2xl font-display font-bold mb-2">
              Recommended Package
            </h2>
            <h3 className="text-3xl font-display font-bold text-white/90 mb-4">
              {result.recommendedPackage.name}
            </h3>
            {result.recommendedPackage.priceRange && (
              <p className="text-white/60 mb-6">{result.recommendedPackage.priceRange}</p>
            )}
            <ul className="space-y-3 mb-8">
              {result.recommendedPackage.features.map((feature, i) => (
                <li key={i} className="flex items-center text-white/80">
                  <div className="w-2 h-2 bg-white/40 rounded-full mr-3" />
                  {feature}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-4">
              <Link href="/contact?type=brand-pulse-check">
                <Button size="lg" className="bg-white text-[#2D1B2A] hover:bg-gray-100 h-14 px-8 text-lg">
                  {result.ctaText} <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/services">
                <Button variant="outline" size="lg" className="border-white/30 text-white hover:bg-white/10 h-14 px-8 text-lg">
                  View All Services
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Actions */}
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/quiz">
              <Button variant="outline" size="lg" className="h-12 px-6">
                <ArrowLeft className="mr-2 w-4 h-4" /> Retake Quiz
              </Button>
            </Link>
            <Link href="/">
              <Button variant="ghost" size="lg" className="h-12 px-6 text-gray-500">
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
