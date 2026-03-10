import { Question, QuizResult } from "../context/QuizContext";

interface DimensionScores {
  brandClarity: number;
  visualIdentity: number;
  onlinePresence: number;
  marketPositioning: number;
  growthReadiness: number;
}

type ResultTier = "strong_signals" | "mixed_signals" | "weak_signals";

export const quizQuestions: Record<string, Question> = {
  q1: {
    id: "q1",
    text: "Can you explain what your business does in one sentence?",
    options: [
      { id: "o1_1", text: "Yes, clearly and concisely", value: "clear", nextQuestionId: "q2" },
      { id: "o1_2", text: "It depends on who I'm talking to", value: "varies", nextQuestionId: "q2" },
      { id: "o1_3", text: "It's complex - I need several minutes", value: "complex", nextQuestionId: "q2" },
      { id: "o1_4", text: "I struggle to explain it simply", value: "unclear", nextQuestionId: "q2" },
    ],
  },
  q2: {
    id: "q2",
    text: "How would you describe your current visual branding?",
    options: [
      { id: "o2_1", text: "Professional logo, consistent colors, brand guidelines", value: "professional", nextQuestionId: "q3" },
      { id: "o2_2", text: "I have a logo and some brand colors, but it's not consistent", value: "decent", nextQuestionId: "q3" },
      { id: "o2_3", text: "Basic logo, no real brand system", value: "basic", nextQuestionId: "q3" },
      { id: "o2_4", text: "No logo or visual identity yet", value: "none", nextQuestionId: "q3" },
    ],
  },
  q3: {
    id: "q3",
    text: "What's the state of your website?",
    options: [
      { id: "o3_1", text: "Professional, modern, and converts visitors", value: "professional", nextQuestionId: "q4" },
      { id: "o3_2", text: "Exists but looks outdated or doesn't convert well", value: "outdated", nextQuestionId: "q4" },
      { id: "o3_3", text: "Basic landing page or template site", value: "minimal", nextQuestionId: "q4" },
      { id: "o3_4", text: "No website yet", value: "none", nextQuestionId: "q4" },
    ],
  },
  q4: {
    id: "q4",
    text: "How active is your social media presence?",
    options: [
      { id: "o4_1", text: "Active with consistent posting and engagement", value: "active", nextQuestionId: "q5" },
      { id: "o4_2", text: "I post occasionally but not consistently", value: "occasional", nextQuestionId: "q5" },
      { id: "o4_3", text: "Accounts exist but rarely updated", value: "inactive", nextQuestionId: "q5" },
      { id: "o4_4", text: "No social media presence", value: "none", nextQuestionId: "q5" },
    ],
  },
  q5: {
    id: "q5",
    text: "How well do you know your ideal customer?",
    options: [
      { id: "o5_1", text: "I have detailed customer personas and data", value: "clear", nextQuestionId: "q6" },
      { id: "o5_2", text: "I have a general idea but nothing documented", value: "general", nextQuestionId: "q6" },
      { id: "o5_3", text: "I sell to whoever buys - no specific target", value: "unclear", nextQuestionId: "q6" },
      { id: "o5_4", text: "I'm still figuring out my market", value: "exploring", nextQuestionId: "q6" },
    ],
  },
  q6: {
    id: "q6",
    text: "What makes you different from competitors?",
    options: [
      { id: "o6_1", text: "I have a clear, unique value proposition", value: "differentiated", nextQuestionId: "q7" },
      { id: "o6_2", text: "I'm different, but I struggle to communicate it", value: "unclear_difference", nextQuestionId: "q7" },
      { id: "o6_3", text: "I'm similar to competitors, maybe slightly better quality/price", value: "similar", nextQuestionId: "q7" },
      { id: "o6_4", text: "I don't know what makes me different", value: "no_difference", nextQuestionId: "q7" },
    ],
  },
  q7: {
    id: "q7",
    text: "What's your current monthly revenue range?",
    options: [
      { id: "o7_1", text: "Over GH₵ 50,000/month", value: "high", nextQuestionId: "q8" },
      { id: "o7_2", text: "GH₵ 10,000 - 50,000/month", value: "medium", nextQuestionId: "q8" },
      { id: "o7_3", text: "Under GH₵ 10,000/month", value: "low", nextQuestionId: "q8" },
      { id: "o7_4", text: "Pre-revenue or just starting", value: "startup", nextQuestionId: "q8" },
    ],
  },
  q8: {
    id: "q8",
    text: "How much can you invest in brand/marketing per month?",
    options: [
      { id: "o8_1", text: "Over GH₵ 5,000/month", value: "high", nextQuestionId: undefined },
      { id: "o8_2", text: "GH₵ 2,000 - 5,000/month", value: "medium", nextQuestionId: undefined },
      { id: "o8_3", text: "GH₵ 500 - 2,000/month", value: "low", nextQuestionId: undefined },
      { id: "o8_4", text: "Under GH₵ 500/month", value: "minimal", nextQuestionId: undefined },
    ],
  },
};

