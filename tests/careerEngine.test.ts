import { describe, expect, it } from 'vitest';
import { CAREERS_CATALOG } from '../src/data/careersCatalog';
import { AFTER_10_PATHWAYS, AFTER_12_DEGREES, getStateGuidance } from '../src/data/indianEducation';
import { OFFICIAL_OPPORTUNITY_PORTALS, SAMPLE_DEMO_OPPORTUNITIES } from '../src/data/opportunitiesDirectory';
import {
  buildDeterministicRoadmap,
  createTelanganaClass10DemoState,
  evaluateAssessmentAndRecommend,
  isSafeExternalUrl,
} from '../src/lib/careerEngine';
import { StudentProfile } from '../src/types/career';

describe('RIGHT PATH AI 2.0 Core Engine & Verification', () => {
  it('enforces HTTPS-only external links and blocks javascript:/http: URLs', () => {
    expect(isSafeExternalUrl('https://www.ncs.gov.in/')).toBe(true);
    expect(isSafeExternalUrl('https://dost.cgg.gov.in/')).toBe(true);
    expect(isSafeExternalUrl('http://example.com')).toBe(false);
    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeExternalUrl('not-a-url')).toBe(false);
  });

  it('ensures every official portal, state authority, and career source uses valid HTTPS URLs', () => {
    for (const portal of OFFICIAL_OPPORTUNITY_PORTALS) {
      expect(isSafeExternalUrl(portal.portalUrl)).toBe(true);
    }
    for (const career of CAREERS_CATALOG) {
      expect(isSafeExternalUrl(career.source.sourceUrl)).toBe(true);
    }
    for (const p of AFTER_10_PATHWAYS) {
      expect(isSafeExternalUrl(p.source.sourceUrl)).toBe(true);
    }
    for (const d of AFTER_12_DEGREES) {
      expect(isSafeExternalUrl(d.source.sourceUrl)).toBe(true);
    }
  });

  it('provides deep Telangana admission pathways and expandable fallback for any Indian state', () => {
    const ts = getStateGuidance('Telangana');
    expect(ts.coverageLevel).toBe('Full Regional Guide');
    const names = ts.admissions.map((a) => a.name).join(' ');
    expect(names).toContain('TG EAPCET');
    expect(names).toContain('TG POLYCET');
    expect(names).toContain('DOST');
    expect(names).toContain('ePASS');

    const generic = getStateGuidance('Odisha');
    expect(generic.coverageLevel).toBe('National + State Portal Template');
    expect(generic.admissions.length).toBeGreaterThanOrEqual(2);
  });

  it('generates stage-appropriate roadmaps (Class 10 focuses on streams & portals, Final Year focuses on projects & internships)', () => {
    const software = CAREERS_CATALOG.find((c) => c.id === 'software-dev')!;

    const class10Profile: StudentProfile = {
      id: 'p1',
      displayName: 'Test Class 10',
      educationStage: 'class_10_completed',
      state: 'Telangana',
      district: 'Hyderabad',
      preferredLocation: 'within_state',
      willingToRelocate: false,
      boardOrUniversity: 'Telangana SSC',
      streamOrCourse: 'Class 10',
      subjects: ['Maths', 'Science'],
      favoriteSubjects: ['Mathematics'],
      enjoyedActivities: ['Building apps'],
      careerInterests: ['Software Development'],
      workingStyle: 'analytical',
      existingSkills: [],
      areasToExplore: [],
      budgetBand: 'government_low_fee',
      institutionPreference: 'government',
      learningMode: 'hybrid',
      languagePreference: 'English',
      careerPriorities: [],
      isDemoProfile: false,
      updatedAt: new Date().toISOString(),
    };

    const class10Roadmap = buildDeterministicRoadmap(class10Profile, software);
    expect(class10Roadmap.milestones[0].title).toContain('Compare Post-Class 10 Pathways');
    expect(class10Roadmap.milestones[1].title).toContain('Telangana Admissions');

    const finalYearProfile: StudentProfile = {
      ...class10Profile,
      id: 'p2',
      educationStage: 'final_year',
      streamOrCourse: 'B.Tech CSE',
    };
    const finalRoadmap = buildDeterministicRoadmap(finalYearProfile, software);
    expect(finalRoadmap.milestones[0].title).toContain('Audit Your Skill Gaps');
    expect(finalRoadmap.milestones.some((m) => m.title.includes('Official Internship'))).toBe(true);
  });

  it('recommends 3 non-deterministic career directions without fake suitability percentages', () => {
    const demo = createTelanganaClass10DemoState();
    const res = evaluateAssessmentAndRecommend(demo.profile!, demo.assessment!.answers);
    expect(res.recommendedCareerIds).toHaveLength(3);
    expect(res.explanationSummary).not.toMatch(/\d+%\s*(suitable|match)/i);
    expect(res.disclaimerNote).toContain('not a clinical psychometric test');
  });

  it('strictly marks illustrative opportunities as DEMO DATA', () => {
    for (const rec of SAMPLE_DEMO_OPPORTUNITIES) {
      expect(rec.verificationStatus).toBe('DEMO DATA');
      expect(isSafeExternalUrl(rec.officialPortalUrl)).toBe(true);
    }
  });
});
