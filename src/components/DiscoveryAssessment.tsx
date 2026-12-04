import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Info, Sparkles } from 'lucide-react';
import { ASSESSMENT_QUESTIONS } from '../data/assessmentQuestions';
import { CAREERS_CATALOG } from '../data/careersCatalog';
import { EDUCATION_STAGE_LABELS } from '../data/indianEducation';
import { postAiEndpoint } from '../lib/aiClient';
import { evaluateAssessmentAndRecommend } from '../lib/careerEngine';
import { AssessmentResult, CareerDirection, StudentProfile } from '../types/career';
import { SafeExternalLink } from './SafeExternalLink';

interface DiscoveryAssessmentProps {
  profile: StudentProfile;
  existingAssessment: AssessmentResult | null;
  onSelectCareer: (careerId: string, assessment: AssessmentResult) => void;
  onBackToOnboarding: () => void;
}

interface AiRecommendResponse {
  explanationSummary: string;
  careerInsights: {
    careerId: string;
    whySuggested: string;
    eligibilityNote: string;
    nextImmediateAction: string;
  }[];
}

export function DiscoveryAssessment({
  profile,
  existingAssessment,
  onSelectCareer,
  onBackToOnboarding,
}: DiscoveryAssessmentProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>(existingAssessment?.answers ?? {});
  const [result, setResult] = useState<AssessmentResult | null>(existingAssessment);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showAllCareers, setShowAllCareers] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState('');
  const [validationError, setValidationError] = useState('');

  const currentQuestion = ASSESSMENT_QUESTIONS[questionIndex];
  const totalQuestions = ASSESSMENT_QUESTIONS.length;

  const handleChooseOption = (optionId: string) => {
    setValidationError('');
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionId }));
  };

  const handleNextQuestion = async () => {
    if (!answers[currentQuestion.id]) {
      setValidationError('Please select one option before continuing.');
      return;
    }

    if (questionIndex < totalQuestions - 1) {
      setQuestionIndex(questionIndex + 1);
      return;
    }

    // Complete assessment deterministically first so results never fail
    const baseResult = evaluateAssessmentAndRecommend(profile, answers);
    setResult(baseResult);
    setCompareIds(baseResult.recommendedCareerIds.slice(0, 3));

    // Optionally enrich explanations via server-side Gemini AI
    setAiLoading(true);
    setAiMessage('');
    const candidates = baseResult.recommendedCareerIds
      .map((id) => CAREERS_CATALOG.find((c) => c.id === id))
      .filter((c): c is CareerDirection => Boolean(c))
      .map((c) => ({
        id: c.id,
        title: c.title,
        eligibleClass10Pathways: c.eligibleClass10Pathways,
        relevantDegrees: c.relevantDegrees,
      }));

    const aiRes = await postAiEndpoint<unknown, AiRecommendResponse>('/api/ai/recommend-careers', {
      profile: {
        educationStage: EDUCATION_STAGE_LABELS[profile.educationStage],
        state: profile.state,
        district: profile.district,
        streamOrCourse: profile.streamOrCourse,
        favoriteSubjects: profile.favoriteSubjects,
        careerInterests: profile.careerInterests,
        existingSkills: profile.existingSkills,
        budgetBand: profile.budgetBand,
        learningMode: profile.learningMode,
      },
      interestsIdentified: baseResult.interestsIdentified,
      candidateCareers: candidates,
    });

    if (aiRes.ok && aiRes.data) {
      const mergedReasons = { ...baseResult.recommendationReasons };
      for (const insight of aiRes.data.careerInsights) {
        if (mergedReasons[insight.careerId]) {
          mergedReasons[insight.careerId] = {
            ...mergedReasons[insight.careerId],
            whySuggested: insight.whySuggested,
            eligibilityNote: insight.eligibilityNote,
            nextImmediateAction: insight.nextImmediateAction,
          };
        }
      }
      setResult({
        ...baseResult,
        explanationSummary: aiRes.data.explanationSummary,
        recommendationReasons: mergedReasons,
      });
    } else if (aiRes.message) {
      setAiMessage(aiRes.message);
    }
    setAiLoading(false);
  };

  const toggleCompare = (careerId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(careerId)) return prev.filter((id) => id !== careerId);
      if (prev.length >= 3) return [...prev.slice(1), careerId];
      return [...prev, careerId];
    });
  };

  if (result) {
    const recommendedCareers = result.recommendedCareerIds
      .map((id) => CAREERS_CATALOG.find((c) => c.id === id))
      .filter((c): c is CareerDirection => Boolean(c));

    const comparedCareers = compareIds
      .map((id) => CAREERS_CATALOG.find((c) => c.id === id))
      .filter((c): c is CareerDirection => Boolean(c));

    return (
      <div className="min-h-screen bg-[#F8FAFC] py-8 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#0F766E]">
                Career Discovery Results · {profile.state} ({EDUCATION_STAGE_LABELS[profile.educationStage]})
              </p>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#0F172A] text-balance">
                Your 3 Recommended Career Directions
              </h1>
            </div>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setQuestionIndex(0);
              }}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Retake Assessment
            </button>
          </div>

          {aiLoading && (
            <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/70 text-sm text-blue-900 flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-[#1E3A8A] shrink-0" aria-hidden="true" />
              <span>Personalizing pathway explanations with Gemini AI for {profile.state}...</span>
            </div>
          )}

          {aiMessage && (
            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 text-sm text-amber-900">
              {aiMessage}
            </div>
          )}

          {/* Honest Assessment Breakdown */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h2 className="font-display text-sm font-semibold text-[#0F172A]">
                  1. Interests Identified
                </h2>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {result.interestsIdentified.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#0F766E] mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="font-display text-sm font-semibold text-[#0F172A]">
                  2. Demonstrated Assessment Strengths
                </h2>
                <ul className="mt-2 space-y-2 text-sm text-slate-700">
                  {result.demonstratedStrengths.map((s) => (
                    <li key={s.area}>
                      <span className="font-medium text-slate-900">{s.area}</span>
                      <span className="text-slate-400 mx-1.5">·</span>
                      <span className="text-xs font-medium text-[#1E3A8A]">{s.level}</span>
                      <p className="text-xs text-slate-600 mt-0.5">{s.observation}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="font-display text-sm font-semibold text-[#0F172A]">
                  3. Areas to Strengthen Next
                </h2>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {result.areasToImprove.map((area) => (
                    <li key={area} className="text-xs sm:text-sm text-slate-600">
                      • {area}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-start gap-2.5 text-xs text-slate-600">
              <Info className="h-4 w-4 text-slate-500 mt-0.5 shrink-0" aria-hidden="true" />
              <p>
                <span className="font-medium text-slate-800">{result.explanationSummary}</span>{' '}
                {result.disclaimerNote}
              </p>
            </div>
          </section>

          {/* Shortlist of 3 Recommended Careers */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold text-[#0F172A]">
              Choose a direction to build your personalized roadmap
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {recommendedCareers.map((career) => {
                const reason = result.recommendationReasons[career.id];
                const isCompared = compareIds.includes(career.id);
                return (
                  <article
                    key={career.id}
                    className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-xs text-slate-500">
                        {career.category} · {career.source.verificationStatus}
                      </p>
                      <h3 className="mt-1.5 font-display text-lg font-bold text-[#0F172A]">
                        {career.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                        {reason?.whySuggested || career.shortSummary}
                      </p>

                      <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5 text-xs text-slate-700">
                        <div>
                          <span className="font-semibold text-slate-900">Eligibility &amp; Pathways: </span>
                          <span>{reason?.eligibilityNote}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-900">Relevant Degrees: </span>
                          <span>{career.relevantDegrees.slice(0, 3).join(', ')}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-900">Next Step: </span>
                          <span>{reason?.nextImmediateAction}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectCareer(career.id, result)}
                        className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] transition-colors cursor-pointer min-h-[44px]"
                      >
                        Choose This Direction
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCompare(career.id)}
                        className={`w-full px-4 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                          isCompared
                            ? 'border-[#0F766E] bg-teal-50 text-[#0F766E]'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {isCompared ? 'Included in Comparison' : 'Add to Compare'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Side-by-Side Comparison */}
          {comparedCareers.length >= 2 && (
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="font-display text-lg font-bold text-[#0F172A]">
                Side-by-Side Career Comparison ({comparedCareers.length} selected)
              </h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2.5 pr-4 font-semibold">Criteria</th>
                      {comparedCareers.map((c) => (
                        <th key={c.id} className="py-2.5 px-3 font-semibold text-[#0F172A]">
                          {c.title}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                    <tr>
                      <td className="py-3 pr-4 font-medium text-slate-700">After Class 10</td>
                      {comparedCareers.map((c) => (
                        <td key={c.id} className="py-3 px-3 text-slate-600">
                          {c.eligibleClass10Pathways.join(', ')}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-slate-700">Degrees</td>
                      {comparedCareers.map((c) => (
                        <td key={c.id} className="py-3 px-3 text-slate-600">
                          {c.relevantDegrees.slice(0, 3).join(', ')}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-slate-700">Entrance Exams</td>
                      {comparedCareers.map((c) => (
                        <td key={c.id} className="py-3 px-3 text-slate-600">
                          {c.entranceExams.slice(0, 3).join(', ')}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-slate-700">Core Skills</td>
                      {comparedCareers.map((c) => (
                        <td key={c.id} className="py-3 px-3 text-slate-600">
                          {c.coreSkills.slice(0, 3).join(', ')}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-slate-700">Alternative Route</td>
                      {comparedCareers.map((c) => (
                        <td key={c.id} className="py-3 px-3 text-slate-600">
                          {c.alternativeRoutes[0]}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-slate-700">Source</td>
                      {comparedCareers.map((c) => (
                        <td key={c.id} className="py-3 px-3">
                          <SafeExternalLink
                            href={c.source.sourceUrl}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] hover:underline"
                          >
                            {c.source.sourceName}
                          </SafeExternalLink>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Freedom to explore outside suggestions */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-semibold text-[#0F172A]">
                  Want to explore careers outside these 3 suggestions?
                </h2>
                <p className="text-sm text-slate-600">
                  You are never limited by an assessment result. Pick any of our 18 Indian career pathways.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAllCareers((v) => !v)}
                className="px-4 py-2 text-sm font-medium text-[#1E3A8A] border border-blue-200 bg-blue-50/50 rounded-lg hover:bg-blue-50 cursor-pointer"
              >
                {showAllCareers ? 'Hide Full List' : 'Browse All 18 Careers'}
              </button>
            </div>

            {showAllCareers && (
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {CAREERS_CATALOG.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-lg border border-slate-200 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs text-slate-500">{c.category}</p>
                      <h3 className="font-display font-semibold text-sm text-[#0F172A] mt-0.5">
                        {c.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">{c.shortSummary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectCareer(c.id, result)}
                      className="px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] border border-[#1E3A8A]/30 rounded-md hover:bg-blue-50 cursor-pointer self-start"
                    >
                      Choose This Direction
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToOnboarding}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F172A] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Edit Profile</span>
          </button>
          <span className="font-mono-tabular text-xs font-medium text-slate-600">
            Discovery Question {questionIndex + 1} of {totalQuestions}
          </span>
        </div>
      </header>

      <div
        className="w-full bg-slate-200 h-1.5"
        role="progressbar"
        aria-valuenow={questionIndex + 1}
        aria-valuemin={1}
        aria-valuemax={totalQuestions}
      >
        <div
          className="bg-[#0F766E] h-1.5 transition-all duration-300"
          style={{ width: `${((questionIndex + 1) / totalQuestions) * 100}%` }}
        />
      </div>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
          <p className="text-xs font-medium text-[#0F766E] capitalize mb-2">
            Career Discovery · {currentQuestion.dimension.replace('_', ' ')}
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A] leading-snug text-balance">
            {currentQuestion.prompt}
          </h1>
          {currentQuestion.helperText && (
            <p className="mt-2 text-sm text-slate-600">{currentQuestion.helperText}</p>
          )}

          {validationError && (
            <div role="alert" className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-300 text-sm text-amber-900">
              {validationError}
            </div>
          )}

          <div className="mt-6 space-y-2.5" role="radiogroup" aria-label={currentQuestion.prompt}>
            {currentQuestion.options.map((opt) => {
              const selected = answers[currentQuestion.id] === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleChooseOption(opt.id)}
                  className={`w-full text-left px-4 py-3.5 rounded-lg border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                    selected
                      ? 'border-[#1E3A8A] bg-blue-50/70 text-[#0F172A]'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <span className="text-sm leading-relaxed">{opt.label}</span>
                  {selected && <Check className="h-4 w-4 text-[#1E3A8A] shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => {
                setValidationError('');
                if (questionIndex > 0) setQuestionIndex(questionIndex - 1);
                else onBackToOnboarding();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer min-h-[44px]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={handleNextQuestion}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] cursor-pointer min-h-[44px]"
            >
              <span>{questionIndex === totalQuestions - 1 ? 'See My Career Shortlist' : 'Next'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
