import { CAREERS_CATALOG } from '../data/careersCatalog';
import { ASSESSMENT_QUESTIONS } from '../data/assessmentQuestions';
import { EDUCATION_STAGE_LABELS } from '../data/indianEducation';
import {
  AppJourneyState,
  AssessmentResult,
  CareerDirection,
  CareerRoadmap,
  EducationStage,
  RoadmapMilestone,
  StudentProfile,
} from '../types/career';

export const STORAGE_KEY = 'right_path_ai_v2_journey_state';

export function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSchoolStage(stage: EducationStage): boolean {
  return stage === 'class_10_studying' || stage === 'class_10_completed' || stage === 'inter_studying';
}

export function isPreDegreeTransition(stage: EducationStage): boolean {
  return stage === 'class_10_studying' || stage === 'class_10_completed';
}

export function isCollegeOrGradStage(stage: EducationStage): boolean {
  return stage === 'diploma_studying' || stage === 'ug_studying' || stage === 'final_year' || stage === 'graduated';
}

const STAGE_CAREER_ELIGIBILITY_HINT = (career: CareerDirection, profile: StudentProfile): string => {
  const stage = profile.educationStage;
  const stream = profile.streamOrCourse.toLowerCase();

  if (stage === 'class_10_studying' || stage === 'class_10_completed') {
    return `You are right at the Class 10 decision point. Recommended next path: ${career.eligibleClass10Pathways.slice(0, 2).join(' or ')}.`;
  }
  if (stage === 'inter_studying' || stage === 'inter_completed') {
    if (stream.includes('bipc') && (career.id === 'ece-vlsi' || career.id === 'mech-electrical')) {
      return `Important eligibility check: ${career.title} normally requires Mathematics (MPC). Consider Biotechnology, Allied Health, or check B.Tech Biotech alternatives.`;
    }
    if ((stream.includes('cec') || stream.includes('arts') || stream.includes('humanities')) && career.id === 'healthcare-allied') {
      return `Important eligibility check: Clinical Medical/Allied degrees require BiPC (Physics, Chemistry, Biology).`;
    }
    return `Matches Intermediate options via ${career.relevantDegrees.slice(0, 2).join(' / ')}. Verify subject rules on ${profile.state} counselling portals.`;
  }
  if (stage === 'diploma_studying') {
    return `Suitable for Diploma students via practical skills, apprenticeships, or B.Tech 2nd-year Lateral Entry (where branch aligns).`;
  }
  return `Aligned for ${EDUCATION_STAGE_LABELS[stage]} through ${career.coreSkills.slice(0, 2).join(' & ')} projects and entry-level opportunities.`;
};

