import React, { useEffect, useState } from 'react';
import { Compass, Map as MapIcon, Sparkles, User } from 'lucide-react';
import { AiGuideDrawer } from './components/AiGuideDrawer';
import { DiscoveryAssessment } from './components/DiscoveryAssessment';
import { ExploreView } from './components/ExploreView';
import { LandingPage } from './components/LandingPage';
import { MyJourneyView } from './components/MyJourneyView';
import { MyProfileView } from './components/MyProfileView';
import { OnboardingWizard } from './components/OnboardingWizard';
import { CAREERS_CATALOG } from './data/careersCatalog';
import { EDUCATION_STAGE_LABELS } from './data/indianEducation';
import {
  buildDeterministicRoadmap,
  clearJourneyState,
  createEmptyJourneyState,
  createTelanganaClass10DemoState,
  loadJourneyState,
  saveJourneyState,
} from './lib/careerEngine';
import {
  AiGuidanceMessage,
  AppJourneyState,
  ApplicationTrackerItem,
  AssessmentResult,
  CareerRoadmap,
  ResumeData,
  StudentProfile,
} from './types/career';

type ScreenMode = 'landing' | 'onboarding' | 'assessment' | 'workspace';
type PrimaryNavTab = 'journey' | 'explore' | 'profile';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
          <div className="max-w-md bg-white border border-slate-200 rounded-xl p-6 text-center space-y-4">
            <h1 className="font-display text-xl font-bold text-[#0F172A]">
              Something interrupted your view
            </h1>
            <p className="text-sm text-slate-600">
              Your saved journey is preserved locally. Reload the page or reset to continue safely.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#1E3A8A] rounded-lg"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [journey, setJourney] = useState<AppJourneyState>(() => loadJourneyState());
  const [screen, setScreen] = useState<ScreenMode>(() => {
    const initial = loadJourneyState();
    if (initial.profile && initial.selectedCareerId && initial.roadmap) {
      return 'workspace';
    }
    return 'landing';
  });
  const [primaryTab, setPrimaryTab] = useState<PrimaryNavTab>('journey');
  const [exploreSubTab, setExploreSubTab] = useState<'careers' | 'learn' | 'opportunities'>('careers');
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiPrefillPrompt, setAiPrefillPrompt] = useState<string | undefined>(undefined);

  useEffect(() => {
    saveJourneyState(journey);
  }, [journey]);

  const hasCompleteWorkspace = Boolean(
    journey.profile && journey.selectedCareerId && journey.roadmap
  );

  const handleCompleteOnboarding = (profile: StudentProfile) => {
    const seededResume: ResumeData = journey.resume.fullName
      ? journey.resume
      : {
          fullName: profile.displayName,
          headline: `${EDUCATION_STAGE_LABELS[profile.educationStage]} · ${profile.state}`,
          cityState: `${profile.district}, ${profile.state}`,
          emailOrContactNote: '',
          objective: '',
          educationEntries: [
            {
              id: `edu-${Date.now()}`,
              institution: profile.boardOrUniversity,
              qualification: profile.streamOrCourse,
              yearOrStatus: EDUCATION_STAGE_LABELS[profile.educationStage],
              details: '',
            },
          ],
          confirmedSkills: [...profile.existingSkills],
          projects: [],
          certificationsOrActivities: [],
        };

    setJourney((prev) => ({
      ...prev,
      profile,
      resume: seededResume,
    }));
    setScreen('assessment');
  };

  const handleSelectCareerFromAssessment = (
    careerId: string,
    assessment: AssessmentResult
  ) => {
    const profile = journey.profile!;
    const career = CAREERS_CATALOG.find((c) => c.id === careerId) || CAREERS_CATALOG[0];
    const roadmap = buildDeterministicRoadmap(profile, career);

    setJourney((prev) => ({
      ...prev,
      assessment,
      selectedCareerId: career.id,
      roadmap,
      weeklyPlanTasks:
        prev.weeklyPlanTasks.length > 0
          ? prev.weeklyPlanTasks
          : [
              {
                id: 'wk-init-1',
                title: roadmap.milestones[0]?.steps[0] || `Start ${roadmap.milestones[0]?.title}`,
                dayHint: 'This Week',
                completed: false,
              },
            ],
    }));
    setPrimaryTab('journey');
    setScreen('workspace');
  };

  const handleSwitchCareerInWorkspace = (careerId: string) => {
    if (!journey.profile) return;
    const career = CAREERS_CATALOG.find((c) => c.id === careerId);
    if (!career) return;
    const roadmap = buildDeterministicRoadmap(journey.profile, career);

    setJourney((prev) => ({
      ...prev,
      selectedCareerId: career.id,
      roadmap,
    }));
    setPrimaryTab('journey');
  };

  const handleLaunchTelanganaDemo = () => {
    const demoState = createTelanganaClass10DemoState();
    setJourney(demoState);
    setPrimaryTab('journey');
    setScreen('workspace');
  };

  const handleResetJourney = () => {
    clearJourneyState();
    setJourney(createEmptyJourneyState());
    setPrimaryTab('journey');
    setScreen('landing');
  };

  const handleUpdateRoadmap = (roadmap: CareerRoadmap) => {
    setJourney((prev) => ({ ...prev, roadmap }));
  };

  const handleToggleWeeklyTask = (taskId: string) => {
    setJourney((prev) => ({
      ...prev,
      weeklyPlanTasks: prev.weeklyPlanTasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      ),
    }));
  };

  const handleAddWeeklyTask = (title: string) => {
    setJourney((prev) => ({
      ...prev,
      weeklyPlanTasks: [
        ...prev.weeklyPlanTasks,
        { id: `wt-${Date.now()}`, title, dayHint: 'This Week', completed: false },
      ],
    }));
  };

  const handleAppendAiMessage = (msg: AiGuidanceMessage) => {
    setJourney((prev) => ({
      ...prev,
      aiGuidanceHistory: [...prev.aiGuidanceHistory, msg],
    }));
  };

  const handleAddWeeklyTasksFromAi = (tasks: string[]) => {
    setJourney((prev) => ({
      ...prev,
      weeklyPlanTasks: [
        ...prev.weeklyPlanTasks,
        ...tasks.map((title, idx) => ({
          id: `ai-wt-${Date.now()}-${idx}`,
          title,
          dayHint: 'AI Weekly Focus',
          completed: false,
        })),
      ],
    }));
  };

  return (
    <AppErrorBoundary>
      {screen === 'landing' && (
        <LandingPage
          hasSavedJourney={hasCompleteWorkspace}
          onStartOnboarding={() => setScreen('onboarding')}
          onResumeJourney={() => {
            if (hasCompleteWorkspace) {
              setScreen('workspace');
            } else if (journey.profile) {
              setScreen('assessment');
            } else {
              setScreen('onboarding');
            }
          }}
          onLaunchTelanganaDemo={handleLaunchTelanganaDemo}
        />
      )}

      {screen === 'onboarding' && (
        <OnboardingWizard
          initialProfile={journey.profile}
          onComplete={handleCompleteOnboarding}
          onCancel={() => setScreen(hasCompleteWorkspace ? 'workspace' : 'landing')}
          onLaunchDemo={handleLaunchTelanganaDemo}
        />
      )}

      {screen === 'assessment' && journey.profile && (
        <DiscoveryAssessment
          profile={journey.profile}
          existingAssessment={journey.assessment}
          onSelectCareer={handleSelectCareerFromAssessment}
          onBackToOnboarding={() => setScreen('onboarding')}
        />
      )}

      {screen === 'workspace' && journey.profile && journey.roadmap && journey.selectedCareerId && (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
          {/* Mandatory 3-Item Primary Navigation + 3-Zone Top Bar */}
          <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
              <button
                type="button"
                onClick={() => setScreen('landing')}
                className="font-display text-base sm:text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                RIGHT PATH AI
              </button>

              <nav
                aria-label="Primary Workspace Navigation"
                className="flex items-center gap-3 sm:gap-8 text-xs sm:text-sm font-semibold"
              >
                {(
                  [
                    { id: 'journey', label: 'MY JOURNEY', icon: MapIcon },
                    { id: 'explore', label: 'EXPLORE', icon: Compass },
                    { id: 'profile', label: 'MY PROFILE', icon: User },
                  ] as const
                ).map((item) => {
                  const active = primaryTab === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPrimaryTab(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`inline-flex items-center gap-1.5 py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'border-[#1E3A8A] text-[#1E3A8A]'
                          : 'border-transparent text-slate-600 hover:text-[#0F172A]'
                      }`}
                    >
                      <Icon className="h-4 w-4 hidden sm:inline" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={() => {
                  setAiPrefillPrompt(undefined);
                  setAiDrawerOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Career Guide</span>
                <span className="sm:hidden">Guide</span>
              </button>
            </div>
          </header>

          <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
            {primaryTab === 'journey' && (
              <MyJourneyView
                profile={journey.profile}
                roadmap={journey.roadmap}
                selectedCareerId={journey.selectedCareerId}
                weeklyPlanTasks={journey.weeklyPlanTasks}
                onUpdateRoadmap={handleUpdateRoadmap}
                onToggleWeeklyTask={handleToggleWeeklyTask}
                onAddWeeklyTask={handleAddWeeklyTask}
                onNavigateExplore={(sub) => {
                  setExploreSubTab(sub);
                  setPrimaryTab('explore');
                }}
                onOpenAiGuide={(prefill) => {
                  setAiPrefillPrompt(prefill);
                  setAiDrawerOpen(true);
                }}
              />
            )}

            {primaryTab === 'explore' && (
              <ExploreView
                subTab={exploreSubTab}
                onChangeSubTab={setExploreSubTab}
                journey={journey}
                onSelectCareer={handleSwitchCareerInWorkspace}
                onToggleCompletedResource={(id) =>
                  setJourney((prev) => ({
                    ...prev,
                    completedResourceIds: prev.completedResourceIds.includes(id)
                      ? prev.completedResourceIds.filter((x) => x !== id)
                      : [...prev.completedResourceIds, id],
                  }))
                }
                onSetActiveProjectPlan={(activeProjectPlan) =>
                  setJourney((prev) => ({ ...prev, activeProjectPlan }))
                }
                onUpdateResume={(resume: ResumeData) =>
                  setJourney((prev) => ({ ...prev, resume }))
                }
                onUpdateTracker={(applicationTracker: ApplicationTrackerItem[]) =>
                  setJourney((prev) => ({ ...prev, applicationTracker }))
                }
              />
            )}

            {primaryTab === 'profile' && (
              <MyProfileView
                journey={journey}
                onEditProfile={() => setScreen('onboarding')}
                onRetakeAssessment={() => setScreen('assessment')}
                onLoadTelanganaDemo={handleLaunchTelanganaDemo}
                onResetJourney={handleResetJourney}
              />
            )}
          </main>

          <AiGuideDrawer
            open={aiDrawerOpen}
            initialPrompt={aiPrefillPrompt}
            journey={journey}
            onClose={() => setAiDrawerOpen(false)}
            onAppendMessage={handleAppendAiMessage}
            onAddWeeklyTasks={handleAddWeeklyTasksFromAi}
          />
        </div>
      )}
    </AppErrorBoundary>
  );
}
