export type EducationStage =
  | 'class_10_studying'
  | 'class_10_completed'
  | 'inter_studying'
  | 'inter_completed'
  | 'diploma_studying'
  | 'ug_studying'
  | 'final_year'
  | 'graduated';

export type VerificationStatus =
  | 'OFFICIAL SOURCE'
  | 'VERIFIED INFORMATION'
  | 'INDICATIVE ESTIMATE'
  | 'DEMO DATA'
  | 'NEEDS VERIFICATION';

export interface SourceAttribution {
  sourceName: string;
  sourceUrl: string;
  lastCheckedDate: string;
  verificationStatus: VerificationStatus;
  academicYear?: string;
}

export interface StudentProfile {
  id: string;
  displayName: string;
  educationStage: EducationStage;
  state: string;
  district: string;
  city?: string;
  preferredLocation: 'home_district' | 'within_state' | 'anywhere_in_india' | 'online_flexible';
  willingToRelocate: boolean;
  boardOrUniversity: string;
  streamOrCourse: string;
  subjects: string[];
  collegeYear?: string;
  academicPerformanceBand?: string;
  favoriteSubjects: string[];
  enjoyedActivities: string[];
  careerInterests: string[];
  workingStyle: 'analytical' | 'hands_on' | 'creative' | 'people_oriented' | 'structured';
  existingSkills: string[];
  areasToExplore: string[];
  budgetBand: 'government_low_fee' | 'moderate_aided' | 'flexible' | 'prefer_not_to_say';
  institutionPreference: 'government' | 'private' | 'either';
  learningMode: 'online' | 'offline' | 'hybrid';
  languagePreference: string;
  relocationNote?: string;
  careerPriorities: string[];
  isDemoProfile: boolean;
  updatedAt: string;
}

export interface AssessmentQuestion {
  id: string;
  dimension: 'interest' | 'logical' | 'numerical' | 'verbal' | 'problem_solving';
  prompt: string;
  helperText?: string;
  options: {
    id: string;
    label: string;
    traitTags: string[];
    isCorrectReasoning?: boolean;
  }[];
}

export interface AssessmentResult {
  completedAt: string;
  answers: Record<string, string>;
  interestsIdentified: string[];
  demonstratedStrengths: {
    area: string;
    observation: string;
    level: 'Strong Foundation' | 'Developing' | 'Early Stage';
  }[];
  areasToImprove: string[];
  recommendedCareerIds: string[];
  recommendationReasons: Record<
    string,
    {
      whySuggested: string;
      matchedInterests: string[];
      eligibilityNote: string;
      nextImmediateAction: string;
    }
  >;
  explanationSummary: string;
  disclaimerNote: string;
}

export interface After10Pathway {
  id: string;
  code: string;
  title: string;
  coreSubjects: string[];
  stateNotes: string;
  summary: string;
  leadsToDegrees: string[];
  careerIds: string[];
  misconceptionNote: string;
  source: SourceAttribution;
}

export interface After12Degree {
  id: string;
  title: string;
  duration: string;
  requiredSubjects: string[];
  eligibleStreams: string[];
  commonEntrances: string[];
  careerIds: string[];
  eligibilityWarning: string;
  source: SourceAttribution;
}

export interface CareerDirection {
  id: string;
  title: string;
  category: 'Technology & AI' | 'Core Engineering & Mobility' | 'Healthcare & Life Sciences' | 'Business, Finance & Law' | 'Design & Education' | 'CleanTech & AgriTech';
  shortSummary: string;
  whatProfessionalsDo: string[];
  requiredQualifications: string[];
  eligibleClass10Pathways: string[];
  eligibleClass12Streams: string[];
  entranceExams: string[];
  relevantDegrees: string[];
  coreSkills: string[];
  entryLevelRoles: string[];
  alternativeRoutes: string[];
  furtherStudyOptions: string[];
  workSectors: string[];
  indianHubs: string[];
  costAndOutcomeNote: string;
  source: SourceAttribution;
}

export interface StateAdmissionItem {
  id: string;
  name: string;
  authority: string;
  applicableStudents: string;
  requiredSubjects: string;
  eligibilityConditions: string;
  applicationProcedure: string;
  academicYearNote: string;
  officialUrl: string;
  lastVerifiedDate: string;
  verificationStatus: VerificationStatus;
  type: 'Entrance Exam' | 'Centralized Admission' | 'Scholarship' | 'Polytechnic / Diploma';
}

export interface StateGuidanceData {
  stateName: string;
  coverageLevel: 'Full Regional Guide' | 'Core State Guide' | 'National + State Portal Template';
  higherEdAuthority: string;
  higherEdPortalUrl: string;
  admissions: StateAdmissionItem[];
  regionalHubs: string[];
  localGuidanceNote: string;
}