function calculateDimensionScores(answers: Record<string, string>): DimensionScores {
  const scores: DimensionScores = {
    brandClarity: 50,
    visualIdentity: 50,
    onlinePresence: 50,
    marketPositioning: 50,
    growthReadiness: 50,
  };

  const q1 = answers["q1"];
  if (q1 === "clear") scores.brandClarity = 85;
  else if (q1 === "varies") scores.brandClarity = 65;
  else if (q1 === "complex") scores.brandClarity = 45;
  else if (q1 === "unclear") scores.brandClarity = 25;

  const q2 = answers["q2"];
  if (q2 === "professional") scores.visualIdentity = 90;
  else if (q2 === "decent") scores.visualIdentity = 65;
  else if (q2 === "basic") scores.visualIdentity = 40;
  else if (q2 === "none") scores.visualIdentity = 15;

  const q3 = answers["q3"];
  const q4 = answers["q4"];
  let websiteScore = 50;
  if (q3 === "professional") websiteScore = 90;
  else if (q3 === "outdated") websiteScore = 55;
  else if (q3 === "minimal") websiteScore = 35;
  else if (q3 === "none") websiteScore = 10;
  let socialScore = 50;
  if (q4 === "active") socialScore = 90;
  else if (q4 === "occasional") socialScore = 60;
  else if (q4 === "inactive") socialScore = 30;
  else if (q4 === "none") socialScore = 10;
  scores.onlinePresence = Math.round((websiteScore + socialScore) / 2);

  const q5 = answers["q5"];
  const q6 = answers["q6"];
  let audienceScore = 50;
  if (q5 === "clear") audienceScore = 90;
  else if (q5 === "general") audienceScore = 60;
  else if (q5 === "unclear") audienceScore = 35;
  else if (q5 === "exploring") audienceScore = 25;
  let differentiationScore = 50;
  if (q6 === "differentiated") differentiationScore = 90;
  else if (q6 === "unclear_difference") differentiationScore = 55;
  else if (q6 === "similar") differentiationScore = 35;
  else if (q6 === "no_difference") differentiationScore = 20;
  scores.marketPositioning = Math.round((audienceScore + differentiationScore) / 2);

  const q7 = answers["q7"];
  const q8 = answers["q8"];
  let revenueScore = 50;
  if (q7 === "high") revenueScore = 90;
  else if (q7 === "medium") revenueScore = 65;
  else if (q7 === "low") revenueScore = 40;
  else if (q7 === "startup") revenueScore = 20;
  let investmentScore = 50;
  if (q8 === "high") investmentScore = 90;
  else if (q8 === "medium") investmentScore = 65;
  else if (q8 === "low") investmentScore = 40;
  else if (q8 === "minimal") investmentScore = 20;
  scores.growthReadiness = Math.round((revenueScore + investmentScore) / 2);

  return scores;
}

function classifyTier(scores: DimensionScores): ResultTier {
  const average = Object.values(scores).reduce((sum, score) => sum + score, 0) / 5;
  if (average >= 70) return "strong_signals";
  if (average >= 45) return "mixed_signals";
  return "weak_signals";
}

function generateDiagnosticText(scores: DimensionScores, answers: Record<string, string>): string {
  const diagnostics: string[] = [];

  if (scores.brandClarity >= 70) {
    diagnostics.push("**Brand Clarity (Strong):** You can articulate what you do clearly. This is a significant advantage—most businesses struggle here.");
  } else if (scores.brandClarity >= 45) {
    diagnostics.push("**Brand Clarity (Moderate):** Your message changes depending on context. This inconsistency confuses potential customers and weakens marketing effectiveness.");
  } else {
    diagnostics.push("**Brand Clarity (Weak):** You struggle to explain your business simply. This is your most critical issue—if you can't explain it, customers can't understand it.");
  }

  if (scores.visualIdentity >= 70) {
    diagnostics.push("**Visual Identity (Strong):** You have professional branding assets. This builds trust and recognition across all touchpoints.");
  } else if (scores.visualIdentity >= 45) {
    diagnostics.push("**Visual Identity (Moderate):** You have some brand elements but lack consistency. Inconsistent visuals erode trust and make you look less professional than you are.");
  } else {
    diagnostics.push("**Visual Identity (Weak):** Your visual branding is minimal or non-existent. First impressions are visual—this is costing you credibility and customers.");
  }

  if (scores.onlinePresence >= 70) {
    diagnostics.push("**Online Presence (Strong):** You have a professional website and active social media. Your digital footprint is solid.");
  } else if (scores.onlinePresence >= 45) {
    diagnostics.push("**Online Presence (Moderate):** Your online presence exists but is inconsistent or outdated. You're missing opportunities for visibility.");
  } else {
    diagnostics.push("**Online Presence (Weak):** Your digital presence is minimal or non-existent. In today's market, this severely limits discoverability and credibility.");
  }

  if (scores.marketPositioning >= 70) {
    diagnostics.push("**Market Positioning (Strong):** You know your ideal customer and have clear differentiation. Your positioning is well-defined.");
  } else if (scores.marketPositioning >= 45) {
    diagnostics.push("**Market Positioning (Moderate):** You have some clarity on your market but struggle to communicate what makes you different.");
  } else {
    diagnostics.push("**Market Positioning (Weak):** You lack clarity on your target audience and differentiation. This makes marketing efforts inefficient and expensive.");
  }

  if (scores.growthReadiness >= 70) {
    diagnostics.push("**Growth Readiness (Strong):** You have revenue and investment capacity to scale. You're ready for strategic growth initiatives.");
  } else if (scores.growthReadiness >= 45) {
    diagnostics.push("**Growth Readiness (Moderate):** You have some revenue but limited investment capacity. Growth will require careful prioritization.");
  } else {
    diagnostics.push("**Growth Readiness (Weak):** You're in early stages with limited resources. Focus on fundamentals before scaling efforts.");
  }

  return diagnostics.join("\n\n");
}

