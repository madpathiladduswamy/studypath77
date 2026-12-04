import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Plus,
  Sparkles,
} from 'lucide-react';
import { CAREERS_CATALOG } from '../data/careersCatalog';
import { EDUCATION_STAGE_LABELS } from '../data/indianEducation';
import { postAiEndpoint } from '../lib/aiClient';
import { isPreDegreeTransition } from '../lib/careerEngine';
import { CareerRoadmap, RoadmapMilestone, StudentProfile } from '../types/career';
import { SafeExternalLink } from './SafeExternalLink';

interface MyJourneyViewProps {
  profile: StudentProfile;
  roadmap: CareerRoadmap;
  selectedCareerId: string;
  weeklyPlanTasks: { id: string; title: string; dayHint: string; completed: boolean }[];
  onUpdateRoadmap: (roadmap: CareerRoadmap) => void;
  onToggleWeeklyTask: (taskId: string) => void;
  onAddWeeklyTask: (title: string) => void;
  onNavigateExplore: (subTab: 'careers' | 'learn' | 'opportunities') => void;
  onOpenAiGuide: (prefillPrompt?: string) => void;
}

interface AiRoadmapResponse {
  milestones: {
    title: string;
    description: string;
    whyItMatters: string;
    steps: string[];
    estimatedTimeframe: string;
    nextMilestoneHint: string;
  }[];
}

