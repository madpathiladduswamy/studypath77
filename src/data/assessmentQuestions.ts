import { AssessmentQuestion } from '../types/career';

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'q1-interest',
    dimension: 'interest',
    prompt: 'When you have free time to explore a new topic, what pulls your attention most naturally?',
    options: [
      { id: 'a', label: 'How apps, websites, games, or AI tools work behind the scenes', traitTags: ['tech', 'analytical', 'software'] },
      { id: 'b', label: 'How machines, vehicles, circuits, or solar systems are built', traitTags: ['hardware', 'hands_on', 'engineering'] },
      { id: 'c', label: 'How the human body, medicines, plants, or environment function', traitTags: ['bio', 'health', 'science'] },
      { id: 'd', label: 'How money, businesses, laws, or public policies shape everyday life', traitTags: ['commerce', 'law', 'people'] },
      { id: 'e', label: 'Designing visuals, explaining ideas clearly, or helping people learn', traitTags: ['design', 'education', 'creative'] },
    ],
  },
  {
    id: 'q2-logic',
    dimension: 'logical',
    prompt: 'Logical Reasoning: In a hostel study schedule, Coding Club meets before Design Club, and Maths Lab meets immediately after Design Club. Which club meets first?',
    helperText: 'Read each condition carefully before choosing.',
    options: [
      { id: 'a', label: 'Coding Club', traitTags: ['logical_strong'], isCorrectReasoning: true },
      { id: 'b', label: 'Design Club', traitTags: ['logical_developing'] },
      { id: 'c', label: 'Maths Lab', traitTags: ['logical_developing'] },
      { id: 'd', label: 'Cannot be determined from this information', traitTags: ['logical_developing'] },
    ],
  },
  {
    id: 'q3-numerical',
    dimension: 'numerical',
    prompt: 'Numerical Reasoning: A government scholarship covers ₹18,000 of a ₹24,000 annual course fee. What fraction of the fee remains for the student to pay?',
    helperText: 'Tests everyday ratio & percentage estimation.',
    options: [
      { id: 'a', label: 'One-fourth (25%) — ₹6,000', traitTags: ['numerical_strong'], isCorrectReasoning: true },
      { id: 'b', label: 'One-third (33%) — ₹8,000', traitTags: ['numerical_developing'] },
      { id: 'c', label: 'Half (50%) — ₹12,000', traitTags: ['numerical_developing'] },
      { id: 'd', label: 'Three-fourths (75%) — ₹18,000', traitTags: ['numerical_developing'] },
    ],
  },
  {
    id: 'q4-verbal',
    dimension: 'verbal',
    prompt: 'Verbal Reasoning: A college prospectus states: "Mathematics in Class 12 is mandatory for B.Tech Computer Science, whereas BCA eligibility varies by university." What can you conclude accurately?',
    options: [
      { id: 'a', label: 'No student without Class 12 Maths can ever work in software', traitTags: ['verbal_developing'] },
      { id: 'b', label: 'Class 12 Maths is required for B.Tech CS, while BCA rules must be checked per university', traitTags: ['verbal_strong'], isCorrectReasoning: true },
      { id: 'c', label: 'Every university admits BiPC students into B.Tech CS without Maths', traitTags: ['verbal_developing'] },
      { id: 'd', label: 'BCA is identical to B.Tech Computer Science everywhere', traitTags: ['verbal_developing'] },
    ],
  },
  {
    id: 'q5-problem-solving',
    dimension: 'problem_solving',
    prompt: 'Problem-Solving Style: Imagine your town’s local library loses track of borrowed books. What would you enjoy doing first?',
    options: [
      { id: 'a', label: 'Build a simple digital search and issue-tracking app', traitTags: ['tech', 'software', 'problem_builder'] },
      { id: 'b', label: 'Design clearer shelf labels, barcode stickers, and a friendly borrowing guide', traitTags: ['design', 'creative', 'education'] },
      { id: 'c', label: 'Analyze which books go missing most and set a simple borrowing policy & budget', traitTags: ['commerce', 'data', 'analytical'] },
      { id: 'd', label: 'Organize a student volunteer system to repair damaged books and help readers', traitTags: ['people', 'health', 'education'] },
    ],
  },
  {
    id: 'q6-logic-pattern',
    dimension: 'logical',
    prompt: 'Pattern & Debugging Check: A solar pump turns ON only when (1) daylight is present AND (2) water tank is NOT full. If daylight is present and the tank IS full, what should happen?',
    options: [
      { id: 'a', label: 'Pump stays OFF because the second condition is false', traitTags: ['logical_strong', 'tech', 'hardware'], isCorrectReasoning: true },
      { id: 'b', label: 'Pump turns ON because daylight is present', traitTags: ['logical_developing'] },
      { id: 'c', label: 'Pump alternates ON and OFF rapidly', traitTags: ['logical_developing'] },
      { id: 'd', label: 'Not enough information', traitTags: ['logical_developing'] },
    ],
  },
  {
    id: 'q7-numerical-data',
    dimension: 'numerical',
    prompt: 'Data Interpretation: In a district skill centre, 60 students joined Web Basics and 40 joined Solar Technician. If 45 Web students and 36 Solar students completed their projects, which group had the higher completion rate?',
    options: [
      { id: 'a', label: 'Solar Technician (90% vs 75%)', traitTags: ['numerical_strong', 'data'], isCorrectReasoning: true },
      { id: 'b', label: 'Web Basics (because 45 is greater than 36)', traitTags: ['numerical_developing'] },
      { id: 'c', label: 'Both had the exact same rate', traitTags: ['numerical_developing'] },
      { id: 'd', label: 'Cannot compare groups of different sizes', traitTags: ['numerical_developing'] },
    ],
  },
  {
    id: 'q8-learning-pref',
    dimension: 'interest',
    prompt: 'How do you learn a new concept fastest and with the least frustration?',
    options: [
      { id: 'a', label: 'Trying examples on a computer or building small mini-projects right away', traitTags: ['software', 'hands_on', 'tech'] },
      { id: 'b', label: 'Taking apart devices, doing lab experiments, or sketching physical diagrams', traitTags: ['hardware', 'bio', 'hands_on'] },
      { id: 'c', label: 'Reading real-world stories, case studies, and discussing with peers', traitTags: ['law', 'commerce', 'people'] },
      { id: 'd', label: 'Step-by-step visual lessons followed by short practice exercises', traitTags: ['design', 'education', 'structured'] },
    ],
  },
  {
    id: 'q9-work-value',
    dimension: 'interest',
    prompt: 'Which kind of impact from your future work would make you genuinely proud?',
    options: [
      { id: 'a', label: 'Creating software, AI, or data tools used by thousands of people', traitTags: ['software', 'data', 'tech'] },
      { id: 'b', label: 'Improving healthcare, clean energy, farming, or environmental sustainability', traitTags: ['health', 'bio', 'cleantech'] },
      { id: 'c', label: 'Building physical machines, electronics, EVs, or reliable infrastructure', traitTags: ['hardware', 'engineering'] },
      { id: 'd', label: 'Guiding businesses, defending legal rights, or mentoring young learners', traitTags: ['commerce', 'law', 'education'] },
    ],
  },
  {
    id: 'q10-timeline',
    dimension: 'problem_solving',
    prompt: 'Thinking realistically about your next 2–3 years, what matters most right now?',
    options: [
      { id: 'a', label: 'Choosing the right subjects/stream or degree without closing good doors', traitTags: ['clarity_stream'] },
      { id: 'b', label: 'Building practical job-ready skills quickly through affordable courses or diploma/ITI', traitTags: ['hands_on', 'practical_fast'] },
      { id: 'c', label: 'Preparing systematically for competitive entrances (EAPCET, JEE, NEET, CUET, CLAT)', traitTags: ['analytical', 'exam_ready'] },
      { id: 'd', label: 'Building real projects, portfolio, and applying for internships or entry-level jobs', traitTags: ['career_launch'] },
    ],
  },
];
