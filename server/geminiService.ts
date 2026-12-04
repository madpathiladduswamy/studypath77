import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { z } from 'zod';

const MODEL_NAME = 'gemini-4-hydrogen';

export type AiErrorCode =
  | 'AI_NOT_CONFIGURED'
  | 'AI_QUOTA_EXHAUSTED'
  | 'AI_KEY_INVALID'
  | 'AI_UNAVAILABLE'
  | 'AI_INVALID_RESPONSE';

export class AiServiceError extends Error {
  public readonly code: AiErrorCode;
  public readonly statusCode: number;

  constructor(code: AiErrorCode, statusCode: number, message: string) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
  }
}

export const FRIENDLY_AI_FALLBACK_MESSAGE =
  'AI guidance is temporarily unavailable. Your saved career journey and verified resources are still accessible. You can continue your progress and try AI assistance again later.';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new AiServiceError('AI_NOT_CONFIGURED', 503, FRIENDLY_AI_FALLBACK_MESSAGE);
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function classifyGeminiError(err: unknown): AiServiceError {
  if (err instanceof AiServiceError) return err;
  const rawMsg = err instanceof Error ? err.message : String(err);
  const lower = rawMsg.toLowerCase();

  if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return new AiServiceError('AI_QUOTA_EXHAUSTED', 429, FRIENDLY_AI_FALLBACK_MESSAGE);
  }
  if (
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('401') ||
    lower.includes('403') ||
    lower.includes('api key not valid')
  ) {
    return new AiServiceError('AI_KEY_INVALID', 502, FRIENDLY_AI_FALLBACK_MESSAGE);
  }
  return new AiServiceError('AI_UNAVAILABLE', 503, FRIENDLY_AI_FALLBACK_MESSAGE);
}

function isTransientError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    msg.includes('500') ||
    msg.includes('503') ||
    msg.includes('timeout') ||
    msg.includes('econnreset') ||
    msg.includes('fetch failed')
  );
}

async function callGeminiStructured<T>(params: {
  systemInstruction: string;
  prompt: string;
  responseSchema: Record<string, unknown>;
  validator: z.ZodType<T>;
}): Promise<T> {
  const ai = getGeminiClient();
  let lastError: unknown;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: params.prompt,
        config: {
          systemInstruction: params.systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: params.responseSchema as never,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          abortSignal: controller.signal,
        },
      });
      clearTimeout(timer);

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new AiServiceError('AI_INVALID_RESPONSE', 502, FRIENDLY_AI_FALLBACK_MESSAGE);
      }

      const parsedJson = JSON.parse(rawText);
      const validated = params.validator.safeParse(parsedJson);
      if (!validated.success) {
        throw new AiServiceError('AI_INVALID_RESPONSE', 502, FRIENDLY_AI_FALLBACK_MESSAGE);
      }
      return validated.data;
    } catch (err) {
      lastError = err;
      if (attempt === 0 && isTransientError(err)) {
        await new Promise((r) => setTimeout(r, 450));
        continue;
      }
      break;
    }
  }

  throw classifyGeminiError(lastError);
}

const RecommendCareersOutputSchema = z.object({
  explanationSummary: z.string().min(10).max(800),
  careerInsights: z
    .array(
      z.object({
        careerId: z.string(),
        whySuggested: z.string().min(10).max(500),
        eligibilityNote: z.string().min(10).max(400),
        nextImmediateAction: z.string().min(5).max(300),
      })
    )
    .min(1)
    .max(4),
});

export async function generatePersonalizedCareerExplanation(input: {
  profile: Record<string, unknown>;
  candidateCareers: { id: string; title: string; eligibleClass10Pathways: string[]; relevantDegrees: string[] }[];
  interestsIdentified: string[];
}) {
  return callGeminiStructured({
    systemInstruction:
      'You are RIGHT PATH AI, a factual, calm Indian student career advisor. Never invent exam dates, salaries, college fees, or percentage suitability scores (like 95% match). Always respect Indian education eligibility rules (MPC, BiPC, MEC, CEC, Polytechnic, Degree). Keep language clear, encouraging, and concise.',
    prompt: JSON.stringify({
      task: 'Explain why these shortlisted career directions fit the student, note realistic regional/subject eligibility, and suggest one clear immediate next step for each.',
      studentProfile: input.profile,
      interestsIdentified: input.interestsIdentified,
      shortlistedCareers: input.candidateCareers,
    }),
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        explanationSummary: { type: Type.STRING },
        careerInsights: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              careerId: { type: Type.STRING },
              whySuggested: { type: Type.STRING },
              eligibilityNote: { type: Type.STRING },
              nextImmediateAction: { type: Type.STRING },
            },
            required: ['careerId', 'whySuggested', 'eligibilityNote', 'nextImmediateAction'],
          },
        },
      },
      required: ['explanationSummary', 'careerInsights'],
    },
    validator: RecommendCareersOutputSchema,
  });
}

const RoadmapOutputSchema = z.object({
  milestones: z
    .array(
      z.object({
        title: z.string().min(4).max(140),
        description: z.string().min(10).max(500),
        whyItMatters: z.string().min(10).max(350),
        steps: z.array(z.string().min(4).max(220)).min(2).max(5),
        estimatedTimeframe: z.string().min(2).max(60),
        nextMilestoneHint: z.string().min(4).max(160),
      })
    )
    .min(3)
    .max(7),
});