export interface LearningResource {
  id: string;
  careerCategories: string[];
  stageBand: 'school' | 'college' | 'all';
  sequenceOrder: number;
  phaseLabel: 'Learn this first' | 'Complete this practice task' | 'Learn this next';
  skillName: string;
  whyNeeded: string;
  currentLevel: 'Beginner' | 'Intermediate' | 'Applied';
  prerequisites: string[];
  title: string;
  provider: string;
  url: string;
  costStatus: 'Free (Government / Open)' | 'Free Audit / Paid Certificate' | 'Free Documentation';
  estimatedHours: string;
  practicalExercise: string;
  sourceStatus: VerificationStatus;
}

export interface ProjectTemplate {
  id: string;
  title: string;
  careerIds: string[];
  difficulty: 'Starter (Class 10–12)' | 'Intermediate (Diploma / Early UG)' | 'Applied (Final Year / Graduate)';
  problemSolved: string;
  prerequisites: string[];
  technologies: string[];
  expectedResult: string;
  steps: string[];
  testingRequirements: string[];
  documentationGuide: string[];
}

export interface OfficialOpportunityPortal {
  id: string;
  name: string;
  authority: string;
  category: 'Internships' | 'Jobs & Careers' | 'Apprenticeships' | 'Scholarships' | 'Hackathons & Innovation';
  eligibleStages: EducationStage[];
  description: string;
  portalUrl: string;
  verificationStatus: VerificationStatus;
  lastCheckedDate: string;
}

export interface SampleOpportunityRecord {
  id: string;
  title: string;
  organization: string;
  category: 'Internship' | 'Apprenticeship' | 'Hackathon' | 'Scholarship' | 'Entry-Level Role' | 'Workshop';
  mode: 'Remote' | 'Hybrid' | 'On-site';
  state: string;
  districtOrCity: string;
  eligibleStages: EducationStage[];
  requiredQualification: string;
  skills: string[];
  description: string;
  stipendOrSupportNote: string;
  deadlineNote: string;
  officialPortalName: string;
  officialPortalUrl: string;
  verificationStatus: 'DEMO DATA';
}

export interface RoadmapMilestone {
  id: string;
  order: number;
  title: string;
  description: string;
  whyItMatters: string;
  steps: string[];
  completedStepIndices: number[];
  resourceLinks: { label: string; url: string }[];
  prerequisites: string[];
  estimatedTimeframe: string;
  status: 'not_started' | 'in_progress' | 'completed' | 'postponed';
  nextMilestoneHint: string;
  actionRoute?: { tab: 'journey' | 'explore'; subTab?: 'careers' | 'learn' | 'opportunities'; label: string };
}

export interface CareerRoadmap {
  careerId: string;
  careerTitle: string;
  generatedForStage: EducationStage;
  generatedAt: string;
  sourceMode: 'deterministic' | 'ai_personalized';
  milestones: RoadmapMilestone[];
}

export interface ResumeData {
  fullName: string;
  headline: string;
  cityState: string;
  emailOrContactNote: string;
  objective: string;
  educationEntries: {
    id: string;
    institution: string;
    qualification: string;
    yearOrStatus: string;
    details: string;
  }[];
  confirmedSkills: string[];
  projects: {
    id: string;
    title: string;
    summary: string;
    toolsUsed: string;
  }[];
  certificationsOrActivities: string[];
}

export interface ApplicationTrackerItem {
  id: string;
  title: string;
  organizationOrPortal: string;
  category: string;
  targetUrl: string;
  status: 'Exploring' | 'Preparing' | 'Applied on Official Site' | 'Interview / Review' | 'Completed';
  notes: string;
  updatedAt: string;
}

export interface AiGuidanceMessage {
  id: string;
  role: 'student' | 'guide';
  content: string;
  recommendedAction?: string;
  reason?: string;
  resourceUrl?: string;
  resourceLabel?: string;
  createdAt: string;
}

export interface AppJourneyState {
  profile: StudentProfile | null;
  assessment: AssessmentResult | null;
  selectedCareerId: string | null;
  comparedCareerIds: string[];
  roadmap: CareerRoadmap | null;
  completedResourceIds: string[];
  weeklyPlanTasks: { id: string; title: string; dayHint: string; completed: boolean }[];
  activeProjectPlan: {
    projectId: string;
    projectTitle: string;
    tasks: { id: string; text: string; completed: boolean }[];
  } | null;
  resume: ResumeData;
  applicationTracker: ApplicationTrackerItem[];
  aiGuidanceHistory: AiGuidanceMessage[];
  lastUpdatedAt: string;
}
