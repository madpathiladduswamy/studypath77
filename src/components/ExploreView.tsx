import { useState } from 'react';
import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  FolderGit2,
  Search,
  Sparkles,
} from 'lucide-react';
import { CAREERS_CATALOG } from '../data/careersCatalog';
import {
  AFTER_10_PATHWAYS,
  AFTER_12_DEGREES,
  EDUCATION_STAGE_LABELS,
  INDIAN_STATES_AND_UTS,
  getStateGuidance,
} from '../data/indianEducation';
import {
  GITHUB_PORTFOLIO_GUIDE,
  LEARNING_RESOURCES,
  PROJECT_TEMPLATES,
} from '../data/learningAndProjects';
import {
  OFFICIAL_OPPORTUNITY_PORTALS,
  SAMPLE_DEMO_OPPORTUNITIES,
} from '../data/opportunitiesDirectory';
import { postAiEndpoint } from '../lib/aiClient';
import { isPreDegreeTransition, isSchoolStage } from '../lib/careerEngine';
import {
  AppJourneyState,
  ApplicationTrackerItem,
  CareerDirection,
  ResumeData,
} from '../types/career';
import { SafeExternalLink } from './SafeExternalLink';

interface ExploreViewProps {
  subTab: 'careers' | 'learn' | 'opportunities';
  onChangeSubTab: (tab: 'careers' | 'learn' | 'opportunities') => void;
  journey: AppJourneyState;
  onSelectCareer: (careerId: string) => void;
  onToggleCompletedResource: (resourceId: string) => void;
  onSetActiveProjectPlan: (plan: AppJourneyState['activeProjectPlan']) => void;
  onUpdateResume: (resume: ResumeData) => void;
  onUpdateTracker: (items: ApplicationTrackerItem[]) => void;
}

export function ExploreView({
  subTab,
  onChangeSubTab,
  journey,
  onSelectCareer,
  onToggleCompletedResource,
  onSetActiveProjectPlan,
  onUpdateResume,
  onUpdateTracker,
}: ExploreViewProps) {
  const profile = journey.profile!;
  const selectedCareer =
    CAREERS_CATALOG.find((c) => c.id === journey.selectedCareerId) || CAREERS_CATALOG[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F172A]">Explore</h1>
          <p className="text-sm text-slate-600">
            Showing guidance for {EDUCATION_STAGE_LABELS[profile.educationStage]} · {profile.state}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Explore Categories"
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start"
        >
          {[
            { id: 'careers', label: 'Careers', icon: Compass },
            { id: 'learn', label: 'Learn & Projects', icon: BookOpen },
            { id: 'opportunities', label: 'Opportunities & Resume', icon: Briefcase },
          ].map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => onChangeSubTab(t.id as 'careers' | 'learn' | 'opportunities')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {subTab === 'careers' && (
        <ExploreCareersSimple
          stateName={profile.state}
          isClass10={isPreDegreeTransition(profile.educationStage)}
          selectedCareerId={selectedCareer.id}
          onSelectCareer={onSelectCareer}
        />
      )}

      {subTab === 'learn' && (
        <ExploreLearnSimple
          profile={profile}
          selectedCareer={selectedCareer}
          completedResourceIds={journey.completedResourceIds}
          activeProjectPlan={journey.activeProjectPlan}
          onToggleCompletedResource={onToggleCompletedResource}
          onSetActiveProjectPlan={onSetActiveProjectPlan}
        />
      )}

      {subTab === 'opportunities' && (
        <ExploreOpportunitiesSimple
          profile={profile}
          selectedCareer={selectedCareer}
          resume={journey.resume}
          tracker={journey.applicationTracker}
          onUpdateResume={onUpdateResume}
          onUpdateTracker={onUpdateTracker}
        />
      )}
    </div>
  );
}