export async function generatePersonalizedRoadmap(input: {
  profile: Record<string, unknown>;
  career: { id: string; title: string; coreSkills: string[]; relevantDegrees: string[]; entranceExams: string[] };
}) {
  return callGeminiStructured({
    systemInstruction:
      'You are RIGHT PATH AI Career Architect for Indian students. Generate an ordered, realistic milestone roadmap adapted strictly to the student education stage (do NOT give job/internship applications to Class 10 students; focus Class 10 on stream selection, state portals, and beginner habits; focus UG/final-year on skill gaps, projects, GitHub, resume, and official internships). Never fabricate dates or fees.',
    prompt: JSON.stringify({
      task: 'Create 4 to 6 ordered milestones tailored to this student and career direction.',
      studentProfile: input.profile,
      selectedCareer: input.career,
    }),
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        milestones: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              whyItMatters: { type: Type.STRING },
              steps: { type: Type.ARRAY, items: { type: Type.STRING } },
              estimatedTimeframe: { type: Type.STRING },
              nextMilestoneHint: { type: Type.STRING },
            },
            required: ['title', 'description', 'whyItMatters', 'steps', 'estimatedTimeframe', 'nextMilestoneHint'],
          },
        },
      },
      required: ['milestones'],
    },
    validator: RoadmapOutputSchema,
  });
}

const NextGuidanceOutputSchema = z.object({
  reply: z.string().min(10).max(900),
  recommendedAction: z.string().min(5).max(220),
  reason: z.string().min(5).max(350),
  weeklyFocusTasks: z.array(z.string().min(4).max(180)).min(1).max(3),
});

export async function generateNextGuidance(input: {
  question: string;
  profile: Record<string, unknown>;
  selectedCareerTitle: string;
  currentMilestoneTitle?: string;
  completedMilestonesCount: number;
  totalMilestonesCount: number;
}) {
  return callGeminiStructured({
    systemInstruction:
      'You are the personal AI Career Guide inside RIGHT PATH AI 2.0. Always answer with 1 clear next practical step, why it matters, and 1–3 manageable weekly tasks. Be honest about what must be verified on official government/university websites (NTA, TGCHE, DOST, AICTE, NCS, NSP). Never fabricate salaries, vacancies, or exam dates.',
    prompt: JSON.stringify({
      studentQuestion: input.question,
      educationStage: input.profile.educationStage,
      state: input.profile.state,
      selectedCareer: input.selectedCareerTitle,
      currentMilestone: input.currentMilestoneTitle ?? 'Getting started',
      progress: `${input.completedMilestonesCount} of ${input.totalMilestonesCount} milestones completed`,
      existingSkills: input.profile.existingSkills ?? [],
    }),
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        reply: { type: Type.STRING },
        recommendedAction: { type: Type.STRING },
        reason: { type: Type.STRING },
        weeklyFocusTasks: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['reply', 'recommendedAction', 'reason', 'weeklyFocusTasks'],
    },
    validator: NextGuidanceOutputSchema,
  });
}

const ProjectPlanOutputSchema = z.object({
  tasks: z.array(z.string().min(5).max(220)).min(4).max(7),
  readmeTips: z.string().min(10).max(400),
});

export async function generateProjectPlan(input: {
  projectTitle: string;
  problemSolved: string;
  educationStage: string;
  existingSkills: string[];
}) {
  return callGeminiStructured({
    systemInstruction:
      'You break down practical student projects into clear, beginner-friendly step-by-step tasks and honest GitHub README tips. Keep tasks concrete and testable.',
    prompt: JSON.stringify(input),
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        tasks: { type: Type.ARRAY, items: { type: Type.STRING } },
        readmeTips: { type: Type.STRING },
      },
      required: ['tasks', 'readmeTips'],
    },
    validator: ProjectPlanOutputSchema,
  });
}

const ResumeAssistOutputSchema = z.object({
  improvedObjective: z.string().min(15).max(450),
  skillGapSummary: z.string().min(10).max(500),
  actionableImprovements: z.array(z.string().min(5).max(220)).min(2).max(4),
});

export async function generateTruthfulResumeAssist(input: {
  targetCareerTitle: string;
  educationStage: string;
  confirmedSkills: string[];
  projects: { title: string; summary: string }[];
  objective: string;
  requiredCareerSkills: string[];
}) {
  return callGeminiStructured({
    systemInstruction:
      'You assist Indian students with truthful resume wording and skill-gap analysis. STRICT RULE: NEVER invent achievements, degrees, internships, certifications, metrics, or skills that the student did not provide. Only refine phrasing from supplied facts and point out genuine missing skills.',
    prompt: JSON.stringify(input),
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        improvedObjective: { type: Type.STRING },
        skillGapSummary: { type: Type.STRING },
        actionableImprovements: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['improvedObjective', 'skillGapSummary', 'actionableImprovements'],
    },
    validator: ResumeAssistOutputSchema,
  });
}

const MockInterviewOutputSchema = z.object({
  question: z.string().min(10).max(400),
  whatInterviewerLooksFor: z.string().min(10).max(350),
  feedbackOnLastAnswer: z.string().max(500),
});

export async function generateMockInterviewPrompt(input: {
  targetCareerTitle: string;
  educationStage: string;
  previousQuestion?: string;
  studentAnswer?: string;
}) {
  return callGeminiStructured({
    systemInstruction:
      'You conduct constructive, realistic mock interview / admission viva practice for Indian students. Adapt difficulty to education stage (college/stream clarity for school students; technical/project depth for UG/Graduates). If studentAnswer is provided, give honest, supportive feedback and then ask one next question.',
    prompt: JSON.stringify(input),
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        question: { type: Type.STRING },
        whatInterviewerLooksFor: { type: Type.STRING },
        feedbackOnLastAnswer: { type: Type.STRING },
      },
      required: ['question', 'whatInterviewerLooksFor', 'feedbackOnLastAnswer'],
    },
    validator: MockInterviewOutputSchema,
  });
}
