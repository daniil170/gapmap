"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Cpu,
  GitBranch,
  GraduationCap,
  Layers,
  Microscope,
  ShieldCheck,
  Sparkles,
  Target,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { BrandLogo } from "./BrandLogo";
import { SiteHeader } from "./SiteHeader";

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Step-by-Step Entry",
    subtitle: "Guided math input with live KaTeX verification",
    description:
      "Students enter intermediate solution lines using quick-insert algebraic symbols (x^2, sqrt, fractions, plus/minus). A live KaTeX preview ensures keyboard syntax ambiguity is never mistaken for a conceptual gap.",
    detailTitle: "Normalized Expression Preprocessor",
    detailLines: [
      "Input: x = (5 ± sqrt((-5)^2 - 4(2)(-3))) / 4",
      "Line 3: x = (5 ± sqrt(-25 + 24)) / 4",
      "First Divergence: Step 3 -> (-5)^2 evaluated as -25",
    ],
  },
  {
    step: "02",
    title: "Deterministic Graph Descent",
    subtitle: "1-2 micro-probes per suspect node, capped at 5 probes",
    description:
      "Google Gemini maps the first error to candidate node IDs and a cataloged misconception. From there, pure deterministic code walks downward along prerequisite edges, using a visited-state cache to isolate the deepest unmastered root.",
    detailTitle: "DAG Traversal State Machine",
    detailLines: [
      "Suspect: Quadratic Formula (Confidence: 0.88)",
      "Probe 1: Value of -b for b = -5 -> Correct (Mastered)",
      "Probe 2: Evaluate (-3)^2 -> Incorrect (Root Gap Isolated)",
    ],
  },
  {
    step: "03",
    title: "Root Gap Remediation",
    subtitle: "Targeted micro-explanation & 2-3 practice items",
    description:
      "Instead of repeating the entire quadratic unit, Gap Map delivers a concise conceptual explanation and targeted micro-drills for the exact root node. Solving them turns the root node from crimson to emerald.",
    detailTitle: "Mastery Loop Completion",
    detailLines: [
      "Root Node: Signed Number Operations",
      "Key Rule: (-a)^2 = (-a)(-a) = a^2",
      "Status Transition: Gap (Red) -> Mastered (Green)",
    ],
  },
];

const DEMO_CASES_PREVIEW = {
  studentA: {
    label: "Student A — Sign Error Root",
    problem: "2x^2 - 5x - 3 = 0",
    errorLine: "(-5)^2 = -25",
    symptom: "Quadratic Formula",
    intermediate: "Exponents & Signs",
    root: "Signed Number Operations",
  },
  studentB: {
    label: "Student B — Fraction Root",
    problem: "2x^2 - 5x - 3 = 0",
    errorLine: "(5 + 7)/4 + 1/2 = 13/6",
    symptom: "Quadratic Formula",
    intermediate: "Rational Expressions",
    root: "Fraction Addition & LCD",
  },
};

const ARCHITECTURE_PILLARS = [
  {
    icon: Cpu,
    title: "Gemini Semantic Parser",
    tag: "gemini-3.5-flash-lite",
    description:
      "Analyzes student reasoning against fixed node and misconception catalogs via Structured Outputs. Enforces strict Zod validation with automatic retry.",
  },
  {
    icon: GitBranch,
    title: "Deterministic Traversal",
    tag: "Zero LLM Control",
    description:
      "Pure TypeScript state machine governs every probe and prerequisite descent. Identical answers always yield an auditable path.",
  },
  {
    icon: Microscope,
    title: "KBTU Expert-Reviewed DAG",
    tag: "40-Node Curriculum",
    description:
      "Manually authored Grade 6-9 algebra graph and 12-15 misconception definitions grounded in real school worksheets and reviewed at KBTU.",
  },
  {
    icon: ShieldCheck,
    title: "Quote Verification Gate",
    tag: "Anti-Hallucination",
    description:
      "Every AI diagnosis must cite a verbatim substring from the student's actual work, verified programmatically before traversal begins.",
  },
];

