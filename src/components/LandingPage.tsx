import { ArrowRight, Compass, CheckCircle2, ShieldCheck } from 'lucide-react';
import { SafeExternalLink } from './SafeExternalLink';

interface LandingPageProps {
  hasSavedJourney: boolean;
  onStartOnboarding: () => void;
  onResumeJourney: () => void;
  onLaunchTelanganaDemo: () => void;
}

export function LandingPage({
  hasSavedJourney,
  onStartOnboarding,
  onResumeJourney,
  onLaunchTelanganaDemo,
}: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="w-full border-b border-slate-200 bg-white/95 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
          >
            RIGHT PATH AI
          </a>

          <nav
            aria-label="Homepage Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#how-it-works"
              className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#pathways"
              className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Indian Pathways
            </a>
            <button
              type="button"
              onClick={onLaunchTelanganaDemo}
              className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Telangana Demo
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {hasSavedJourney ? (
              <button
                type="button"
                onClick={onResumeJourney}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Continue My Journey
              </button>
            ) : (
              <button
                type="button"
                onClick={onStartOnboarding}
                className="px-4 py-2 text-sm font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Find My Career Path
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-sm font-medium text-[#0F766E] mb-3">
                Your Personal Career Guide
              </p>

              <h1
                className="font-display font-bold tracking-tight text-[#0F172A] text-balance leading-[1.12]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)' }}
              >
                Not sure what to do next?
              </h1>

              <p className="mt-3 font-display text-xl sm:text-2xl font-semibold text-slate-700 text-balance">
                Let&apos;s find your right path.
              </p>

              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Discover the right career, learn useful skills and find real opportunities — one step at a time.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onStartOnboarding}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-base font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] transition-colors shadow-sm cursor-pointer min-h-[44px]"
                >
                  <span>Find My Career Path</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>

                {hasSavedJourney && (
                  <button
                    type="button"
                    onClick={onResumeJourney}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#0F172A] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer min-h-[44px]"
                  >
                    Resume Saved Journey
                  </button>
                )}
              </div>

              <p className="mt-4 text-sm text-slate-600">
                For students after Class 10, Intermediate, college and graduation.
              </p>

              <div className="mt-6 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <button
                  type="button"
                  onClick={onLaunchTelanganaDemo}
                  className="font-medium text-[#0F766E] hover:text-[#115E59] hover:underline underline-offset-4 cursor-pointer"
                >
                  Try the Telangana Class 10 Live Demo →
                </button>
                <span className="text-slate-400 hidden sm:inline" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-600">
                  Verified Indian pathways &amp; official portals
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 relative">
                <img
                  src="/src/assets/images/hero_student_clarity_1796376153815.jpg"
                  alt="An Indian student calmly studying with a notebook and laptop beside a sunlit library window"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Section 1: How Your Journey Unfolds (Calm 3-step sequence) */}
        <section
          id="how-it-works"
          className="bg-white border-y border-slate-200 py-16 lg:py-20"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5">
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-video">
                  <img
                    src="/src/assets/images/editorial_career_desk_1796376152295.jpg"
                    alt="Minimalist study desk with compass, notebook, and tablet symbolizing clear career planning"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-7">
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] text-balance">
                  Clarity first. One practical step at a time.
                </h2>
                <p className="mt-3 text-slate-600 leading-relaxed max-w-2xl">
                  Instead of overwhelming you with dozens of confusing charts or job links before you are ready, RIGHT PATH AI adapts to your exact education stage.
                </p>

                <div className="mt-8 space-y-6">
                  <div className="flex gap-4">
                    <span className="font-mono-tabular text-sm font-semibold text-[#1E3A8A] pt-0.5 shrink-0">
                      01.
                    </span>
                    <div>
                      <h3 className="font-display font-semibold text-base text-[#0F172A]">
                        Understand where you stand today
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                        Answer one question at a time about your class or degree, state, subjects, and genuine interests—plus a short reasoning &amp; interest check.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <span className="font-mono-tabular text-sm font-semibold text-[#1E3A8A] pt-0.5 shrink-0">
                      02.
                    </span>
                    <div>
                      <h3 className="font-display font-semibold text-base text-[#0F172A]">
                        Compare realistic Indian pathways
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                        See 2–3 clear directions with real subject eligibility (MPC, BiPC, MEC, CEC, Polytechnic, Degree), backup routes, and state counselling authorities.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <span className="font-mono-tabular text-sm font-semibold text-[#1E3A8A] pt-0.5 shrink-0">
                      03.
                    </span>
                    <div>
                      <h3 className="font-display font-semibold text-base text-[#0F172A]">
                        Follow one clear next step forward
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                        Your Journey highlights what to learn first, which practice task or project to build, and official government portals for scholarships, internships, and jobs.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Built for Indian Education & Trustworthy Sources */}
        <section id="pathways" className="py-16 lg:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] text-balance">
                Built around Indian boards, degrees, and official portals
              </h2>
              <p className="mt-3 text-slate-600 leading-relaxed">
                Every stream, entrance pathway, learning link, and scholarship portal traces back to recognized Indian public authorities—with full Telangana coverage and support across all states.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <Compass className="h-5 w-5 text-[#1E3A8A] mb-3" aria-hidden="true" />
                <h3 className="font-display font-semibold text-base text-[#0F172A]">
                  After Class 10 &amp; Intermediate
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Honest guidance across MPC, BiPC, MEC, CEC, Humanities, Polytechnic (POLYCET), ITI, B.Tech, B.Sc, BCA, B.Com, Allied Health, and Law without forced stereotypes.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <CheckCircle2 className="h-5 w-5 text-[#0F766E] mb-3" aria-hidden="true" />
                <h3 className="font-display font-semibold text-base text-[#0F172A]">
                  Verified Learning &amp; Projects
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Direct links to SWAYAM, NPTEL, DIKSHA, NCERT, and official technical docs arranged in strict learning order, paired with practical GitHub-ready projects.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <ShieldCheck className="h-5 w-5 text-[#1E3A8A] mb-3" aria-hidden="true" />
                <h3 className="font-display font-semibold text-base text-[#0F172A]">
                  Zero Fabricated Vacancies
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Direct official portal links to National Career Service, AICTE Internships, Apprenticeship India, National Scholarship Portal, and Telangana ePASS.
                </p>
              </div>
            </div>

            <div className="mt-10 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#0F172A]">
                  Want to see how a confused Class 10 student in Telangana uses this?
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Launch the interactive demonstration mode with a sample Telangana SSC graduate exploring MPC vs Polytechnic, scholarships, and their first project.
                </p>
              </div>
              <button
                type="button"
                onClick={onLaunchTelanganaDemo}
                className="px-5 py-2.5 text-sm font-semibold text-[#0F766E] bg-[#F0FDFA] border border-[#99F6E4] rounded-lg hover:bg-[#CCFBF1] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                Open Telangana Demo
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <span className="font-display font-semibold text-slate-800">RIGHT PATH AI 2.0</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Find your direction. Build your skills. Create your future.</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <SafeExternalLink href="https://ncert.nic.in/" className="inline-flex items-center gap-1 hover:text-slate-800">
              NCERT
            </SafeExternalLink>
            <SafeExternalLink href="https://nta.ac.in/" className="inline-flex items-center gap-1 hover:text-slate-800">
              NTA
            </SafeExternalLink>
            <SafeExternalLink href="https://swayam.gov.in/" className="inline-flex items-center gap-1 hover:text-slate-800">
              SWAYAM
            </SafeExternalLink>
            <SafeExternalLink href="https://www.ncs.gov.in/" className="inline-flex items-center gap-1 hover:text-slate-800">
              NCS
            </SafeExternalLink>
            <SafeExternalLink href="https://scholarships.gov.in/" className="inline-flex items-center gap-1 hover:text-slate-800">
              NSP
            </SafeExternalLink>
          </div>
        </div>
      </footer>
    </div>
  );
}
