# Gap Map: Root-Cause Knowledge Diagnostics

> **ConstructEd 2026 Hackathon** — Track: *Understand and Diagnose*

**Gap Map** shows students not just *where* a math solution went wrong, but *why*. Instead of grading only the final answer, Gap Map analyzes a student's step-by-step reasoning, traces the error down a curated Grade 6–9 algebra prerequisite knowledge graph using targeted micro-probes, isolates the deepest unmastered foundational concept, and delivers targeted micro-remediation.

---

## The Problem

In cumulative subjects like mathematics, a mistake on today's quadratic equation is often a downstream symptom of an unaddressed gap left open one or two years earlier—such as signed-number arithmetic, fraction operations, or expanding brackets.

- **Final-answer grading gives zero diagnostic insight:** A red "Incorrect" label does not tell the student or teacher which conceptual rule broke down.
- **Same wrong answer, different root causes:** Two students can reach the exact same wrong answer on $2x^2 - 5x - 3 = 0$—one because of `(-3)^2 = -9` (signed-number operations) and another because of fraction addition—and need completely different remediation.

---

## Hybrid Architecture (AI Semantic Parsing + Deterministic Graph Control)

A core architectural principle of Gap Map is **separating semantic reasoning from graph control**:

1. **Step-by-Step Entry & Math Normalization:** Students enter intermediate steps via a guided math toolbar ($x^2$, $\sqrt{\phantom{x}}$, fractions, $\pm$) with a live KaTeX preview to prevent keyboard syntax typos from being misclassified as conceptual errors.
2. **Structured Step Analysis (Gemini API):** Google Gemini (`gemini-3.5-flash-lite`) receives the problem statement, student steps, and the fixed catalog of allowed node IDs and misconception IDs. Using Structured Outputs (`responseSchema`), it returns schema-validated JSON (`first_error_step`, `misconception_id`, `suspected_nodes` with confidence scores, and a verbatim `evidence_quote` verified against the student's input).
3. **Deterministic Graph Traversal:** Pure TypeScript code manages node states (`unknown`, `mastered`, `suspected`, `gap`), probes the highest-confidence suspect with 1–2 brief micro-probes, descends along `prerequisites` on incorrect answers, uses a visited-state cache to handle diamond-shaped prerequisite DAGs without redundant probing, and stops when a `gap` node's prerequisites are all `mastered` (root cause) or when the 4–5 probe session cap is reached.
4. **Interactive Understanding Map:** A React Flow canvas visualizes mastered nodes (green), confirmed gaps (red), suspected nodes (amber), and the illuminated path from *Symptom → Root Cause*.
5. **Micro-Remediation Loop:** For the confirmed root gap, the student receives a concise conceptual explanation and 2–3 targeted practice items. Solving them transitions the root node from red to green.

---

## Tech Stack

- **Framework:** Next.js (App Router) + React + TypeScript (`strict: true`)
- **Styling:** Tailwind CSS
- **Knowledge Graph Visualization:** `@xyflow/react` (React Flow)
- **Math Rendering:** `katex` & `react-katex`
- **AI & Validation:** `@google/genai` (`gemini-3.5-flash-lite`) + `zod`
- **Icons:** `lucide-react`
- **Persistence:** `localStorage` for zero-friction learner state (no account required)
- **41-Node Grade 6–9 Algebra DAG:** Manually curated prerequisite graph across 4 layers (Quadratic Equations → Algebraic Manipulation → Expressions/Radicals → Foundational Arithmetic), paired with 14 cataloged misconceptions, 2 micro-probes per node, and 3-item remediation drills.

---

## Project Structure

```text
src/
├── app/
│   ├── api/diagnose/route.ts   # Server-side Claude diagnostic endpoint
│   ├── layout.tsx
│   └── page.tsx
├── components/                 # Modular UI components
│   ├── DemoPresetsBar.tsx
│   ├── MathInputToolbar.tsx
│   ├── ProbePanel.tsx
│   ├── RemediationCard.tsx
│   └── UnderstandingMap.tsx
├── data/                       # Static curated JSON datasets
│   ├── demo-presets.json
│   ├── knowledge-graph.json
│   └── misconceptions.json
├── lib/
│   ├── diagnose/               # Claude integration, prompts, Zod retry, quote verifier
│   ├── graph/                  # Pure deterministic graph loader, validator, traversal
│   ├── math/                   # Expression normalization & KaTeX helpers
│   └── remediate/              # Targeted micro-explanations & practice selection
└── types/                      # Strict TypeScript interfaces & Zod schemas
    ├── diagnosis.ts
    ├── graph.ts
    └── session.ts
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+
- A Google Gemini API key (`GEMINI_API_KEY`) for live AI step analysis (falls back deterministically when omitted)

### Setup

1. Clone the repository and install dependencies:

   ```bash
   git clone <repo-url>
   cd gapmap
   npm install
   ```

2. Configure environment variables:

   ```bash
   cp .env.example .env.local
   ```

   Add your `GEMINI_API_KEY` to `.env.local` (optional for demo presets).

3. Run the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

- `npm run dev` — Start Next.js development server
- `npm run build` — Production build & TypeScript check
- `npm run lint` — Run ESLint
- `node scripts/validate-graph.mjs` — Validate 41-node DAG acyclicity, misconceptions, and demo presets

### Deploying to Vercel

1. Push the `main` branch to GitHub and import the repository in Vercel.
2. Add `GEMINI_API_KEY` in **Project Settings → Environment Variables** for live Gemini 3.5 Flash-Lite step analysis (if omitted, Gap Map automatically runs in **Deterministic Engine Demo Mode** so all 3 judge presets and custom pattern checks remain interactive).
3. Deploy with the default Next.js build preset (`npm run build`).

---

## Git Workflow

- `main`: Clean release branch
- `dev`: Active integration branch
- `feat/*`: Feature branches (e.g., `feat/knowledge-graph`, `feat/diagnostic-engine`, `feat/ui-map`) merged into `dev`

---

## AI Disclosure

Gap Map uses the Google Gemini API (`gemini-3.5-flash-lite`) inside the product for structured step-level error analysis, constrained to a curated knowledge graph and misconception catalog. AI coding assistants were also used during development to scaffold Next.js boilerplate and UI components.
