# RIGHT PATH AI 2.0 — Career OS

**Tagline:** Find your direction. Build your skills. Create your future.

RIGHT PATH AI 2.0 is a full-stack, AI-powered Indian Student Career Operating System designed to help students—from Class 10 and Intermediate to Diploma, Undergraduate, and Graduates—move from career confusion to practical readiness, one step at a time.

## Core Design Principle

**Simplify the student's journey, not the intelligence of the application.**

Every screen centers on answering five clarity questions:
1. Where am I?
2. What should I do next?
3. Why is this step important?
4. Where can I complete it?
5. What comes after this?

## Architecture Overview

- **Frontend (React + TypeScript + Tailwind CSS v4 + Vite):**
  - Clean, minimal landing page (`src/components/LandingPage.tsx`) with a single dominant CTA (`Find My Career Path`) and 1-click Telangana Class 10 Live Demo.
  - Guided 5-step onboarding (`src/components/OnboardingWizard.tsx`) with conditional questions per education stage and state/district context.
  - Discovery assessment (`src/components/DiscoveryAssessment.tsx`) covering interests, logical, numerical, verbal, and problem-solving reasoning without deterministic labels or arbitrary suitability percentages.
  - Simplified 3-item post-onboarding workspace (`MY JOURNEY`, `EXPLORE`, `MY PROFILE`) plus contextual `Career Guide` drawer (`src/components/AiGuideDrawer.tsx`).
- **Indian Education & Career Knowledge Engine (`src/data/` & `src/lib/careerEngine.ts`):**
  - After Class 10 pathways (MPC, BiPC, MEC, CEC, Humanities, Polytechnic, ITI).
  - After Class 12 degree eligibility checks (B.Tech, BCA, B.Sc, B.Com, BBA, Medical/Allied Health, Law, Design/Arch).
  - 18 traditional and emerging career profiles.
  - Expandable State Guidance starting with Telangana (`TG EAPCET`, `TG POLYCET`, `Telangana DOST`, `JEE Main`, `NEET-UG`, `CUET-UG`, `TG ePASS`, `NSP`) plus Andhra Pradesh, Karnataka, Maharashtra, Tamil Nadu, Kerala, and an All-India template.
  - Sequenced learning resources (`SWAYAM`, `NPTEL`, `DIKSHA`, `NCERT`, `MDN`, `GitHub Skills`), stage-matched practical projects, and verified official opportunity portals (`NCS`, `AICTE Internship Portal`, `Apprenticeship India`, `NSP`, `Smart India Hackathon`, `MyGov Innovate India`).
- **Backend (`server.ts` & `server/geminiService.ts`):**
  - Express server mounting Vite middleware in development and serving static `dist/` in production.
  - Server-side `@google/genai` (`gemini-4-hydrogen`) calls with structured JSON schemas, Zod input/output validation, per-IP rate limiting, bounded transient retry, and graceful fallback when quota or keys are unavailable.

## Setup & Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (copy `.env.example` to `.env` locally and set `GEMINI_API_KEY`—never commit `.env`):
   ```bash
   cp .env.example .env
   ```
3. Run the full-stack development server on port `3000`:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   npm start
   ```

## Test & Verification Commands

- Type check: `npm run lint`
- Build check: `npm run build`
- Unit & integration tests: `npm test`

## Demo Instructions (Telangana Class 10 Live Journey)

1. Open the homepage and click **"Try the Telangana Class 10 Live Demo"** (or **"Open Telangana Demo"**).
2. Inspect the pre-loaded Telangana SSC graduate profile (`Aarav`), recommended pathways (`Software Development`, `Data Science`, `Electronics & VLSI`), and the #1 active milestone (**Compare Post-Class 10 Pathways**).
3. Click **Compare Streams & Pathways** inside `EXPLORE -> Careers & Pathways` to review MPC vs Polytechnic (`TG POLYCET`) and Telangana `DOST` / `ePASS` links.
4. Return to `MY JOURNEY`, mark the first milestone complete, and observe automatic progression to the next step (`Verify Telangana Admissions & Scholarship Eligibility`), learning resources (`EXPLORE -> Learn & Projects`), and stage-appropriate opportunities.

## Data Sources & Verification Policy

- Official source directories referenced: NCERT (`ncert.nic.in`), NTA (`nta.ac.in`), UGC (`ugc.gov.in`), AICTE (`aicte-india.org`), National Career Service (`ncs.gov.in`), NSDC (`nsdcindia.org`), SWAYAM (`swayam.gov.in`), NPTEL (`nptel.ac.in`), National Scholarship Portal (`scholarships.gov.in`), Telangana CHE (`tgche.ac.in`), SBTET Telangana (`sbtet.telangana.gov.in`), Telangana DOST (`dost.cgg.gov.in`), Telangana ePASS (`telanganaepass.cgg.gov.in`), AICTE Internship Portal, Apprenticeship India, Smart India Hackathon, and MyGov Innovate India.
- Sample opportunity records are explicitly marked **`DEMO DATA`** and never presented as active vacancies.
- All external links are validated to enforce `https://` protocol and safe new-tab attributes (`noopener noreferrer`).

## Known Limitations

- Persistence uses browser `localStorage` (`demo-mode` local persistence) abstracted in `src/lib/careerEngine.ts` so a cloud database can be connected later without rewriting UI components.
- Live third-party job/internship vacancy scraping is intentionally excluded; the app links directly to official national search portals and labels sample examples as `DEMO DATA`.
- GitHub portfolio steps provide guided checklists and official links rather than requiring GitHub OAuth credentials.