export function evaluateAssessmentAndRecommend(
  profile: StudentProfile,
  answers: Record<string, string>
): AssessmentResult {
  const tagCounts: Record<string, number> = {};
  let logicalCorrect = 0;
  let numericalCorrect = 0;
  let verbalCorrect = 0;

  for (const q of ASSESSMENT_QUESTIONS) {
    const selectedOptId = answers[q.id];
    const opt = q.options.find((o) => o.id === selectedOptId);
    if (!opt) continue;

    for (const tag of opt.traitTags) {
      tagCounts[tag] = (tagCounts[tag] ?? 0) + 1;
    }
    if (q.dimension === 'logical' && opt.isCorrectReasoning) logicalCorrect += 1;
    if (q.dimension === 'numerical' && opt.isCorrectReasoning) numericalCorrect += 1;
    if (q.dimension === 'verbal' && opt.isCorrectReasoning) verbalCorrect += 1;
  }

  // Incorporate student profile interests & subjects
  for (const subj of profile.favoriteSubjects) {
    const s = subj.toLowerCase();
    if (s.includes('math') || s.includes('computer') || s.includes('coding')) {
      tagCounts['tech'] = (tagCounts['tech'] ?? 0) + 1;
      tagCounts['software'] = (tagCounts['software'] ?? 0) + 1;
    }
    if (s.includes('physics')) {
      tagCounts['hardware'] = (tagCounts['hardware'] ?? 0) + 1;
      tagCounts['engineering'] = (tagCounts['engineering'] ?? 0) + 1;
    }
    if (s.includes('bio') || s.includes('chem')) {
      tagCounts['bio'] = (tagCounts['bio'] ?? 0) + 1;
      tagCounts['health'] = (tagCounts['health'] ?? 0) + 1;
    }
    if (s.includes('commerce') || s.includes('econ') || s.includes('account')) {
      tagCounts['commerce'] = (tagCounts['commerce'] ?? 0) + 1;
    }
    if (s.includes('social') || s.includes('history') || s.includes('english') || s.includes('art')) {
      tagCounts['law'] = (tagCounts['law'] ?? 0) + 1;
      tagCounts['design'] = (tagCounts['design'] ?? 0) + 1;
      tagCounts['education'] = (tagCounts['education'] ?? 0) + 1;
    }
  }

  for (const intr of profile.careerInterests) {
    const i = intr.toLowerCase();
    if (i.includes('software') || i.includes('ai') || i.includes('tech')) tagCounts['software'] = (tagCounts['software'] ?? 0) + 2;
    if (i.includes('data')) tagCounts['data'] = (tagCounts['data'] ?? 0) + 2;
    if (i.includes('cyber')) tagCounts['tech'] = (tagCounts['tech'] ?? 0) + 2;
    if (i.includes('health') || i.includes('med')) tagCounts['health'] = (tagCounts['health'] ?? 0) + 2;
    if (i.includes('finance') || i.includes('business')) tagCounts['commerce'] = (tagCounts['commerce'] ?? 0) + 2;
    if (i.includes('design')) tagCounts['design'] = (tagCounts['design'] ?? 0) + 2;
    if (i.includes('ev') || i.includes('robot') || i.includes('electric')) tagCounts['hardware'] = (tagCounts['hardware'] ?? 0) + 2;
    if (i.includes('solar') || i.includes('agri') || i.includes('climate')) tagCounts['cleantech'] = (tagCounts['cleantech'] ?? 0) + 2;
    if (i.includes('law')) tagCounts['law'] = (tagCounts['law'] ?? 0) + 2;
    if (i.includes('teach')) tagCounts['education'] = (tagCounts['education'] ?? 0) + 2;
  }

  // Score careers transparently based on tag alignment + eligibility constraints
  const scored = CAREERS_CATALOG.map((career) => {
    let score = 0;
    const matchedInterests: string[] = [];

    const addMatch = (tag: string, label: string, weight = 2) => {
      if ((tagCounts[tag] ?? 0) > 0) {
        score += tagCounts[tag] * weight;
        if (!matchedInterests.includes(label)) matchedInterests.push(label);
      }
    };

    if (career.id === 'software-dev') {
      addMatch('software', 'Building software & digital tools', 3);
      addMatch('tech', 'Technology curiosity', 2);
      addMatch('logical_strong', 'Logical deduction', 2);
    } else if (career.id === 'ai-ml') {
      addMatch('software', 'Coding & problem solving', 2);
      addMatch('data', 'Data & patterns', 2);
      addMatch('numerical_strong', 'Quantitative reasoning', 2);
      addMatch('logical_strong', 'Analytical logic', 2);
    } else if (career.id === 'data-science') {
      addMatch('data', 'Interpreting numbers & trends', 3);
      addMatch('numerical_strong', 'Numerical reasoning', 3);
      addMatch('commerce', 'Business & analytical decision making', 1);
    } else if (career.id === 'cybersecurity') {
      addMatch('tech', 'Systems & network curiosity', 2);
      addMatch('logical_strong', 'Structured troubleshooting', 3);
    } else if (career.id === 'ece-vlsi' || career.id === 'mech-electrical' || career.id === 'robotics-automation' || career.id === 'ev-mobility') {
      addMatch('hardware', 'Hands-on systems & hardware', 3);
      addMatch('engineering', 'Physics & engineering', 2);
      addMatch('hands_on', 'Practical building', 2);
    } else if (career.id === 'healthcare-allied' || career.id === 'biotech-life-sciences') {
      addMatch('health', 'Helping people & healthcare', 3);
      addMatch('bio', 'Biology & life sciences', 3);
    } else if (career.id === 'finance-accounting' || career.id === 'business-management') {
      addMatch('commerce', 'Business, economics & finance', 3);
      addMatch('numerical_strong', 'Financial estimation', 2);
      addMatch('people', 'Coordinating teams & people', 2);
    } else if (career.id === 'law-legal') {
      addMatch('law', 'Policy, rights & structured writing', 3);
      addMatch('verbal_strong', 'Careful reading comprehension', 3);
      addMatch('people', 'Advocacy & communication', 1);
    } else if (career.id === 'design-ux') {
      addMatch('design', 'Human-centered design & visuals', 3);
      addMatch('creative', 'Creative problem solving', 3);
    } else if (career.id === 'education-pedagogy') {
      addMatch('education', 'Teaching & explaining clearly', 3);
      addMatch('people', 'Mentoring & community impact', 2);
    } else if (career.id === 'renewable-energy' || career.id === 'agritech') {
      addMatch('cleantech', 'Sustainability, solar & AgriTech', 3);
      addMatch('hands_on', 'Applied real-world impact', 2);
    } else if (career.id === 'technical-trades') {
      addMatch('hands_on', 'Practical workshop skills', 3);
      addMatch('practical_fast', 'Direct job-ready pathway', 3);
    }

    // Penalize incompatible Inter/Degree streams if student already locked into a mismatch
    const stream = profile.streamOrCourse.toLowerCase();
    if (profile.educationStage === 'inter_studying' || profile.educationStage === 'inter_completed') {
      if (stream.includes('bipc') && !stream.includes('mpc') && ['ece-vlsi', 'mech-electrical', 'ev-mobility', 'robotics-automation'].includes(career.id)) {
        score -= 5;
      }
      if ((stream.includes('cec') || stream.includes('hec') || stream.includes('arts')) && ['healthcare-allied', 'biotech-life-sciences', 'ece-vlsi', 'mech-electrical'].includes(career.id)) {
        score -= 6;
      }
    }

    // Prefer affordable/practical fast tracks if student explicitly flagged low fee or fast employment
    if (profile.budgetBand === 'government_low_fee' && ['technical-trades', 'software-dev', 'data-science', 'finance-accounting'].includes(career.id)) {
      score += 1;
    }

    return { career, score, matchedInterests };
  });

  scored.sort((a, b) => b.score - a.score);
  const top3 = scored.slice(0, 3);

  const interestsIdentified: string[] = [];
  if ((tagCounts['software'] ?? 0) + (tagCounts['tech'] ?? 0) > 0) interestsIdentified.push('Technology & Digital Problem Solving');
  if ((tagCounts['hardware'] ?? 0) + (tagCounts['engineering'] ?? 0) > 0) interestsIdentified.push('Applied Engineering, Electronics & Mobility');
  if ((tagCounts['bio'] ?? 0) + (tagCounts['health'] ?? 0) > 0) interestsIdentified.push('Biology, Healthcare & Life Sciences');
  if ((tagCounts['commerce'] ?? 0) + (tagCounts['data'] ?? 0) > 0) interestsIdentified.push('Business, Finance & Analytical Data');
  if ((tagCounts['design'] ?? 0) + (tagCounts['creative'] ?? 0) > 0) interestsIdentified.push('Human-Centered Design & Visual Clarity');
  if ((tagCounts['law'] ?? 0) + (tagCounts['education'] ?? 0) > 0) interestsIdentified.push('Communication, Law & Teaching');
  if ((tagCounts['cleantech'] ?? 0) > 0) interestsIdentified.push('Sustainability, Renewable Energy & AgriTech');
  if (interestsIdentified.length === 0) interestsIdentified.push('Multi-disciplinary Exploration');

  const demonstratedStrengths: AssessmentResult['demonstratedStrengths'] = [
    {
      area: 'Logical & Conditional Reasoning',
      observation:
        logicalCorrect === 2
          ? 'Answered both condition-and-order puzzles accurately.'
          : logicalCorrect === 1
            ? 'Solved one logical puzzle accurately and is building precision on multi-condition rules.'
            : 'Developing step-by-step condition checking—daily short logic puzzles will strengthen this quickly.',
      level: logicalCorrect === 2 ? 'Strong Foundation' : logicalCorrect === 1 ? 'Developing' : 'Early Stage',
    },
    {
      area: 'Numerical & Ratio Reasoning',
      observation:
        numericalCorrect === 2
          ? 'Accurately interpreted both fee fractions and completion-rate percentages.'
          : numericalCorrect === 1
            ? 'Handled basic numerical calculation well; watch carefully for rate vs raw-count comparisons.'
            : 'Building comfort with percentages and ratios—NCERT Class 8–10 ratio practice helps across all fields.',
      level: numericalCorrect === 2 ? 'Strong Foundation' : numericalCorrect === 1 ? 'Developing' : 'Early Stage',
    },
    {
      area: 'Careful Reading & Eligibility Analysis',
      observation:
        verbalCorrect === 1
          ? 'Distinguished mandatory rules from university-dependent variations accurately.'
          : 'Practice reading official eligibility clauses slowly so small qualifiers ("varies by university") are not missed.',
      level: verbalCorrect === 1 ? 'Strong Foundation' : 'Developing',
    },
  ];

  const areasToImprove: string[] = [];
  if (logicalCorrect < 2) areasToImprove.push('Practicing multi-step logical conditions (useful for coding, law, and competitive exams).');
  if (numericalCorrect < 2) areasToImprove.push('Comparing percentages vs raw totals in everyday data and budgets.');
  if (verbalCorrect < 1) areasToImprove.push('Reading official eligibility notices word-for-word to verify subject rules.');
  if (areasToImprove.length === 0) areasToImprove.push('Translating analytical accuracy into one small hands-on project or practical assignment.');

  const recommendationReasons: AssessmentResult['recommendationReasons'] = {};
  for (const item of top3) {
    const matched = item.matchedInterests.length > 0 ? item.matchedInterests : ['Balanced foundational fit with your profile'];
    recommendationReasons[item.career.id] = {
      whySuggested: `Aligned with ${matched.join(', ').toLowerCase()} and realistic for your current stage (${EDUCATION_STAGE_LABELS[profile.educationStage]}) in ${profile.state}.`,
      matchedInterests: matched,
      eligibilityNote: STAGE_CAREER_ELIGIBILITY_HINT(item.career, profile),
      nextImmediateAction: isPreDegreeTransition(profile.educationStage)
        ? `Compare ${item.career.eligibleClass10Pathways.slice(0, 2).join(' vs ')} and check ${profile.state} admission rules.`
        : `Start the first foundation skill (${item.career.coreSkills[0]}) and complete one practice exercise.`,
    };
  }

  return {
    completedAt: new Date().toISOString(),
    answers,
    interestsIdentified,
    demonstratedStrengths,
    areasToImprove,
    recommendedCareerIds: top3.map((t) => t.career.id),
    recommendationReasons,
    explanationSummary:
      'These 3 directions combine what you enjoy, how you approached the reasoning tasks, and what stays realistically open for your education stage and location—never a fixed label.',
    disclaimerNote:
      'Discovery Guide Note: This exploratory assessment highlights patterns from your responses to help you compare realistic directions. It is not a clinical psychometric test and never limits your freedom to choose any path.',
  };
}

