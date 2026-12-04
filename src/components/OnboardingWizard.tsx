import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import {
  EDUCATION_STAGE_LABELS,
  INDIAN_STATES_AND_UTS,
  TELANGANA_DISTRICTS,
} from '../data/indianEducation';
import { EducationStage, StudentProfile } from '../types/career';

interface OnboardingWizardProps {
  initialProfile: StudentProfile | null;
  onComplete: (profile: StudentProfile) => void;
  onCancel: () => void;
  onLaunchDemo: () => void;
}

const SIMPLE_SUBJECTS = [
  'Mathematics',
  'Physics & Chemistry',
  'Biology',
  'Computer / Coding',
  'Commerce & Economics',
  'Arts, Civics & Languages',
];

const SIMPLE_INTERESTS = [
  'Software & AI',
  'Data & Analytics',
  'Electronics & Robotics / EV',
  'Healthcare & Biotech',
  'Finance & Business',
  'Law & Public Policy',
  'Design & Teaching',
  'Solar & Agriculture Tech',
];

const SIMPLE_SKILLS = [
  'Basic Computer Use',
  'Spreadsheets / Maths',
  'Coding Basics (Python / HTML)',
  'Writing & Speaking',
  'Lab / Workshop Skills',
];

export function OnboardingWizard({
  initialProfile,
  onComplete,
  onCancel,
  onLaunchDemo,
}: OnboardingWizardProps) {
  const [step, setStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');

  const [displayName, setDisplayName] = useState(initialProfile?.displayName ?? '');
  const [educationStage, setEducationStage] = useState<EducationStage>(
    initialProfile?.educationStage ?? 'class_10_completed'
  );
  const [state, setState] = useState(initialProfile?.state ?? 'Telangana');
  const [district, setDistrict] = useState(initialProfile?.district ?? 'Hyderabad');
  const [city, setCity] = useState(initialProfile?.city ?? '');
  const [willingToRelocate, setWillingToRelocate] = useState<boolean>(
    initialProfile?.willingToRelocate ?? false
  );

  const [boardOrUniversity, setBoardOrUniversity] = useState(
    initialProfile?.boardOrUniversity ?? ''
  );
  const [streamOrCourse, setStreamOrCourse] = useState(initialProfile?.streamOrCourse ?? '');
  const [collegeYear, setCollegeYear] = useState(initialProfile?.collegeYear ?? '');

  const [favoriteSubjects, setFavoriteSubjects] = useState<string[]>(
    initialProfile?.favoriteSubjects ?? []
  );
  const [careerInterests, setCareerInterests] = useState<string[]>(
    initialProfile?.careerInterests ?? []
  );
  const [workingStyle, setWorkingStyle] = useState<StudentProfile['workingStyle']>(
    initialProfile?.workingStyle ?? 'analytical'
  );
  const [existingSkills, setExistingSkills] = useState<string[]>(
    initialProfile?.existingSkills ?? []
  );

  const [budgetBand, setBudgetBand] = useState<StudentProfile['budgetBand']>(
    initialProfile?.budgetBand ?? 'government_low_fee'
  );
  const [learningMode, setLearningMode] = useState<StudentProfile['learningMode']>(
    initialProfile?.learningMode ?? 'hybrid'
  );
  const [languagePreference, setLanguagePreference] = useState(
    initialProfile?.languagePreference ?? 'English'
  );

  const totalSteps = 5;

  const toggleItem = (list: string[], setter: (next: string[]) => void, item: string) => {
    if (list.includes(item)) {
      setter(list.filter((x) => x !== item));
    } else {
      setter([...list, item]);
    }
  };

  const handleNext = () => {
    setErrorMsg('');
    if (step === 2 && !district.trim()) {
      setErrorMsg('Please select or enter your district.');
      return;
    }
    if (step === 3) {
      const needsStream =
        educationStage === 'inter_studying' ||
        educationStage === 'inter_completed' ||
        educationStage === 'diploma_studying' ||
        educationStage === 'ug_studying' ||
        educationStage === 'final_year' ||
        educationStage === 'graduated';
      if (needsStream && !streamOrCourse.trim()) {
        setErrorMsg('Please select or enter your stream or degree.');
        return;
      }
    }
    if (step < totalSteps) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      submitProfile();
    }
  };

  const submitProfile = () => {
    const profile: StudentProfile = {
      id: initialProfile?.id ?? `student-${Date.now()}`,
      displayName: displayName.trim() || 'Student',
      educationStage,
      state,
      district: district.trim() || 'District not specified',
      city: city.trim() || undefined,
      preferredLocation: willingToRelocate ? 'anywhere_in_india' : 'within_state',
      willingToRelocate,
      boardOrUniversity:
        boardOrUniversity.trim() ||
        (state === 'Telangana' && (educationStage === 'class_10_studying' || educationStage === 'class_10_completed')
          ? 'Telangana SSC / Recognized Board'
          : 'Recognized Indian Board / University'),
      streamOrCourse:
        streamOrCourse.trim() ||
        (educationStage === 'class_10_studying' || educationStage === 'class_10_completed'
          ? 'Class 10 General Subjects'
          : 'General'),
      subjects: favoriteSubjects,
      collegeYear: collegeYear.trim() || undefined,
      favoriteSubjects,
      enjoyedActivities: [],
      careerInterests,
      workingStyle,
      existingSkills,
      areasToExplore: careerInterests.slice(0, 3),
      budgetBand,
      institutionPreference: budgetBand === 'government_low_fee' ? 'government' : 'either',
      learningMode,
      languagePreference,
      careerPriorities: [
        budgetBand === 'government_low_fee'
          ? 'Affordable government colleges & scholarships'
          : 'Keep strong career options open',
      ],
      isDemoProfile: false,
      updatedAt: new Date().toISOString(),
    };
    onComplete(profile);
  };

  const isClass10 =
    educationStage === 'class_10_studying' || educationStage === 'class_10_completed';
  const isInter =
    educationStage === 'inter_studying' || educationStage === 'inter_completed';
  const isCollegeOrDiploma =
    educationStage === 'diploma_studying' ||
    educationStage === 'ug_studying' ||
    educationStage === 'final_year' ||
    educationStage === 'graduated';

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F172A] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Home</span>
          </button>

          <span className="font-mono-tabular text-xs font-medium text-slate-600">
            Step {step} of {totalSteps}
          </span>

          <button
            type="button"
            onClick={onLaunchDemo}
            className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer whitespace-nowrap"
          >
            Try Telangana Demo
          </button>
        </div>
      </header>

      <div
        className="w-full bg-slate-200 h-1.5"
        role="progressbar"
        aria-valuenow={step}
        aria-valuemin={1}
        aria-valuemax={totalSteps}
      >
        <div
          className="bg-[#1E3A8A] h-1.5 transition-all duration-300"
          style={{ width: `${(step / totalSteps) * 100}%` }}
        />
      </div>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
          {errorMsg && (
            <div
              role="alert"
              className="mb-6 p-3.5 rounded-lg border border-amber-300 bg-amber-50 text-sm text-amber-900"
            >
              {errorMsg}
            </div>
          )}

          {step === 1 && (
            <div>
              <p className="text-xs font-medium text-[#0F766E] mb-1.5">Step 1 · Education Stage</p>
              <h1 className="font-display text-2xl font-bold text-[#0F172A] text-balance">
                Where are you in your studies right now?
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                We adapt every recommendation to your exact stage.
              </p>

              <div className="mt-5">
                <label htmlFor="student-first-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Your first name (optional)
                </label>
                <input
                  id="student-first-name"
                  type="text"
                  maxLength={40}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Karthik or Priya"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup" aria-label="Education Stage">
                {(Object.keys(EDUCATION_STAGE_LABELS) as EducationStage[]).map((stageKey) => {
                  const selected = educationStage === stageKey;
                  return (
                    <button
                      key={stageKey}
                      type="button"
                      onClick={() => setEducationStage(stageKey)}
                      className={`text-left px-4 py-3 rounded-lg border transition-colors flex items-center justify-between gap-2 cursor-pointer min-h-[48px] ${
                        selected
                          ? 'border-[#1E3A8A] bg-blue-50/70 text-[#0F172A] font-medium'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <span className="text-sm leading-snug">{EDUCATION_STAGE_LABELS[stageKey]}</span>
                      {selected && <Check className="h-4 w-4 text-[#1E3A8A] shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <p className="text-xs font-medium text-[#0F766E] mb-1.5">Step 2 · Location</p>
              <h1 className="font-display text-2xl font-bold text-[#0F172A] text-balance">
                Which state and district are you from?
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Used to match regional exams, colleges, and state scholarships.
              </p>

              <div className="mt-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="state-select" className="block text-sm font-medium text-slate-700 mb-1.5">
                      State / UT
                    </label>
                    <select
                      id="state-select"
                      value={state}
                      onChange={(e) => {
                        const nextState = e.target.value;
                        setState(nextState);
                        setDistrict(nextState === 'Telangana' ? 'Hyderabad' : '');
                      }}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#1E3A8A] focus:outline-none"
                    >
                      {INDIAN_STATES_AND_UTS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="district-input" className="block text-sm font-medium text-slate-700 mb-1.5">
                      District
                    </label>
                    {state === 'Telangana' ? (
                      <select
                        id="district-input"
                        value={TELANGANA_DISTRICTS.includes(district) ? district : 'Other District in Telangana'}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#1E3A8A] focus:outline-none"
                      >
                        {TELANGANA_DISTRICTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id="district-input"
                        type="text"
                        maxLength={60}
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        placeholder="e.g. Pune, Bengaluru"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-[#1E3A8A] focus:outline-none"
                      />
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="city-input" className="block text-sm font-medium text-slate-700 mb-1.5">
                    City or town (optional)
                  </label>
                  <input
                    id="city-input"
                    type="text"
                    maxLength={60}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Warangal, Secunderabad"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-[#1E3A8A] focus:outline-none"
                  />
                </div>

                <label className="flex items-center gap-2.5 pt-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={willingToRelocate}
                    onChange={(e) => setWillingToRelocate(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#1E3A8A]"
                  />
                  <span>I am open to studying or working in another city if needed</span>
                </label>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <p className="text-xs font-medium text-[#0F766E] mb-1.5">Step 3 · Academic Background</p>
              <h1 className="font-display text-2xl font-bold text-[#0F172A] text-balance">
                {isClass10
                  ? 'Which school board are you studying under?'
                  : isInter
                    ? 'What is your Intermediate / Class 12 stream?'
                    : 'What course or degree are you pursuing?'}
              </h1>

              <div className="mt-6 space-y-5">
                {!isClass10 && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      {isInter ? 'Select your stream' : 'Your degree or branch'}
                    </label>
                    {isInter ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {['MPC', 'BiPC', 'MEC', 'CEC', 'Arts / Humanities', 'Vocational'].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setStreamOrCourse(s)}
                            className={`px-3.5 py-2.5 text-sm rounded-lg border text-left cursor-pointer ${
                              streamOrCourse === s
                                ? 'border-[#1E3A8A] bg-blue-50/70 font-medium text-[#0F172A]'
                                : 'border-slate-200 text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <input
                        type="text"
                        maxLength={80}
                        value={streamOrCourse}
                        onChange={(e) => setStreamOrCourse(e.target.value)}
                        placeholder="e.g. B.Tech CSE, B.Sc Data Science, BCA, B.Com, Diploma ECE"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-[#1E3A8A] focus:outline-none"
                      />
                    )}
                  </div>
                )}

                <div>
                  <label htmlFor="board-input" className="block text-sm font-medium text-slate-700 mb-1.5">
                    {isCollegeOrDiploma ? 'University / Board (optional)' : 'School Board (optional)'}
                  </label>
                  <input
                    id="board-input"
                    type="text"
                    maxLength={80}
                    value={boardOrUniversity}
                    onChange={(e) => setBoardOrUniversity(e.target.value)}
                    placeholder={
                      isClass10
                        ? state === 'Telangana'
                          ? 'e.g. Telangana SSC, CBSE, ICSE'
                          : 'e.g. State Board, CBSE, ICSE'
                        : isInter
                          ? 'e.g. TGBIE, CBSE, ISC'
                          : 'e.g. JNTUH, Osmania University, SBTET'
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:border-[#1E3A8A] focus:outline-none"
                  />
                </div>

                {isCollegeOrDiploma && educationStage !== 'graduated' && (
                  <div>
                    <label htmlFor="college-year" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Current Year (optional)
                    </label>
                    <select
                      id="college-year"
                      value={collegeYear}
                      onChange={(e) => setCollegeYear(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#1E3A8A] focus:outline-none"
                    >
                      <option value="">Select year</option>
                      <option value="1st Year">1st Year</option>
                      <option value="2nd Year">2nd Year</option>
                      <option value="3rd Year">3rd Year</option>
                      <option value="4th / Final Year">4th / Final Year</option>
                    </select>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <div className="flex items-center justify-between gap-4 mb-1.5">
                <p className="text-xs font-medium text-[#0F766E]">Step 4 · Interests &amp; Skills</p>
                <button
                  type="button"
                  onClick={() => setStep(5)}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 underline cursor-pointer"
                >
                  Skip
                </button>
              </div>
              <h1 className="font-display text-2xl font-bold text-[#0F172A] text-balance">
                What do you enjoy learning or building?
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Pick a few options—no pressure if you are still unsure.
              </p>

              <div className="mt-6 space-y-6">
                <div>
                  <p className="text-sm font-medium text-slate-800 mb-2">Subjects you like</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {SIMPLE_SUBJECTS.map((subj) => {
                      const active = favoriteSubjects.includes(subj);
                      return (
                        <button
                          key={subj}
                          type="button"
                          onClick={() => toggleItem(favoriteSubjects, setFavoriteSubjects, subj)}
                          className={`px-3 py-2 text-xs sm:text-sm rounded-lg border text-left cursor-pointer ${
                            active
                              ? 'border-[#1E3A8A] bg-blue-50 text-[#1E3A8A] font-medium'
                              : 'border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {subj}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-800 mb-2">Areas you are curious about</p>
                  <div className="grid grid-cols-2 gap-2">
                    {SIMPLE_INTERESTS.map((intr) => {
                      const active = careerInterests.includes(intr);
                      return (
                        <button
                          key={intr}
                          type="button"
                          onClick={() => toggleItem(careerInterests, setCareerInterests, intr)}
                          className={`px-3 py-2 text-xs sm:text-sm rounded-lg border text-left cursor-pointer ${
                            active
                              ? 'border-[#0F766E] bg-teal-50 text-[#0F766E] font-medium'
                              : 'border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {intr}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-800 mb-2">How you prefer to work</p>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'analytical', label: 'Solving logical problems' },
                      { id: 'hands_on', label: 'Building or fixing things' },
                      { id: 'creative', label: 'Designing & creating' },
                      { id: 'people_oriented', label: 'Helping & guiding people' },
                    ].map((ws) => (
                      <button
                        key={ws.id}
                        type="button"
                        onClick={() => setWorkingStyle(ws.id as StudentProfile['workingStyle'])}
                        className={`px-3 py-2 text-xs sm:text-sm rounded-lg border text-left cursor-pointer ${
                          workingStyle === ws.id
                            ? 'border-[#1E3A8A] bg-blue-50/70 font-medium text-[#0F172A]'
                            : 'border-slate-200 text-slate-700'
                        }`}
                      >
                        {ws.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-800 mb-2">Existing skills (optional)</p>
                  <div className="flex flex-wrap gap-2">
                    {SIMPLE_SKILLS.map((sk) => {
                      const active = existingSkills.includes(sk);
                      return (
                        <button
                          key={sk}
                          type="button"
                          onClick={() => toggleItem(existingSkills, setExistingSkills, sk)}
                          className={`px-3 py-1.5 text-xs rounded-lg border cursor-pointer ${
                            active
                              ? 'border-[#1E3A8A] bg-blue-50 text-[#1E3A8A] font-medium'
                              : 'border-slate-200 text-slate-700'
                          }`}
                        >
                          {sk}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div>
              <div className="flex items-center justify-between gap-4 mb-1.5">
                <p className="text-xs font-medium text-[#0F766E]">Step 5 · Practical Fit (Optional)</p>
                <button
                  type="button"
                  onClick={submitProfile}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 underline cursor-pointer"
                >
                  Skip &amp; Continue
                </button>
              </div>
              <h1 className="font-display text-2xl font-bold text-[#0F172A] text-balance">
                Your practical preferences
              </h1>

              <div className="mt-6 space-y-5">
                <div>
                  <label htmlFor="budget-select" className="block text-sm font-medium text-slate-700 mb-1.5">
                    College &amp; fee preference
                  </label>
                  <select
                    id="budget-select"
                    value={budgetBand}
                    onChange={(e) => setBudgetBand(e.target.value as StudentProfile['budgetBand'])}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#1E3A8A] focus:outline-none"
                  >
                    <option value="government_low_fee">Prioritize government colleges &amp; scholarships</option>
                    <option value="moderate_aided">Moderate / state-counselling fee range</option>
                    <option value="flexible">Open to both government and private</option>
                  </select>
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-700 mb-2">Preferred learning format</p>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { id: 'online', label: 'Online' },
                      { id: 'offline', label: 'In-person' },
                      { id: 'hybrid', label: 'Both' },
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setLearningMode(mode.id as StudentProfile['learningMode'])}
                        className={`px-3 py-2.5 text-sm rounded-lg border cursor-pointer ${
                          learningMode === mode.id
                            ? 'border-[#1E3A8A] bg-blue-50/70 font-medium text-[#0F172A]'
                            : 'border-slate-200 text-slate-700'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="lang-pref" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Comfortable language
                  </label>
                  <select
                    id="lang-pref"
                    value={languagePreference}
                    onChange={(e) => setLanguagePreference(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:border-[#1E3A8A] focus:outline-none"
                  >
                    <option value="English">English</option>
                    <option value="English + Telugu support">English + Telugu support</option>
                    <option value="English + Hindi support">English + Hindi support</option>
                    <option value="Regional + English support">Regional + English support</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => {
                setErrorMsg('');
                if (step === 1) onCancel();
                else setStep(step - 1);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer min-h-[44px]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] cursor-pointer min-h-[44px]"
            >
              <span>{step === totalSteps ? 'Start Discovery Quiz' : 'Continue'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