export function MyJourneyView({
  profile,
  roadmap,
  selectedCareerId,
  weeklyPlanTasks,
  onUpdateRoadmap,
  onToggleWeeklyTask,
  onAddWeeklyTask,
  onNavigateExplore,
  onOpenAiGuide,
}: MyJourneyViewProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    roadmap.milestones.find((m) => m.status === 'in_progress')?.id ||
      roadmap.milestones[0]?.id ||
      null
  );
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiStatusMsg, setAiStatusMsg] = useState('');

  const career = CAREERS_CATALOG.find((c) => c.id === selectedCareerId) || CAREERS_CATALOG[0];

  const completedCount = roadmap.milestones.filter((m) => m.status === 'completed').length;
  const totalCount = roadmap.milestones.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const activeMilestone =
    roadmap.milestones.find((m) => m.status === 'in_progress') ||
    roadmap.milestones.find((m) => m.status === 'not_started') ||
    roadmap.milestones[roadmap.milestones.length - 1];

  const nextAfterActive = activeMilestone
    ? roadmap.milestones.find((m) => m.order === activeMilestone.order + 1)
    : undefined;

  const updateMilestoneStatus = (
    milestoneId: string,
    newStatus: RoadmapMilestone['status']
  ) => {
    const updated = roadmap.milestones.map((m) =>
      m.id === milestoneId ? { ...m, status: newStatus } : m
    );

    if (newStatus === 'completed') {
      const hasInProgress = updated.some((m) => m.status === 'in_progress');
      if (!hasInProgress) {
        const nextPending = updated.find((m) => m.status === 'not_started');
        if (nextPending) {
          nextPending.status = 'in_progress';
          setExpandedId(nextPending.id);
        }
      }
    }

    onUpdateRoadmap({ ...roadmap, milestones: updated });
  };

  const toggleMilestoneStep = (milestoneId: string, stepIndex: number) => {
    const updated = roadmap.milestones.map((m) => {
      if (m.id !== milestoneId) return m;
      const exists = m.completedStepIndices.includes(stepIndex);
      const nextIndices = exists
        ? m.completedStepIndices.filter((i) => i !== stepIndex)
        : [...m.completedStepIndices, stepIndex];
      return { ...m, completedStepIndices: nextIndices };
    });
    onUpdateRoadmap({ ...roadmap, milestones: updated });
  };

  const handlePersonalizeWithAi = async () => {
    setAiLoading(true);
    setAiStatusMsg('');
    const res = await postAiEndpoint<unknown, AiRoadmapResponse>('/api/ai/generate-roadmap', {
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
      career: {
        id: career.id,
        title: career.title,
        coreSkills: career.coreSkills,
        relevantDegrees: career.relevantDegrees,
        entranceExams: career.entranceExams,
      },
    });

    if (res.ok && res.data?.milestones) {
      const converted: RoadmapMilestone[] = res.data.milestones.map((m, idx) => ({
        id: `ai-m-${idx + 1}-${Date.now()}`,
        order: idx + 1,
        title: m.title,
        description: m.description,
        whyItMatters: m.whyItMatters,
        steps: m.steps,
        completedStepIndices: [],
        resourceLinks:
          idx === 0
            ? [{ label: `${profile.state} Portal`, url: profile.state === 'Telangana' ? 'https://www.tgche.ac.in/' : 'https://nta.ac.in/' }]
            : [{ label: 'SWAYAM Free Courses', url: 'https://swayam.gov.in/' }],
        prerequisites: idx === 0 ? ['Current profile'] : [`Step ${idx}`],
        estimatedTimeframe: m.estimatedTimeframe,
        status: idx === 0 ? 'in_progress' : 'not_started',
        nextMilestoneHint: m.nextMilestoneHint,
        actionRoute:
          idx === 0 && isPreDegreeTransition(profile.educationStage)
            ? { tab: 'explore', subTab: 'careers', label: 'Compare Streams & Admissions' }
            : idx < 3
              ? { tab: 'explore', subTab: 'learn', label: 'Open Learning & Projects' }
              : { tab: 'explore', subTab: 'opportunities', label: 'View Opportunities & Prep' },
      }));
      onUpdateRoadmap({
        careerId: career.id,
        careerTitle: career.title,
        generatedForStage: profile.educationStage,
        generatedAt: new Date().toISOString(),
        sourceMode: 'ai_personalized',
        milestones: converted,
      });
      setExpandedId(converted[0]?.id ?? null);
      setAiStatusMsg('Roadmap personalized for your stage and location.');
    } else {
      setAiStatusMsg(
        res.message ||
          'AI guidance is temporarily unavailable. Your saved career journey and verified resources are still accessible.'
      );
    }
    setAiLoading(false);
  };

  return (
    <div className="space-y-8">
      {/* Calm Demo Banner */}
      {profile.isDemoProfile && (
        <div className="rounded-xl border border-teal-200 bg-teal-50/70 px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-teal-950">
          <span>
            <strong>Demo Student:</strong> {profile.displayName} · {EDUCATION_STAGE_LABELS[profile.educationStage]} · {profile.state}
          </span>
          <span className="text-teal-800">Progress saves automatically</span>
        </div>
      )}

      {/* Goal Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {EDUCATION_STAGE_LABELS[profile.educationStage]} · {profile.state}
          </p>
          <h1 className="mt-0.5 font-display text-2xl sm:text-3xl font-bold text-[#0F172A] text-balance">
            {career.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onNavigateExplore('careers')}
          className="self-start sm:self-auto px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
        >
          Switch Career Direction
        </button>
      </div>

      {aiStatusMsg && (
        <div className="p-3.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-700">
          {aiStatusMsg}
        </div>
      )}

      {/* ONE Dominant Next Action Card */}
      {activeMilestone && (
        <section
          aria-labelledby="next-action-heading"
          className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#0F766E]">
              Do This Next · Step {activeMilestone.order} of {totalCount}
            </span>
            <span className="font-mono-tabular text-slate-500">
              {progressPct}% complete
            </span>
          </div>

          <h2
            id="next-action-heading"
            className="mt-2 font-display text-xl sm:text-2xl font-bold text-[#0F172A] text-balance"
          >
            {activeMilestone.title}
          </h2>

          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
            {activeMilestone.description}
          </p>

          <div className="mt-5 pt-5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs font-semibold text-slate-500">Why this matters</p>
              <p className="mt-1 text-slate-700">{activeMilestone.whyItMatters}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Up next after this</p>
              <p className="mt-1 text-slate-700">
                {nextAfterActive ? nextAfterActive.title : activeMilestone.nextMilestoneHint}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {activeMilestone.actionRoute && (
              <button
                type="button"
                onClick={() => onNavigateExplore(activeMilestone.actionRoute!.subTab || 'learn')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] transition-colors cursor-pointer min-h-[44px]"
              >
                <span>{activeMilestone.actionRoute.label}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            {activeMilestone.status !== 'completed' && (
              <button
                type="button"
                onClick={() => updateMilestoneStatus(activeMilestone.id, 'completed')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0F766E] bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100/70 transition-colors cursor-pointer min-h-[44px]"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Mark Done</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                onOpenAiGuide(`Help me complete "${activeMilestone.title}" step by step.`)
              }
              className="text-sm font-medium text-slate-600 hover:text-[#1E3A8A] px-2 py-2 cursor-pointer"
            >
              Need help with this step?
            </button>
          </div>
        </section>
      )}

      {/* Clean 2-Column Roadmap + Weekly Focus */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Step-by-Step Roadmap
            </h2>
            <button
              type="button"
              onClick={handlePersonalizeWithAi}
              disabled={aiLoading}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A] hover:underline disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{aiLoading ? 'Updating...' : 'Refresh with AI'}</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {roadmap.milestones.map((m) => {
              const isExpanded = expandedId === m.id;
              const isCompleted = m.status === 'completed';

              return (
                <article
                  key={m.id}
                  className={`bg-white border rounded-xl ${
                    m.status === 'in_progress' ? 'border-[#1E3A8A]/40' : 'border-slate-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : m.id)}
                    className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {isCompleted ? (
                        <CheckCircle2 className="h-5 w-5 text-[#0F766E] shrink-0" aria-hidden="true" />
                      ) : m.status === 'in_progress' ? (
                        <Clock className="h-5 w-5 text-[#1E3A8A] shrink-0" aria-hidden="true" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-300 shrink-0" aria-hidden="true" />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">
                          Step {m.order} · {m.estimatedTimeframe}
                          {m.status === 'in_progress' ? ' · Current' : isCompleted ? ' · Done' : ''}
                        </p>
                        <h3
                          className={`font-display font-semibold text-sm sm:text-base truncate ${
                            isCompleted ? 'text-slate-500 line-through' : 'text-[#0F172A]'
                          }`}
                        >
                          {m.title}
                        </h3>
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="px-5 pb-5 pt-2 border-t border-slate-100 space-y-4">
                      <p className="text-sm text-slate-600">{m.description}</p>

                      <ul className="space-y-2">
                        {m.steps.map((stepText, idx) => {
                          const checked = m.completedStepIndices.includes(idx);
                          return (
                            <li key={idx}>
                              <label className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleMilestoneStep(m.id, idx)}
                                  className="mt-1 h-4 w-4 rounded border-slate-300 text-[#1E3A8A]"
                                />
                                <span className={checked ? 'line-through text-slate-400' : ''}>
                                  {stepText}
                                </span>
                              </label>
                            </li>
                          );
                        })}
                      </ul>

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-3 text-xs">
                          {m.resourceLinks.map((lnk) => (
                            <SafeExternalLink
                              key={lnk.url + lnk.label}
                              href={lnk.url}
                              className="inline-flex items-center gap-1 text-[#1E3A8A] font-medium hover:underline"
                            >
                              {lnk.label}
                            </SafeExternalLink>
                          ))}
                        </div>

                        {m.status !== 'completed' ? (
                          <button
                            type="button"
                            onClick={() => updateMilestoneStatus(m.id, 'completed')}
                            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0F766E] rounded-lg hover:bg-[#115E59] cursor-pointer"
                          >
                            Complete Step
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updateMilestoneStatus(m.id, 'in_progress')}
                            className="px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                          >
                            Reopen Step
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* Right Column: Weekly Tasks */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="font-display text-base font-bold text-[#0F172A]">
              This Week&apos;s Focus
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Small, realistic tasks you can finish this week.
            </p>

            <ul className="mt-4 space-y-2.5">
              {weeklyPlanTasks.map((t) => (
                <li key={t.id}>
                  <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={t.completed}
                      onChange={() => onToggleWeeklyTask(t.id)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-[#0F766E]"
                    />
                    <div>
                      <span className={t.completed ? 'line-through text-slate-400' : 'text-slate-800'}>
                        {t.title}
                      </span>
                      <span className="block text-xs text-slate-500">{t.dayHint}</span>
                    </div>
                  </label>
                </li>
              ))}
            </ul>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTaskTitle.trim()) return;
                onAddWeeklyTask(newTaskTitle.trim());
                setNewTaskTitle('');
              }}
              className="mt-4 flex gap-2"
            >
              <input
                type="text"
                maxLength={100}
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add a task..."
                aria-label="Add a weekly task"
                className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:border-[#1E3A8A] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Add task"
                className="px-3 py-2 bg-[#1E3A8A] text-white rounded-lg hover:bg-[#1E40AF] cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5 text-xs">
            <h2 className="font-display text-sm font-bold text-[#0F172A]">
              Quick Official Links ({profile.state})
            </h2>
            {profile.state === 'Telangana' && (
              <>
                <SafeExternalLink
                  href="https://www.tgche.ac.in/"
                  className="block py-1.5 text-[#1E3A8A] font-medium hover:underline"
                >
                  TGCHE (EAPCET &amp; Admissions)
                </SafeExternalLink>
                <SafeExternalLink
                  href="https://sbtet.telangana.gov.in/"
                  className="block py-1.5 text-[#1E3A8A] font-medium hover:underline"
                >
                  SBTET Telangana (POLYCET)
                </SafeExternalLink>
                <SafeExternalLink
                  href="https://dost.cgg.gov.in/"
                  className="block py-1.5 text-[#1E3A8A] font-medium hover:underline"
                >
                  Telangana DOST (Degree Admissions)
                </SafeExternalLink>
              </>
            )}
            <SafeExternalLink
              href="https://scholarships.gov.in/"
              className="block py-1.5 text-[#1E3A8A] font-medium hover:underline"
            >
              National Scholarship Portal (NSP)
            </SafeExternalLink>
          </div>
        </aside>
      </div>
    </div>
  );
}