export function buildDeterministicRoadmap(profile: StudentProfile, career: CareerDirection): CareerRoadmap {
  const stage = profile.educationStage;
  const isClass10 = stage === 'class_10_studying' || stage === 'class_10_completed';
  const isInter = stage === 'inter_studying' || stage === 'inter_completed';
  const statePortal = profile.state === 'Telangana' ? 'https://www.tgche.ac.in/' : 'https://nta.ac.in/';

  let milestones: RoadmapMilestone[] = [];

  if (isClass10) {
    milestones = [
      {
        id: 'm1-compare-streams',
        order: 1,
        title: `Compare Post-Class 10 Pathways for ${career.title.split('&')[0].trim()}`,
        description: `Review ${career.eligibleClass10Pathways.join(', ')} so you pick subjects that keep your future doors open without unnecessary pressure.`,
        whyItMatters: 'Choosing your Class 11–12 stream or Polytechnic diploma is the single biggest decision after Class 10—and knowing backups prevents panic.',
        steps: [
          `Read the pros and future degree links for ${career.eligibleClass10Pathways[0] || 'your primary pathway'}.`,
          'Compare at least 1 backup pathway (for example, Polytechnic or Commerce with Maths) using the Explore -> Careers comparison.',
          'Discuss subject comfort and budget with your parents or school teacher.',
        ],
        completedStepIndices: [],
        resourceLinks: [
          { label: 'NCERT Textbooks & Pathways', url: 'https://ncert.nic.in/' },
          { label: `${profile.state} Higher Education Portal`, url: statePortal },
        ],
        prerequisites: ['Completed or appearing in Class 10'],
        estimatedTimeframe: 'Week 1',
        status: 'in_progress',
        nextMilestoneHint: 'Verify admission & scholarship rules in your state',
        actionRoute: { tab: 'explore', subTab: 'careers', label: 'Compare Streams & Pathways' },
      },
      {
        id: 'm2-state-admissions',
        order: 2,
        title: `Verify ${profile.state} Admissions & Scholarship Eligibility`,
        description:
          profile.state === 'Telangana'
            ? 'Check Telangana Intermediate (TGBIE), TG POLYCET (SBTET), and Telangana ePASS / NSP scholarship eligibility on official portals.'
            : `Check your ${profile.state} Board, Polytechnic CET, and National Scholarship Portal (NSP) requirements.`,
        whyItMatters: 'Relying on official notices protects you from missed dates, unapproved colleges, and unverified tuition claims.',
        steps: [
          `Open the official ${profile.state} admission / Polytechnic guide in Explore -> Careers.`,
          'Shortlist 2 government/aided colleges and 1 backup institute near your preferred location.',
          'Check NSP or state post-matric scholarship document requirements early.',
        ],
        completedStepIndices: [],
        resourceLinks: [
          { label: 'National Scholarship Portal (NSP)', url: 'https://scholarships.gov.in/' },
          ...(profile.state === 'Telangana'
            ? [
                { label: 'SBTET Telangana (TG POLYCET)', url: 'https://sbtet.telangana.gov.in/' },
                { label: 'Telangana ePASS', url: 'https://telanganaepass.cgg.gov.in/' },
              ]
            : [{ label: 'AICTE Approved Institutes', url: 'https://www.aicte-india.org/' }]),
        ],
        prerequisites: ['Shortlisted 1–2 post-Class 10 pathways'],
        estimatedTimeframe: 'Weeks 1–2',
        status: 'not_started',
        nextMilestoneHint: `Start your first foundation skill: ${career.coreSkills[0]}`,
        actionRoute: { tab: 'explore', subTab: 'careers', label: `Open ${profile.state} Admissions Guide` },
      },
      {
        id: 'm3-foundation-skill',
        order: 3,
        title: `Learn Foundation #1: ${career.coreSkills[0]}`,
        description: `Begin with an accessible, free NCERT/SWAYAM foundation lesson and complete one hands-on practice task.`,
        whyItMatters: 'Starting a small weekly skill habit right after Class 10 builds real confidence before college even begins.',
        steps: [
          `Open the "Learn this first" module recommended for ${career.category}.`,
          'Spend 30–45 minutes practicing the guided exercise.',
          'Note down 2 questions or insights in your weekly study plan.',
        ],
        completedStepIndices: [],
        resourceLinks: [
          { label: 'SWAYAM Free Courses', url: 'https://swayam.gov.in/' },
          { label: 'DIKSHA Learning Portal', url: 'https://diksha.gov.in/' },
        ],
        prerequisites: ['Basic Class 10 fundamentals'],
        estimatedTimeframe: 'Weeks 2–4',
        status: 'not_started',
        nextMilestoneHint: 'Complete your first starter practical project',
        actionRoute: { tab: 'explore', subTab: 'learn', label: 'Start Learning Sequence' },
      },
      {
        id: 'm4-starter-project',
        order: 4,
        title: 'Build Your First Practical Mini-Project',
        description: 'Apply what you researched and learned into a structured workbook or beginner digital artifact.',
        whyItMatters: 'Turning career exploration into a finished output develops clarity and practical problem-solving habits.',
        steps: [
          'Open the starter project planner under Explore -> Learn.',
          'Complete the research or mini-build steps one by one.',
          'Review what you enjoyed and adjust your direction if needed.',
        ],
        completedStepIndices: [],
        resourceLinks: [{ label: 'NCERT Open Resources', url: 'https://ncert.nic.in/' }],
        prerequisites: ['Foundation module started'],
        estimatedTimeframe: 'Weeks 4–6',
        status: 'not_started',
        nextMilestoneHint: 'Explore future degrees, competitions & scholarships',
        actionRoute: { tab: 'explore', subTab: 'learn', label: 'Open Project Planner' },
      },
      {
        id: 'm5-future-awareness',
        order: 5,
        title: 'Understand Future Degrees, Entrances & Student Competitions',
        description: `Preview the degrees (${career.relevantDegrees.slice(0, 2).join(', ')}) and safe school-level ideathons/scholarships ahead.`,
        whyItMatters: 'You only see stage-appropriate opportunities now—no overwhelming job portals before you are ready.',
        steps: [
          'Check which entrance exams apply in Class 12 (e.g., EAPCET, JEE, NEET, CUET, or CLAT).',
          'Explore school-eligible challenges on MyGov Innovate India and scholarships on NSP.',
        ],
        completedStepIndices: [],
        resourceLinks: [
          { label: 'MyGov Innovate India', url: 'https://innovateindia.mygov.in/' },
          { label: 'NTA Official Portal', url: 'https://nta.ac.in/' },
        ],
        prerequisites: ['Mini-project completed'],
        estimatedTimeframe: 'Ongoing',
        status: 'not_started',
        nextMilestoneHint: 'Continue Class 11–12 / Diploma growth with updated goals',
        actionRoute: { tab: 'explore', subTab: 'opportunities', label: 'View Stage-Appropriate Opportunities' },
      },
    ];
  } else if (isInter) {
    milestones = [
      {
        id: 'm1-degree-eligibility',
        order: 1,
        title: `Verify Degree & Entrance Eligibility for ${career.title}`,
        description: `Confirm exact Class 12 subject eligibility for ${career.relevantDegrees.slice(0, 2).join(' & ')} along with backup routes.`,
        whyItMatters: 'Every degree and university has strict subject rules—checking them now prevents wasted entrance attempts.',
        steps: [
          `Verify entrance exams: ${career.entranceExams.slice(0, 3).join(', ')}.`,
          `Review 1 strong backup degree (${career.alternativeRoutes[0] || 'aligned degree option'}).`,
          'Shortlist realistic government and aided/private colleges in your preferred budget.',
        ],
        completedStepIndices: [],
        resourceLinks: [
          { label: `${profile.state} Counselling Portal`, url: statePortal },
          { label: 'NTA Exams Portal', url: 'https://nta.ac.in/' },
        ],
        prerequisites: ['Intermediate / Class 12 subject combination'],
        estimatedTimeframe: 'Weeks 1–2',
        status: 'in_progress',
        nextMilestoneHint: 'Close your #1 foundational skill gap',
        actionRoute: { tab: 'explore', subTab: 'careers', label: 'Check Degree & State Rules' },
      },
      {
        id: 'm2-core-skill',
        order: 2,
        title: `Master Core Foundation: ${career.coreSkills[0]}`,
        description: `Follow the sequenced learning order ("Learn first -> Practice task -> Learn next") using verified SWAYAM/NPTEL/open resources.`,
        whyItMatters: 'Building practical fluency early puts you ahead in first-year college labs, hackathons, and projects.',
        steps: [
          'Complete the "Learn this first" resource module.',
          'Finish the practical assignment without skipping the hands-on exercise.',
        ],
        completedStepIndices: [],
        resourceLinks: [
          { label: 'SWAYAM Portal', url: 'https://swayam.gov.in/' },
          { label: 'NPTEL Portal', url: 'https://nptel.ac.in/' },
        ],
        prerequisites: ['Class 12 fundamentals'],
        estimatedTimeframe: 'Weeks 2–5',
        status: 'not_started',
        nextMilestoneHint: 'Build a real beginner portfolio project',
        actionRoute: { tab: 'explore', subTab: 'learn', label: 'Open Learning Path' },
      },
      {
        id: 'm3-inter-project',
        order: 3,
        title: 'Complete 1 Documented Practical Project',
        description: 'Build a small real-world project and write a clear explanation of the problem you solved.',
        whyItMatters: 'Projects show genuine ability far better than certificates alone.',
        steps: [
          'Choose a starter/intermediate project in Explore -> Learn.',
          'Break it into weekly tasks and complete testing checks.',
          'Follow the GitHub & Portfolio documentation checklist.',
        ],
        completedStepIndices: [],
        resourceLinks: [{ label: 'GitHub Skills', url: 'https://skills.github.com/' }],
        prerequisites: ['Core foundation skill'],
        estimatedTimeframe: 'Weeks 5–8',
        status: 'not_started',
        nextMilestoneHint: 'Explore scholarships & student competitions',
        actionRoute: { tab: 'explore', subTab: 'learn', label: 'Plan Your Project' },
      },
      {
        id: 'm4-scholarships-competitions',
        order: 4,
        title: 'Check Scholarships & Eligible Student Competitions',
        description: 'Explore NSP, Telangana DOST/ePASS (if applicable), and MyGov student challenges.',
        whyItMatters: 'Financial support and early team competitions expand what you can afford and learn.',
        steps: [
          'Check scholarship eligibility on NSP or your state portal.',
          'Track upcoming deadlines in your Application Tracker.',
        ],
        completedStepIndices: [],
        resourceLinks: [
          { label: 'National Scholarship Portal', url: 'https://scholarships.gov.in/' },
          { label: 'MyGov Innovate India', url: 'https://innovateindia.mygov.in/' },
        ],
        prerequisites: ['Admission or active student status'],
        estimatedTimeframe: 'Ongoing',
        status: 'not_started',
        nextMilestoneHint: 'Prepare your student resume & early profile',
        actionRoute: { tab: 'explore', subTab: 'opportunities', label: 'Explore Portals & Scholarships' },
      },
    ];
  } else {
    // Diploma, UG, Final Year, Graduated
    milestones = [
      {
        id: 'm1-skill-gap-audit',
        order: 1,
        title: `Audit Your Skill Gaps for ${career.entryLevelRoles[0] || career.title}`,
        description: `Compare your existing skills against the 5 core competencies employers expect: ${career.coreSkills.join(', ')}.`,
        whyItMatters: 'Knowing exactly what is missing saves months of watching random tutorials.',
        steps: [
          'Review your skill gaps under Explore -> Learn.',
          `Identify the top 1 missing skill from: ${career.coreSkills.slice(0, 3).join(', ')}.`,
          'Commit to a realistic 4-week weekly learning schedule.',
        ],
        completedStepIndices: [],
        resourceLinks: [
          { label: 'NPTEL Free Courses', url: 'https://nptel.ac.in/' },
          { label: 'SWAYAM', url: 'https://swayam.gov.in/' },
        ],
        prerequisites: ['Current degree / diploma coursework'],
        estimatedTimeframe: 'Week 1',
        status: 'in_progress',
        nextMilestoneHint: 'Learn and practice your #1 priority skill',
        actionRoute: { tab: 'explore', subTab: 'learn', label: 'View Skill Gaps & Sequence' },
      },
      {
        id: 'm2-sequenced-upskilling',
        order: 2,
        title: `Complete Sequenced Skill Practice (${career.coreSkills[0]} & ${career.coreSkills[1] || 'Applied Lab'})`,
        description: 'Follow the strict order: Learn this first -> Complete the practical exercise -> Learn this next.',
        whyItMatters: 'Employers and internship portals test applied fluency, not passive video watching.',
        steps: [
          'Finish the primary resource module for your target track.',
          'Complete the assigned hands-on exercise and verify edge cases.',
        ],
        completedStepIndices: [],
        resourceLinks: [{ label: 'NPTEL Courses', url: 'https://nptel.ac.in/' }],
        prerequisites: ['Skill gap identified'],
        estimatedTimeframe: 'Weeks 2–5',
        status: 'not_started',
        nextMilestoneHint: 'Build and document a portfolio project on GitHub',
        actionRoute: { tab: 'explore', subTab: 'learn', label: 'Complete Learning Tasks' },
      },
      {
        id: 'm3-portfolio-project',
        order: 3,
        title: 'Build 1 Real Project & Publish Documentation on GitHub',
        description: 'Create a tested, well-documented practical project solving a real problem, with clear README and screenshots.',
        whyItMatters: 'A working project with clean documentation gives recruiters concrete proof of what you can build.',
        steps: [
          'Select an intermediate/applied project matched to your career direction.',
          'Break down tasks in the AI Project Planner and run all test checks.',
          'Publish code & README using the GitHub Portfolio Guide.',
        ],
        completedStepIndices: [],
        resourceLinks: [{ label: 'GitHub Skills', url: 'https://skills.github.com/' }],
        prerequisites: ['Core skill practice completed'],
        estimatedTimeframe: 'Weeks 5–8',
        status: 'not_started',
        nextMilestoneHint: 'Craft an honest, role-focused resume & prepare for interviews',
        actionRoute: { tab: 'explore', subTab: 'learn', label: 'Open Project & GitHub Guide' },
      },
      {
        id: 'm4-resume-interview',
        order: 4,
        title: 'Prepare Your Truthful Resume & Practice Interviews',
        description: 'Assemble your real education, confirmed skills, and project bullets, then practice realistic role interviews.',
        whyItMatters: 'Clear, honest resumes and practiced explanations of your own projects dramatically improve interview confidence.',
        steps: [
          'Fill out the Resume Builder using strictly verified skills and real projects.',
          'Run a practice mock interview question in Explore -> Opportunities -> Career Prep.',
          'Review LinkedIn and portfolio checklist items.',
        ],
        completedStepIndices: [],
        resourceLinks: [{ label: 'National Career Service Prep', url: 'https://www.ncs.gov.in/' }],
        prerequisites: ['At least 1 practical project documented'],
        estimatedTimeframe: 'Weeks 8–9',
        status: 'not_started',
        nextMilestoneHint: 'Discover verified internships, apprenticeships & hackathons',
        actionRoute: { tab: 'explore', subTab: 'opportunities', label: 'Open Resume & Interview Prep' },
      },
      {
        id: 'm5-apply-opportunities',
        order: 5,
        title: 'Apply via Official Internship, Apprenticeship & Job Portals',
        description: 'Use AICTE Internship Portal, Apprenticeship India, National Career Service, and Smart India Hackathon to apply safely.',
        whyItMatters: 'Applying directly through verified official portals avoids fake job scams and lets you track progress systematically.',
        steps: [
          'Filter official portals by your education stage, state, and remote/on-site preference.',
          'Open official websites directly and record applications in your Application Tracker.',
        ],
        completedStepIndices: [],
        resourceLinks: [
          { label: 'AICTE Internship Portal', url: 'https://internship.aicte-india.org/internships' },
          { label: 'Apprenticeship India', url: 'https://www.apprenticeshipindia.gov.in/' },
          { label: 'National Career Service', url: 'https://www.ncs.gov.in/' },
        ],
        prerequisites: ['Updated truthful resume and project portfolio'],
        estimatedTimeframe: 'Weeks 9+',
        status: 'not_started',
        nextMilestoneHint: 'Keep iterating skills based on interview feedback',
        actionRoute: { tab: 'explore', subTab: 'opportunities', label: 'Open Official Portals' },
      },
    ];
  }

  return {
    careerId: career.id,
    careerTitle: career.title,
    generatedForStage: stage,
    generatedAt: new Date().toISOString(),
    sourceMode: 'deterministic',
    milestones,
  };
}