function ExploreCareersSimple({
  stateName,
  isClass10,
  selectedCareerId,
  onSelectCareer,
}: {
  stateName: string;
  isClass10: boolean;
  selectedCareerId: string;
  onSelectCareer: (careerId: string) => void;
}) {
  const [viewMode, setViewMode] = useState<'pathways' | 'all_careers'>(
    isClass10 ? 'pathways' : 'all_careers'
  );
  const [pathwayLevel, setPathwayLevel] = useState<'after10' | 'after12'>(
    isClass10 ? 'after10' : 'after12'
  );
  const [activeState, setActiveState] = useState(stateName);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [compareIds, setCompareIds] = useState<string[]>([selectedCareerId]);

  const stateGuide = getStateGuidance(activeState);
  const categories = ['All', ...Array.from(new Set(CAREERS_CATALOG.map((c) => c.category)))];
  const filteredCareers =
    categoryFilter === 'All'
      ? CAREERS_CATALOG
      : CAREERS_CATALOG.filter((c) => c.category === categoryFilter);

  const comparedCareers = compareIds
    .map((id) => CAREERS_CATALOG.find((c) => c.id === id))
    .filter((c): c is CareerDirection => Boolean(c));

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  return (
    <div className="space-y-6">
      {/* Simple 2-option switch */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('pathways')}
            className={`px-4 py-2 text-sm font-medium rounded-lg border cursor-pointer ${
              viewMode === 'pathways'
                ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Streams, Degrees &amp; {activeState} Admissions
          </button>
          <button
            type="button"
            onClick={() => setViewMode('all_careers')}
            className={`px-4 py-2 text-sm font-medium rounded-lg border cursor-pointer ${
              viewMode === 'all_careers'
                ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Explore &amp; Compare 18 Careers
          </button>
        </div>

        {viewMode === 'all_careers' && (
          <select
            aria-label="Filter career category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Career Fields' : cat}
              </option>
            ))}
          </select>
        )}
      </div>

      {viewMode === 'pathways' && (
        <div className="space-y-8">
          {/* Streams / Degrees section */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-[#0F172A]">
                {pathwayLevel === 'after10' ? 'Options After Class 10' : 'Degree Options After Class 12'}
              </h2>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setPathwayLevel('after10')}
                  className={`px-3 py-1.5 rounded-md font-medium cursor-pointer ${
                    pathwayLevel === 'after10' ? 'bg-slate-100 text-[#0F172A]' : 'text-slate-600'
                  }`}
                >
                  After Class 10
                </button>
                <button
                  type="button"
                  onClick={() => setPathwayLevel('after12')}
                  className={`px-3 py-1.5 rounded-md font-medium cursor-pointer ${
                    pathwayLevel === 'after12' ? 'bg-slate-100 text-[#0F172A]' : 'text-slate-600'
                  }`}
                >
                  After Class 12
                </button>
              </div>
            </div>

            {pathwayLevel === 'after10' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {AFTER_10_PATHWAYS.map((p) => (
                  <article key={p.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
                    <div className="text-xs text-slate-500">
                      {p.code} · {p.source.verificationStatus}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#0F172A]">{p.title}</h3>
                    <p className="text-sm text-slate-600">{p.summary}</p>
                    <p className="text-xs text-slate-700">
                      <strong>Leads to:</strong> {p.leadsToDegrees.slice(0, 4).join(', ')}
                    </p>
                    <p className="text-xs text-[#0F766E]">{p.misconceptionNote}</p>
                    <SafeExternalLink
                      href={p.source.sourceUrl}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] hover:underline"
                    >
                      {p.source.sourceName}
                    </SafeExternalLink>
                  </article>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {AFTER_12_DEGREES.map((d) => (
                  <article key={d.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
                    <div className="text-xs text-slate-500">
                      {d.duration} · {d.source.verificationStatus}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#0F172A]">{d.title}</h3>
                    <p className="text-xs text-slate-700">
                      <strong>Eligible streams:</strong> {d.eligibleStreams.join(', ')}
                    </p>
                    <p className="text-xs text-slate-700">
                      <strong>Entrances:</strong> {d.commonEntrances.join(', ')}
                    </p>
                    <p className="text-xs text-amber-800 bg-amber-50 p-2 rounded-md">
                      {d.eligibilityWarning}
                    </p>
                    <SafeExternalLink
                      href={d.source.sourceUrl}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] hover:underline"
                    >
                      {d.source.sourceName}
                    </SafeExternalLink>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* State Admissions & Scholarships */}
          <section className="space-y-4 pt-4 border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  {stateGuide.stateName} Admissions &amp; Scholarships
                </h2>
                <p className="text-xs text-slate-600">{stateGuide.localGuidanceNote}</p>
              </div>
              <select
                aria-label="Change state guidance"
                value={activeState}
                onChange={(e) => setActiveState(e.target.value)}
                className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                {INDIAN_STATES_AND_UTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {stateGuide.admissions.map((item) => (
                <article key={item.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
                  <div className="text-xs text-slate-500">
                    {item.type} · {item.verificationStatus}
                  </div>
                  <h3 className="font-display text-base font-bold text-[#0F172A]">{item.name}</h3>
                  <p className="text-xs text-slate-600">
                    <strong>For:</strong> {item.applicableStudents}
                  </p>
                  <p className="text-xs text-slate-600">
                    <strong>Subjects:</strong> {item.requiredSubjects}
                  </p>
                  <p className="text-xs text-slate-500">{item.academicYearNote}</p>
                  <SafeExternalLink
                    href={item.officialUrl}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline pt-1"
                  >
                    Open Official Portal
                  </SafeExternalLink>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {viewMode === 'all_careers' && (
        <div className="space-y-6">
          {comparedCareers.length >= 2 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 overflow-x-auto">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-base font-bold text-[#0F172A]">
                  Comparing {comparedCareers.length} Directions
                </h3>
                <button
                  type="button"
                  onClick={() => setCompareIds([selectedCareerId])}
                  className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Clear comparison
                </button>
              </div>
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-4">Aspect</th>
                    {comparedCareers.map((c) => (
                      <th key={c.id} className="py-2 px-3 text-[#0F172A]">
                        {c.title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-2.5 pr-4 font-medium">After Class 10</td>
                    {comparedCareers.map((c) => (
                      <td key={c.id} className="py-2.5 px-3 text-slate-600">
                        {c.eligibleClass10Pathways.join(', ')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium">Degrees</td>
                    {comparedCareers.map((c) => (
                      <td key={c.id} className="py-2.5 px-3 text-slate-600">
                        {c.relevantDegrees.slice(0, 3).join(', ')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium">Core Skills</td>
                    {comparedCareers.map((c) => (
                      <td key={c.id} className="py-2.5 px-3 text-slate-600">
                        {c.coreSkills.slice(0, 3).join(', ')}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCareers.map((c) => {
              const isCurrent = c.id === selectedCareerId;
              const isCompared = compareIds.includes(c.id);
              return (
                <article
                  key={c.id}
                  className={`bg-white border rounded-xl p-5 flex flex-col justify-between ${
                    isCurrent ? 'border-[#1E3A8A]' : 'border-slate-200'
                  }`}
                >
                  <div>
                    <p className="text-xs text-slate-500">{c.category}</p>
                    <h3 className="mt-1 font-display text-base font-bold text-[#0F172A]">
                      {c.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {c.shortSummary}
                    </p>
                    <p className="mt-3 text-xs text-slate-700">
                      <strong>Class 10 paths:</strong> {c.eligibleClass10Pathways.join(', ')}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectCareer(c.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                        isCurrent
                          ? 'bg-teal-50 text-[#0F766E] border border-teal-200'
                          : 'bg-[#1E3A8A] text-white hover:bg-[#1E40AF]'
                      }`}
                    >
                      {isCurrent ? 'Active Goal' : 'Choose This'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCompare(c.id)}
                      className="px-2.5 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
                    >
                      {isCompared ? 'Comparing' : 'Compare'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function ExploreLearnSimple({
  profile,
  selectedCareer,
  completedResourceIds,
  activeProjectPlan,
  onToggleCompletedResource,
  onSetActiveProjectPlan,
}: {
  profile: NonNullable<AppJourneyState['profile']>;
  selectedCareer: CareerDirection;
  completedResourceIds: string[];
  activeProjectPlan: AppJourneyState['activeProjectPlan'];
  onToggleCompletedResource: (id: string) => void;
  onSetActiveProjectPlan: (plan: AppJourneyState['activeProjectPlan']) => void;
}) {
  const [aiPlanLoading, setAiPlanLoading] = useState(false);
  const [aiNote, setAiNote] = useState('');
  const [showGithubGuide, setShowGithubGuide] = useState(false);

  const relevantResources = LEARNING_RESOURCES.filter((r) =>
    r.careerCategories.includes(selectedCareer.category)
  ).sort((a, b) => a.sequenceOrder - b.sequenceOrder);

  const displayResources =
    relevantResources.length > 0 ? relevantResources : LEARNING_RESOURCES.slice(0, 3);

  const matchingProjects = PROJECT_TEMPLATES.filter((p) =>
    p.careerIds.includes(selectedCareer.id)
  );
  const projectList = matchingProjects.length > 0 ? matchingProjects.slice(0, 2) : PROJECT_TEMPLATES.slice(0, 2);

  const handlePlanProjectWithAi = async (proj: (typeof PROJECT_TEMPLATES)[number]) => {
    setAiPlanLoading(true);
    setAiNote('');
    const res = await postAiEndpoint<unknown, { tasks: string[]; readmeTips: string }>(
      '/api/ai/project-planner',
      {
        projectTitle: proj.title,
        problemSolved: proj.problemSolved,
        educationStage: EDUCATION_STAGE_LABELS[profile.educationStage],
        existingSkills: profile.existingSkills,
      }
    );

    if (res.ok && res.data) {
      onSetActiveProjectPlan({
        projectId: proj.id,
        projectTitle: proj.title,
        tasks: res.data.tasks.map((text, idx) => ({
          id: `ai-pt-${idx}-${Date.now()}`,
          text,
          completed: false,
        })),
      });
      setAiNote(res.data.readmeTips);
    } else {
      onSetActiveProjectPlan({
        projectId: proj.id,
        projectTitle: proj.title,
        tasks: proj.steps.map((text, idx) => ({
          id: `det-pt-${idx}`,
          text,
          completed: false,
        })),
      });
      setAiNote(
        res.message ||
          'AI guidance is temporarily unavailable. Loaded standard project checklist.'
      );
    }
    setAiPlanLoading(false);
  };

  return (
    <div className="space-y-8">
      {/* Learning Order */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            What to Learn in Order ({selectedCareer.title})
          </h2>
          <p className="text-sm text-slate-600">
            Core skills needed: {selectedCareer.coreSkills.slice(0, 4).join(' · ')}
          </p>
        </div>

        <div className="space-y-3">
          {displayResources.map((res, idx) => {
            const done = completedResourceIds.includes(res.id);
            return (
              <article
                key={res.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#1E3A8A]">
                    {idx + 1}. {res.phaseLabel} · {res.provider} · {res.costStatus}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleCompletedResource(res.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                      done
                        ? 'border-teal-300 bg-teal-50 text-[#0F766E]'
                        : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{done ? 'Completed' : 'Mark Done'}</span>
                  </button>
                </div>

                <h3 className="font-display text-base font-bold text-[#0F172A]">{res.title}</h3>
                <p className="text-sm text-slate-600">{res.whyNeeded}</p>
                <p className="text-xs sm:text-sm text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <strong>Practice task:</strong> {res.practicalExercise}
                </p>

                <SafeExternalLink
                  href={res.url}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A] hover:underline"
                >
                  Open Resource ({res.estimatedHours})
                </SafeExternalLink>
              </article>
            );
          })}
        </div>
      </section>

      {/* Practical Projects */}
      <section className="space-y-4 pt-4 border-t border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            Starter Practical Projects
          </h2>
          <button
            type="button"
            onClick={() => setShowGithubGuide((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
          >
            <FolderGit2 className="h-4 w-4" aria-hidden="true" />
            <span>{showGithubGuide ? 'Hide GitHub Guide' : 'How to Document on GitHub'}</span>
          </button>
        </div>

        {showGithubGuide && (
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-xs text-slate-700">
            <p className="text-slate-600">{GITHUB_PORTFOLIO_GUIDE.honestNotice}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {GITHUB_PORTFOLIO_GUIDE.checklist.map((item) => (
                <div key={item.title} className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="font-semibold text-[#0F172A]">{item.title}</p>
                  <p className="mt-0.5 text-slate-600">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {aiNote && (
          <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50 text-xs sm:text-sm text-blue-950">
            {aiNote}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projectList.map((proj) => (
            <article key={proj.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="text-xs text-slate-500">{proj.difficulty}</div>
              <h3 className="font-display text-base font-bold text-[#0F172A]">{proj.title}</h3>
              <p className="text-sm text-slate-600">{proj.problemSolved}</p>
              <button
                type="button"
                disabled={aiPlanLoading}
                onClick={() => handlePlanProjectWithAi(proj)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{aiPlanLoading ? 'Planning...' : 'Break Into Step-by-Step Tasks'}</span>
              </button>
            </article>
          ))}
        </div>

        {activeProjectPlan && (
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
            <h3 className="font-display text-base font-bold text-[#0F172A]">
              Project Checklist: {activeProjectPlan.projectTitle}
            </h3>
            <ul className="space-y-2">
              {activeProjectPlan.tasks.map((task) => (
                <li key={task.id}>
                  <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => {
                        onSetActiveProjectPlan({
                          ...activeProjectPlan,
                          tasks: activeProjectPlan.tasks.map((t) =>
                            t.id === task.id ? { ...t, completed: !t.completed } : t
                          ),
                        });
                      }}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-[#0F766E]"
                    />
                    <span className={task.completed ? 'line-through text-slate-400' : 'text-slate-700'}>
                      {task.text}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}

function ExploreOpportunitiesSimple({
  profile,
  selectedCareer,
  resume,
  tracker,
  onUpdateResume,
  onUpdateTracker,
}: {
  profile: NonNullable<AppJourneyState['profile']>;
  selectedCareer: CareerDirection;
  resume: ResumeData;
  tracker: ApplicationTrackerItem[];
  onUpdateResume: (r: ResumeData) => void;
  onUpdateTracker: (t: ApplicationTrackerItem[]) => void;
}) {
  const [showDemoSamples, setShowDemoSamples] = useState(false);
  const [openTool, setOpenTool] = useState<'none' | 'resume' | 'interview' | 'tracker'>('none');
  const [searchQuery, setSearchQuery] = useState('');

  const [aiResumeMsg, setAiResumeMsg] = useState('');
  const [aiResumeLoading, setAiResumeLoading] = useState(false);
  const [skillInput, setSkillInput] = useState('');

  const [interviewQuestion, setInterviewQuestion] = useState(
    isSchoolStage(profile.educationStage)
      ? `Why are you interested in exploring ${selectedCareer.title}, and which subjects do you enjoy most?`
      : `Tell me about one project or assignment you built and how it prepares you for ${selectedCareer.title}.`
  );
  const [interviewAnswer, setInterviewAnswer] = useState('');
  const [interviewFeedback, setInterviewFeedback] = useState('');
  const [interviewLoading, setInterviewLoading] = useState(false);

  const isSchool = isSchoolStage(profile.educationStage);
  const stageMatchedPortals = OFFICIAL_OPPORTUNITY_PORTALS.filter((p) =>
    isSchool ? p.eligibleStages.includes(profile.educationStage) : true
  );

  const filteredDemo = SAMPLE_DEMO_OPPORTUNITIES.filter((rec) => {
    if (isSchool && !rec.eligibleStages.includes(profile.educationStage)) return false;
    if (
      searchQuery.trim() &&
      !`${rec.title} ${rec.category} ${rec.state} ${rec.skills.join(' ')}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const addTrackerEntry = (title: string, org: string, category: string, url: string) => {
    if (tracker.some((item) => item.title === title)) return;
    onUpdateTracker([
      {
        id: `trk-${Date.now()}`,
        title,
        organizationOrPortal: org,
        category,
        targetUrl: url,
        status: 'Exploring',
        notes: '',
        updatedAt: new Date().toISOString().slice(0, 10),
      },
      ...tracker,
    ]);
    setOpenTool('tracker');
  };

  const handleResumeAssist = async () => {
    setAiResumeLoading(true);
    setAiResumeMsg('');
    const res = await postAiEndpoint<
      unknown,
      { improvedObjective: string; skillGapSummary: string; actionableImprovements: string[] }
    >('/api/ai/resume-assist', {
      targetCareerTitle: selectedCareer.title,
      educationStage: EDUCATION_STAGE_LABELS[profile.educationStage],
      confirmedSkills: resume.confirmedSkills,
      projects: resume.projects.map((p) => ({ title: p.title, summary: p.summary })),
      objective: resume.objective,
      requiredCareerSkills: selectedCareer.coreSkills,
    });

    if (res.ok && res.data) {
      onUpdateResume({ ...resume, objective: res.data.improvedObjective });
      setAiResumeMsg(`${res.data.skillGapSummary} Next: ${res.data.actionableImprovements.join(' • ')}`);
    } else {
      setAiResumeMsg(
        res.message || 'AI guidance is temporarily unavailable. Your edits remain saved locally.'
      );
    }
    setAiResumeLoading(false);
  };

  const handleMockInterview = async () => {
    setInterviewLoading(true);
    const res = await postAiEndpoint<
      unknown,
      { question: string; whatInterviewerLooksFor: string; feedbackOnLastAnswer: string }
    >('/api/ai/mock-interview', {
      targetCareerTitle: selectedCareer.title,
      educationStage: EDUCATION_STAGE_LABELS[profile.educationStage],
      previousQuestion: interviewQuestion,
      studentAnswer: interviewAnswer.trim() || undefined,
    });

    if (res.ok && res.data) {
      if (res.data.feedbackOnLastAnswer) setInterviewFeedback(res.data.feedbackOnLastAnswer);
      setInterviewQuestion(res.data.question);
      setInterviewAnswer('');
    } else {
      setInterviewFeedback(
        res.message || 'AI guidance is temporarily unavailable. Practice explaining your studies clearly aloud.'
      );
    }
    setInterviewLoading(false);
  };

  return (
    <div className="space-y-8">
      {/* 1. Official Portals */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Verified Official Opportunity Portals
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {isSchool
                ? 'Filtered for your stage: scholarships, school challenges, and apprenticeship awareness.'
                : 'Official portals for internships, apprenticeships, scholarships, and verified jobs.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowDemoSamples((v) => !v)}
            className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
          >
            {showDemoSamples ? 'Hide Sample Examples' : 'View Illustrative Examples (Demo)'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stageMatchedPortals.map((portal) => (
            <article
              key={portal.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <p className="text-xs text-slate-500">
                  {portal.category} · {portal.verificationStatus}
                </p>
                <h3 className="mt-1 font-display text-base font-bold text-[#0F172A]">
                  {portal.name}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">{portal.description}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <SafeExternalLink
                  href={portal.portalUrl}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF]"
                >
                  Open Official Opportunities Portal
                </SafeExternalLink>
                <button
                  type="button"
                  onClick={() =>
                    addTrackerEntry(portal.name, portal.authority, portal.category, portal.portalUrl)
                  }
                  className="px-3 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Save
                </button>
              </div>
            </article>
          ))}
        </div>

        {showDemoSamples && (
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-600">
                <strong>DEMO DATA:</strong> Illustrative templates only—check official portals above for active openings.
              </p>
              <div className="relative w-full sm:w-64">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" aria-hidden="true" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter examples..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredDemo.map((rec) => (
                <div key={rec.id} className="p-4 rounded-lg border border-slate-200 space-y-1.5 text-xs">
                  <p className="font-semibold text-amber-800">
                    {rec.verificationStatus} · {rec.category} · {rec.mode}
                  </p>
                  <p className="font-display font-bold text-sm text-[#0F172A]">{rec.title}</p>
                  <p className="text-slate-600">{rec.description}</p>
                  <SafeExternalLink
                    href={rec.officialPortalUrl}
                    className="inline-flex items-center gap-1 font-semibold text-[#1E3A8A] hover:underline pt-1"
                  >
                    Open {rec.officialPortalName}
                  </SafeExternalLink>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 2. Clean Accordion Career Readiness Tools */}
      <section className="space-y-3 pt-4 border-t border-slate-200">
        <h2 className="font-display text-lg font-bold text-[#0F172A]">
          Career Readiness Tools
        </h2>

        {/* Resume Builder Accordion */}
        <div className="bg-white border border-slate-200 rounded-xl">
          <button
            type="button"
            onClick={() => setOpenTool(openTool === 'resume' ? 'none' : 'resume')}
            className="w-full p-5 flex items-center justify-between text-left cursor-pointer"
          >
            <div>
              <h3 className="font-display text-base font-bold text-[#0F172A]">
                Truthful Resume Builder
              </h3>
              <p className="text-xs text-slate-600">
                Build an honest resume strictly from your confirmed skills and projects.
              </p>
            </div>
            {openTool === 'resume' ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
          </button>

          {openTool === 'resume' && (
            <div className="px-5 pb-5 pt-2 border-t border-slate-100 space-y-4">
              {aiResumeMsg && (
                <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-950">
                  {aiResumeMsg}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  aria-label="Full Name"
                  placeholder="Full Name"
                  value={resume.fullName}
                  onChange={(e) => onUpdateResume({ ...resume, fullName: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  aria-label="Headline"
                  placeholder="Headline"
                  value={resume.headline}
                  onChange={(e) => onUpdateResume({ ...resume, headline: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <textarea
                rows={2}
                aria-label="Career Objective"
                placeholder="Write a brief objective..."
                value={resume.objective}
                onChange={(e) => onUpdateResume({ ...resume, objective: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <div className="flex flex-wrap gap-2">
                {resume.confirmedSkills.map((sk) => (
                  <button
                    key={sk}
                    type="button"
                    onClick={() =>
                      onUpdateResume({
                        ...resume,
                        confirmedSkills: resume.confirmedSkills.filter((x) => x !== sk),
                      })
                    }
                    className="px-2.5 py-1 text-xs bg-slate-100 rounded-md cursor-pointer"
                  >
                    {sk} ×
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  placeholder="Add confirmed skill..."
                  className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!skillInput.trim()) return;
                    onUpdateResume({
                      ...resume,
                      confirmedSkills: [...resume.confirmedSkills, skillInput.trim()],
                    });
                    setSkillInput('');
                  }}
                  className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg cursor-pointer"
                >
                  Add Skill
                </button>
                <button
                  type="button"
                  disabled={aiResumeLoading}
                  onClick={handleResumeAssist}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1E3A8A] rounded-lg cursor-pointer disabled:opacity-60"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{aiResumeLoading ? 'Reviewing...' : 'Polish with AI'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Mock Interview Accordion */}
        <div className="bg-white border border-slate-200 rounded-xl">
          <button
            type="button"
            onClick={() => setOpenTool(openTool === 'interview' ? 'none' : 'interview')}
            className="w-full p-5 flex items-center justify-between text-left cursor-pointer"
          >
            <div>
              <h3 className="font-display text-base font-bold text-[#0F172A]">
                {isSchool ? 'Admission & Career Clarity Practice' : 'Mock Interview Practice'}
              </h3>
              <p className="text-xs text-slate-600">
                Practice explaining your interests or projects clearly and get supportive feedback.
              </p>
            </div>
            {openTool === 'interview' ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
          </button>

          {openTool === 'interview' && (
            <div className="px-5 pb-5 pt-2 border-t border-slate-100 space-y-3">
              <p className="text-sm font-medium text-[#0F172A] bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                {interviewQuestion}
              </p>
              {interviewFeedback && (
                <p className="text-xs sm:text-sm text-teal-950 bg-teal-50 p-3 rounded-lg border border-teal-200">
                  <strong>Feedback:</strong> {interviewFeedback}
                </p>
              )}
              <textarea
                rows={3}
                value={interviewAnswer}
                onChange={(e) => setInterviewAnswer(e.target.value)}
                placeholder="Write a short answer..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <button
                type="button"
                disabled={interviewLoading}
                onClick={handleMockInterview}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0F766E] rounded-lg hover:bg-[#115E59] cursor-pointer disabled:opacity-60"
              >
                {interviewLoading
                  ? 'Getting Feedback...'
                  : interviewAnswer.trim()
                    ? 'Submit Answer for Feedback'
                    : 'Next Question'}
              </button>
            </div>
          )}
        </div>

        {/* Saved Tracker Accordion */}
        <div className="bg-white border border-slate-200 rounded-xl">
          <button
            type="button"
            onClick={() => setOpenTool(openTool === 'tracker' ? 'none' : 'tracker')}
            className="w-full p-5 flex items-center justify-between text-left cursor-pointer"
          >
            <div>
              <h3 className="font-display text-base font-bold text-[#0F172A]">
                Saved Portals &amp; Applications ({tracker.length})
              </h3>
              <p className="text-xs text-slate-600">
                Keep track of portals you saved and applications you submitted.
              </p>
            </div>
            {openTool === 'tracker' ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
          </button>

          {openTool === 'tracker' && (
            <div className="px-5 pb-5 pt-2 border-t border-slate-100 space-y-3">
              {tracker.length === 0 ? (
                <p className="text-xs text-slate-600">
                  Nothing saved yet. Click &quot;Save&quot; on any portal above.
                </p>
              ) : (
                tracker.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#0F172A]">{item.title}</p>
                      <SafeExternalLink
                        href={item.targetUrl}
                        className="inline-flex items-center gap-1 text-xs text-[#1E3A8A] hover:underline"
                      >
                        Open Portal
                      </SafeExternalLink>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Status for ${item.title}`}
                        value={item.status}
                        onChange={(e) => {
                          const nextStatus = e.target.value as ApplicationTrackerItem['status'];
                          onUpdateTracker(
                            tracker.map((t) =>
                              t.id === item.id ? { ...t, status: nextStatus } : t
                            )
                          );
                        }}
                        className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="Exploring">Exploring</option>
                        <option value="Preparing">Preparing</option>
                        <option value="Applied on Official Site">Applied</option>
                        <option value="Completed">Completed</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => onUpdateTracker(tracker.filter((t) => t.id !== item.id))}
                        className="text-xs text-slate-500 hover:text-red-700 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
