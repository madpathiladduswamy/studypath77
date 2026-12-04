import { useEffect, useState } from 'react';
import { Plus, Send, Sparkles, X } from 'lucide-react';
import { CAREERS_CATALOG } from '../data/careersCatalog';
import { EDUCATION_STAGE_LABELS } from '../data/indianEducation';
import { postAiEndpoint } from '../lib/aiClient';
import { isPreDegreeTransition } from '../lib/careerEngine';
import { AiGuidanceMessage, AppJourneyState } from '../types/career';
import { SafeExternalLink } from './SafeExternalLink';

interface AiGuideDrawerProps {
  open: boolean;
  initialPrompt?: string;
  journey: AppJourneyState;
  onClose: () => void;
  onAppendMessage: (msg: AiGuidanceMessage) => void;
  onAddWeeklyTasks: (tasks: string[]) => void;
}

interface NextGuidanceRes {
  reply: string;
  recommendedAction: string;
  reason: string;
  weeklyFocusTasks: string[];
}

export function AiGuideDrawer({
  open,
  initialPrompt,
  journey,
  onClose,
  onAppendMessage,
  onAddWeeklyTasks,
}: AiGuideDrawerProps) {
  const [input, setInput] = useState(initialPrompt || '');
  const [loading, setLoading] = useState(false);
  const [pendingTasks, setPendingTasks] = useState<string[]>([]);

  useEffect(() => {
    if (initialPrompt) {
      setInput(initialPrompt);
    }
  }, [initialPrompt]);

  if (!open || !journey.profile) return null;

  const profile = journey.profile;
  const career =
    CAREERS_CATALOG.find((c) => c.id === journey.selectedCareerId) || CAREERS_CATALOG[0];
  const roadmap = journey.roadmap;
  const activeMilestone =
    roadmap?.milestones.find((m) => m.status === 'in_progress') || roadmap?.milestones[0];
  const completedCount =
    roadmap?.milestones.filter((m) => m.status === 'completed').length ?? 0;
  const totalCount = roadmap?.milestones.length ?? 1;

  const quickPrompts = isPreDegreeTransition(profile.educationStage)
    ? [
        `Compare MPC vs Polytechnic in ${profile.state} for ${career.title}`,
        'What foundation skill should I practice first this week?',
        'How do scholarships work after Class 10?',
      ]
    : [
        `What is my #1 skill gap right now for ${career.title}?`,
        'Suggest a manageable 1-week plan for my next project.',
        'Am I ready to apply for internships yet?',
      ];

  const handleSend = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || loading) return;

    onAppendMessage({
      id: `u-${Date.now()}`,
      role: 'student',
      content: clean,
      createdAt: new Date().toISOString(),
    });
    setInput('');
    setLoading(true);
    setPendingTasks([]);

    const res = await postAiEndpoint<unknown, NextGuidanceRes>('/api/ai/next-guidance', {
      question: clean,
      profile: {
        educationStage: EDUCATION_STAGE_LABELS[profile.educationStage],
        state: profile.state,
        district: profile.district,
        streamOrCourse: profile.streamOrCourse,
        favoriteSubjects: profile.favoriteSubjects,
        careerInterests: profile.careerInterests,
        existingSkills: profile.existingSkills,
      },
      selectedCareerTitle: career.title,
      currentMilestoneTitle: activeMilestone?.title,
      completedMilestonesCount: completedCount,
      totalMilestonesCount: totalCount,
    });

    if (res.ok && res.data) {
      onAppendMessage({
        id: `g-${Date.now()}`,
        role: 'guide',
        content: res.data.reply,
        recommendedAction: res.data.recommendedAction,
        reason: res.data.reason,
        createdAt: new Date().toISOString(),
      });
      setPendingTasks(res.data.weeklyFocusTasks);
    } else {
      onAppendMessage({
        id: `g-err-${Date.now()}`,
        role: 'guide',
        content:
          res.message ||
          'AI guidance is temporarily unavailable. Your saved career journey and verified resources are still accessible. You can continue your progress and try AI assistance again later.',
        recommendedAction: activeMilestone?.title || 'Continue your current roadmap step',
        reason: activeMilestone?.whyItMatters,
        createdAt: new Date().toISOString(),
      });
    }
    setLoading(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Personal AI Career Guide"
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-[1px]"
    >
      <div className="w-full max-w-md bg-white h-full border-l border-slate-200 shadow-xl flex flex-col">
        <div className="px-5 h-16 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#1E3A8A]" aria-hidden="true" />
            <h2 className="font-display font-bold text-base text-[#0F172A]">
              Personal Career Guide
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Career Guide"
            className="p-2 text-slate-500 hover:text-slate-800 rounded-lg cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
          Context: <strong className="text-slate-800">{career.title}</strong> ·{' '}
          {EDUCATION_STAGE_LABELS[profile.educationStage]} · {profile.state}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {journey.aiGuidanceHistory.length === 0 && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700">
              Ask me anything about your next step, stream eligibility, skill gaps, or projects.
            </div>
          )}

          {journey.aiGuidanceHistory.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-xl p-4 text-sm ${
                msg.role === 'student'
                  ? 'bg-[#1E3A8A] text-white ml-8'
                  : 'bg-slate-50 border border-slate-200 text-slate-800 mr-4'
              }`}
            >
              <p className="leading-relaxed">{msg.content}</p>
              {msg.recommendedAction && (
                <div className="mt-3 pt-3 border-t border-slate-200/80 text-xs space-y-1">
                  <p className="font-semibold text-[#0F766E]">
                    Recommended Next Action: {msg.recommendedAction}
                  </p>
                  {msg.reason && <p className="text-slate-600">{msg.reason}</p>}
                  {msg.resourceUrl && msg.resourceLabel && (
                    <SafeExternalLink
                      href={msg.resourceUrl}
                      className="inline-flex items-center gap-1 text-[#1E3A8A] font-semibold hover:underline pt-1"
                    >
                      {msg.resourceLabel}
                    </SafeExternalLink>
                  )}
                </div>
              )}
            </div>
          ))}

          {pendingTasks.length > 0 && (
            <div className="p-4 rounded-xl border border-teal-200 bg-teal-50/70 space-y-2 text-xs">
              <p className="font-semibold text-teal-950">Suggested Weekly Tasks:</p>
              <ul className="space-y-1 text-teal-900">
                {pendingTasks.map((t, i) => (
                  <li key={i}>• {t}</li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => {
                  onAddWeeklyTasks(pendingTasks);
                  setPendingTasks([]);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold text-white bg-[#0F766E] rounded-lg hover:bg-[#115E59] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add to My Weekly Plan</span>
              </button>
            </div>
          )}

          {loading && (
            <p className="text-xs text-slate-500">Thinking through your next practical step...</p>
          )}
        </div>

        <div className="p-4 border-t border-slate-200 space-y-3 bg-white">
          <div className="flex flex-wrap gap-1.5">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => handleSend(qp)}
                className="px-2.5 py-1 text-[11px] bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md cursor-pointer text-left"
              >
                {qp}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              maxLength={400}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your next step..."
              aria-label="Ask your personal career guide"
              className="flex-1 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-[#1E3A8A] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send question"
              className="px-4 py-2.5 bg-[#1E3A8A] text-white rounded-lg hover:bg-[#1E40AF] disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