export function createTelanganaClass10DemoState(): AppJourneyState {
  const demoProfile: StudentProfile = {
    id: 'demo-telangana-class10',
    displayName: 'Aarav (Demo Student)',
    educationStage: 'class_10_completed',
    state: 'Telangana',
    district: 'Hyderabad',
    city: 'Secunderabad',
    preferredLocation: 'within_state',
    willingToRelocate: false,
    boardOrUniversity: 'Telangana SSC Board',
    streamOrCourse: 'Completed Class 10 (Exploring Next Stream)',
    subjects: ['Mathematics', 'General Science', 'Social Studies', 'English', 'Telugu'],
    academicPerformanceBand: '75%–85% (Steady Learner)',
    favoriteSubjects: ['Mathematics', 'Science (Physics & Computers)'],
    enjoyedActivities: ['Solving logic puzzles', 'Understanding how apps and websites work'],
    careerInterests: ['Software Development', 'Artificial Intelligence', 'Data & Problem Solving'],
    workingStyle: 'analytical',
    existingSkills: ['Basic smartphone & computer usage', 'Class 10 algebra'],
    areasToExplore: ['MPC vs Polytechnic Diploma', 'Building first small coding project'],
    budgetBand: 'government_low_fee',
    institutionPreference: 'government',
    learningMode: 'hybrid',
    languagePreference: 'English + Telugu support',
    careerPriorities: ['Keep strong career options open', 'Affordable fees & scholarships'],
    isDemoProfile: true,
    updatedAt: new Date().toISOString(),
  };

  const demoAnswers: Record<string, string> = {
    'q1-interest': 'a',
    'q2-logic': 'a',
    'q3-numerical': 'a',
    'q4-verbal': 'b',
    'q5-problem-solving': 'a',
    'q6-logic-pattern': 'a',
    'q7-numerical-data': 'a',
    'q8-learning-pref': 'a',
    'q9-work-value': 'a',
    'q10-timeline': 'a',
  };

  const assessment = evaluateAssessmentAndRecommend(demoProfile, demoAnswers);
  const softwareCareer = CAREERS_CATALOG.find((c) => c.id === 'software-dev')!;
  const roadmap = buildDeterministicRoadmap(demoProfile, softwareCareer);

  return {
    profile: demoProfile,
    assessment,
    selectedCareerId: 'software-dev',
    comparedCareerIds: ['software-dev', 'data-science', 'ece-vlsi'],
    roadmap,
    completedResourceIds: [],
    weeklyPlanTasks: [
      { id: 'w1', title: 'Compare MPC vs Polytechnic (TG POLYCET) in Explore -> Careers', dayHint: 'Day 1–2', completed: false },
      { id: 'w2', title: 'Check Telangana ePASS & NSP scholarship criteria on official links', dayHint: 'Day 3', completed: false },
      { id: 'w3', title: 'Complete 45-min Python / computational thinking starter exercise', dayHint: 'Day 4–6', completed: false },
    ],
    activeProjectPlan: {
      projectId: 'proj-stream-explorer-sheet',
      projectTitle: 'Local Career & Subject Comparison Workbook',
      tasks: [
        { id: 'pt1', text: 'List 2 Government Junior Colleges (MPC) and 2 Government Polytechnics (CSE) in Telangana', completed: false },
        { id: 'pt2', text: 'Verify TG POLYCET & Inter admission official links on SBTET / TGBIE', completed: false },
        { id: 'pt3', text: 'Document pros, travel time, and scholarship eligibility in a 1-page summary', completed: false },
      ],
    },
    resume: {
      fullName: 'Aarav (Demo Student Profile)',
      headline: 'Class 10 Graduate · Exploring Software & Computing Pathways (Telangana)',
      cityState: 'Hyderabad, Telangana',
      emailOrContactNote: 'Demo Mode — Replace with your own email only when exporting',
      objective:
        'Curious Class 10 graduate from Telangana building foundational computational thinking and exploring MPC vs Polytechnic CSE pathways.',
      educationEntries: [
        {
          id: 'edu-demo-1',
          institution: 'Telangana State Board Secondary School (Demo)',
          qualification: 'Class 10 (SSC)',
          yearOrStatus: 'Completed',
          details: 'Strong interest in Mathematics and Science.',
        },
      ],
      confirmedSkills: ['Class 10 Mathematics', 'Logical Problem Solving'],
      projects: [],
      certificationsOrActivities: ['Demo Profile — Sample journey for exploring RIGHT PATH AI 2.0'],
    },
    applicationTracker: [],
    aiGuidanceHistory: [
      {
        id: 'guide-welcome-demo',
        role: 'guide',
        content:
          'Welcome to the Telangana Class 10 Demo Journey. Right now, your #1 priority is NOT rushing into advanced job applications—it is choosing cleanly between Intermediate MPC and a 3-year Polytechnic CSE Diploma while starting a simple programming habit.',
        recommendedAction: 'Compare MPC vs Polytechnic CSE and review TG POLYCET eligibility',
        reason: 'Both lead to Software Development, but they differ in duration, hands-on focus, and lateral-entry exams (EAPCET vs ECET).',
        resourceUrl: 'https://sbtet.telangana.gov.in/',
        resourceLabel: 'SBTET Telangana (TG POLYCET)',
        createdAt: new Date().toISOString(),
      },
    ],
    lastUpdatedAt: new Date().toISOString(),
  };
}

export function createEmptyJourneyState(): AppJourneyState {
  return {
    profile: null,
    assessment: null,
    selectedCareerId: null,
    comparedCareerIds: [],
    roadmap: null,
    completedResourceIds: [],
    weeklyPlanTasks: [],
    activeProjectPlan: null,
    resume: {
      fullName: '',
      headline: '',
      cityState: '',
      emailOrContactNote: '',
      objective: '',
      educationEntries: [],
      confirmedSkills: [],
      projects: [],
      certificationsOrActivities: [],
    },
    applicationTracker: [],
    aiGuidanceHistory: [],
    lastUpdatedAt: new Date().toISOString(),
  };
}

export function loadJourneyState(): AppJourneyState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyJourneyState();
    const parsed = JSON.parse(raw) as Partial<AppJourneyState>;
    return {
      ...createEmptyJourneyState(),
      ...parsed,
    };
  } catch {
    return createEmptyJourneyState();
  }
}

export function saveJourneyState(state: AppJourneyState): void {
  try {
    const updated: AppJourneyState = {
      ...state,
      lastUpdatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearJourneyState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
