import { useState } from 'react';
import { Download, RefreshCw, RotateCcw, UserCheck } from 'lucide-react';
import { CAREERS_CATALOG } from '../data/careersCatalog';
import { EDUCATION_STAGE_LABELS } from '../data/indianEducation';
import { AppJourneyState } from '../types/career';

interface MyProfileViewProps {
  journey: AppJourneyState;
  onEditProfile: () => void;
  onRetakeAssessment: () => void;
  onLoadTelanganaDemo: () => void;
  onResetJourney: () => void;
}

export function MyProfileView({
  journey,
  onEditProfile,
  onRetakeAssessment,
  onLoadTelanganaDemo,
  onResetJourney,
}: MyProfileViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const profile = journey.profile!;
  const career = CAREERS_CATALOG.find((c) => c.id === journey.selectedCareerId);

  const exportProfileJson = () => {
    const blob = new Blob([JSON.stringify(journey, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `right-path-ai-journey-${profile.state.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0F172A]">My Profile</h1>
          <p className="text-sm text-slate-600">
            Review or update your education details, preferences, and saved career journey.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onEditProfile}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#1E40AF] cursor-pointer"
          >
            Edit Profile
          </button>
          <button
            type="button"
            onClick={onRetakeAssessment}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Retake Discovery
          </button>
        </div>
      </div>

      {/* Honest Persistence Disclosure */}
      <div className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-slate-700">
        <div>
          <span className="font-semibold text-[#0F172A]">Storage Mode: </span>
          Saved locally in your browser (demo-mode persistence across refreshes; no cloud account required).
        </div>
        <button
          type="button"
          onClick={exportProfileJson}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 shrink-0 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Export Backup JSON</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-[#0F172A]">
            Education &amp; Location
          </h2>
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Student Name</dt>
              <dd className="font-medium text-slate-900">{profile.displayName}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Education Stage</dt>
              <dd className="font-medium text-slate-900">
                {EDUCATION_STAGE_LABELS[profile.educationStage]}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Location</dt>
              <dd className="font-medium text-slate-900">
                {profile.city ? `${profile.city}, ` : ''}
                {profile.district}, {profile.state}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Board / Stream / Course</dt>
              <dd className="font-medium text-slate-900">
                {profile.boardOrUniversity} · {profile.streamOrCourse}
              </dd>
            </div>
          </dl>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-[#0F172A]">
            Interests, Skills &amp; Goal
          </h2>
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Selected Career Goal</dt>
              <dd className="font-semibold text-[#1E3A8A]">
                {career ? career.title : 'Not selected yet'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Favorite Subjects</dt>
              <dd className="text-slate-800">
                {profile.favoriteSubjects.length > 0
                  ? profile.favoriteSubjects.join(', ')
                  : 'None listed'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Existing Skills</dt>
              <dd className="text-slate-800">
                {profile.existingSkills.length > 0
                  ? profile.existingSkills.join(', ')
                  : 'Starting fresh'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Preferences</dt>
              <dd className="text-slate-800">
                {profile.institutionPreference} institutions · {profile.learningMode} learning ·{' '}
                {profile.languagePreference}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Demo & Safe Reset Controls */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-[#0F172A]">
            Demo Mode &amp; Journey Controls
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Switch to the Telangana Class 10 demonstration journey or safely clear local progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onLoadTelanganaDemo}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F766E] bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 cursor-pointer"
          >
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Load Telangana Class 10 Demo</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Demo / Journey</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetJourney();
                }}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Confirm Reset</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