export function LandingPageClient() {
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [previewStudent, setPreviewStudent] = useState<"studentA" | "studentB">(
    "studentA"
  );

  const activeStep = HOW_IT_WORKS_STEPS[activeStepIndex];
  const activePreview = DEMO_CASES_PREVIEW[previewStudent];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <SiteHeader />

      {/* Hero Section */}
      <section className="bg-instrument-grid relative overflow-hidden border-b border-[var(--border-hairline)]">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="space-y-6 lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent-primary)]">
              <Compass className="h-3.5 w-3.5" />
              <span>ConstructEd 2026 • Understand &amp; Diagnose</span>
            </div>

            <h1 className="text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:leading-[1.08]">
              Don&apos;t just mark it wrong.{" "}
              <span className="text-[var(--accent-primary)]">Trace why.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[var(--text-muted)]">
              Gap Map inspects a student&apos;s step-by-step algebra work,
              isolates the exact line where reasoning diverged, and walks a
              prerequisite knowledge graph downward via targeted micro-probes to
              pinpoint and remediate the deepest foundational gap.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/app"
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-secondary)]"
              >
                <span>Launch Diagnostic Workspace</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/app?preset=case-a-sign-error"
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)]"
              >
                <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
                <span>Run 1-Click Demo</span>
              </Link>

              <Link
                href="/app?mode=check"
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] px-4 py-2.5 text-sm font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <Target className="h-4 w-4" />
                <span>Knowledge Check</span>
              </Link>
            </div>
          </motion.div>

          {/* Interactive Symptom-to-Root Chain Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: "easeOut" }}
            className="lg:col-span-6"
          >
            <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 shadow-2xl">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    Same Wrong Answer, Two Different Roots
                  </p>
                  <p className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                    {activePreview.problem}
                  </p>
                </div>
                <div className="flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewStudent("studentA")}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      previewStudent === "studentA"
                        ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    Student A
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewStudent("studentB")}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      previewStudent === "studentB"
                        ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    Student B
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    Verbatim Error Quote
                  </span>
                  <p className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                    {activePreview.errorLine}
                  </p>
                </div>

                {/* Animated Prerequisite Descent */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--status-mastered-text)]">
                        Surface Symptom • Mastered
                      </span>
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        {activePreview.symptom}
                      </p>
                    </div>
                    <CheckCircle2 className="h-4 w-4 text-[var(--status-mastered-text)]" />
                  </div>

                  <div className="flex justify-center">
                    <div className="h-4 w-px bg-[var(--border-strong)]" />
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--status-suspected-text)]">
                        Intermediate Layer • Probed
                      </span>
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        {activePreview.intermediate}
                      </p>
                    </div>
                    <Layers className="h-4 w-4 text-[var(--status-suspected-text)]" />
                  </div>

                  <div className="flex justify-center">
                    <div className="h-4 w-px bg-[var(--accent-primary)]" />
                  </div>

                  <motion.div
                    key={previewStudent}
                    initial={{ opacity: 0.5, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 24 }}
                    className="flex items-center justify-between rounded-lg border border-rose-500/50 bg-rose-500/15 px-3.5 py-3"
                  >
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--status-gap-text)]">
                        Confirmed Root Gap
                      </span>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {activePreview.root}
                      </p>
                    </div>
                    <span className="rounded-md bg-rose-500/20 px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--status-gap-text)]">
                      Remediate
                    </span>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-b border-[var(--border-hairline)] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-primary)]">
              Diagnostic Workflow
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              From surface mistake to root-cause mastery in three stages.
            </h2>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              {HOW_IT_WORKS_STEPS.map((item, idx) => {
                const isActive = idx === activeStepIndex;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveStepIndex(idx)}
                    className={`w-full rounded-xl border p-4 text-left transition-all ${
                      isActive
                        ? "border-[var(--accent-primary)] bg-[var(--bg-surface)] shadow-lg"
                        : "border-[var(--border-hairline)] bg-transparent hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)]/50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono text-xs font-semibold ${
                          isActive
                            ? "text-[var(--accent-primary)]"
                            : "text-[var(--text-muted)]"
                        }`}
                      >
                        {item.step}
                      </span>
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-1 pl-7 text-xs text-[var(--text-muted)]">
                      {item.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>

            <motion.div
              key={activeStep.step}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 lg:col-span-7"
            >
              <div>
                <span className="font-mono text-xs text-[var(--accent-primary)]">
                  STAGE {activeStep.step}
                </span>
                <h3 className="mt-2 text-xl font-semibold text-[var(--text-primary)]">
                  {activeStep.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                  {activeStep.description}
                </p>
              </div>

              <div className="mt-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  {activeStep.detailTitle}
                </p>
                <div className="space-y-1.5 font-mono text-xs text-[var(--text-primary)]">
                  {activeStep.detailLines.map((line) => (
                    <div
                      key={line}
                      className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5"
                    >
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Why It Was Built & Who It's For */}
      <section
        id="who-its-for"
        className="border-b border-[var(--border-hairline)] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-primary)]">
              Why It Was Built
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Built for cumulative mastery, not answer-key grading.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
              <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)]">
                <GraduationCap className="h-4 w-4 text-[var(--accent-primary)]" />
              </div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Grade 6–9 Students
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                Stops students from believing they are &ldquo;bad at math&rdquo;
                when a quadratic error is actually an unresolved Grade 6
                signed-number or fraction gap.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
              <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)]">
                <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" />
              </div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Independent Learners
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                Provides immediate, non-judgmental step-level diagnosis and
                2-minute micro-remediation without requiring an account or
                personal tutor.
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
              <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)]">
                <UserCheck className="h-4 w-4 text-[var(--accent-primary)]" />
              </div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Math Educators
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                Scales Bloom&apos;s Mastery Learning (1968) and Guskey&apos;s
                formative diagnostics (1997) to classrooms where teachers cannot
                inspect every line of 30 students&apos; scratch work.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture & Research */}
      <section id="architecture" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-primary)]">
                Architecture &amp; Validation
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                Separating semantic reasoning from graph control.
              </h2>
            </div>
            <div className="flex gap-4 font-mono text-xs">
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2">
                <span className="block text-[var(--text-muted)]">
                  Tutor Agreement
                </span>
                <span className="text-base font-semibold text-emerald-400">
                  85% (17/20)
                </span>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2">
                <span className="block text-[var(--text-muted)]">
                  Re-test Solve Rate
                </span>
                <span className="text-base font-semibold text-[var(--accent-primary)]">
                  0% -&gt; 87.5%
                </span>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ARCHITECTURE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <Icon className="h-4 w-4 text-[var(--accent-primary)]" />
                    <span className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                      {pillar.tag}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-center gap-2.5">
            <BrandLogo size={24} />
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Gap Map • ConstructEd 2026 Track: Understand &amp; Diagnose
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
            <Link
              href="/app"
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              Diagnostic Workspace
            </Link>
            <Link
              href="/app?mode=check"
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              Knowledge Check
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