function generateBottleneck(scores: DimensionScores): string {
  const minScore = Math.min(...Object.values(scores));
  const bottleneckDimension = (Object.keys(scores) as Array<keyof DimensionScores>).find(
    key => scores[key] === minScore
  );

  const bottleneckMap: Record<keyof DimensionScores, string> = {
    brandClarity: "Your inability to clearly explain what you do is confusing potential customers and making marketing efforts ineffective. Fix this first.",
    visualIdentity: "Your basic or inconsistent visual branding is hurting perceived professionalism and trust. Customers judge quality by appearance.",
    onlinePresence: "Your weak digital presence means customers can't find you or validate your credibility. You're invisible in today's online-first market.",
    marketPositioning: "Without clear target audience definition and differentiation, you're competing on price alone and wasting marketing budget.",
    growthReadiness: "Limited revenue and investment capacity means you need to focus on quick wins and fundamentals before attempting to scale.",
  };

  return bottleneckDimension ? bottleneckMap[bottleneckDimension] : "Multiple foundational issues need attention.";
}

export const getResult = (answers: Record<string, string>): QuizResult & { dimensionScores: DimensionScores } => {
  const scores = calculateDimensionScores(answers);
  const tier = classifyTier(scores);
  const budget = answers["q8"];

  let title = "";
  let description = "";

  if (tier === "strong_signals") {
    title = "Strong Foundation Detected";
    description = "Your brand has solid fundamentals in place. Focus now shifts to optimization and scaling what's working.";
  } else if (tier === "mixed_signals") {
    title = "Mixed Foundation - Clear Priorities Needed";
    description = "You have some strengths but also critical gaps. Strategic improvements in weak areas will unlock significant growth.";
  } else {
    title = "Foundational Work Required";
    description = "Your brand needs fundamental strengthening before scaling. Focus on basics first—they'll give you the highest return.";
  }

  const diagnosis = generateDiagnosticText(scores, answers);
  const bottleneck = generateBottleneck(scores);

  let packageName = "";
  let features: string[] = [];
  let priceRange = "";

  if (budget === "high") {
    packageName = "Comprehensive Brand System";
    features = [
      "Full brand strategy & positioning",
      "Professional visual identity design",
      "Website development & optimization",
      "Social media management (3 months)",
    ];
    priceRange = "GH₵ 25,000 - 45,000 (3-month package)";
  } else if (budget === "medium") {
    packageName = "Brand Essentials Package";
    features = [
      "Brand messaging & positioning",
      "Logo & basic visual identity",
      "Landing page or website refresh",
      "Social media setup & strategy",
    ];
    priceRange = "GH₵ 8,000 - 15,000";
  } else if (budget === "low") {
    packageName = "Brand Starter Kit";
    features = [
      "Brand clarity workshop",
      "Logo design",
      "Social media templates",
      "Basic brand guidelines",
    ];
    priceRange = "GH₵ 3,000 - 6,000";
  } else {
    packageName = "DIY Brand Foundation";
    features = [
      "Brand clarity workbook",
      "Logo design (basic)",
      "Color palette & font selection",
      "Social media profile setup",
    ];
    priceRange = "GH₵ 1,500 - 3,000";
  }

  const resultId = `r_${tier}_${budget}`;

  return {
    id: resultId,
    title,
    description,
    diagnosis,
    bottleneck,
    recommendedPackage: {
      name: packageName,
      features,
      priceRange,
    },
    ctaText: "Get Your Brand Pulse Check",
    ctaLink: "/contact?type=brand-pulse-check",
    dimensionScores: scores,
  };
};
