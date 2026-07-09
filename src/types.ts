import { ReactNode } from "react";
import { Zap, Target, Brain, Handshake, BarChart3, LifeBuoy, type LucideIcon } from "lucide-react";

// TODO(teammate) — brainstormed follow-ups for this file, not yet built:
//  - `Mission` (legacy, frontend-only) and `UIBlock`'s `PathViewBlock`/`PathMilestoneView` (new,
//    backend-persisted) model the same underlying idea — a goal broken into trackable steps — with
//    completely separate shapes and zero shared fields. See the matching TODO in App.tsx/
//    AssistantScreen.tsx/PathBlocks.tsx for the bigger context; this is the type-level version of
//    that same gap. A shared base interface (or a migration off Mission entirely) would remove a lot
//    of duplicate rendering/state-sync logic across the app.
//  - No i18n string typing anywhere — every block/card interface stores raw display strings (title,
//    reasons[], text, etc.) rather than translation keys, so localization has to happen either at the
//    server (pre-translated strings per block) or via a blanket client-side translation layer over
//    free text — worth deciding which before uz/ru localization work starts.

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
}

export interface UserDataset {
  detectedGoals: string[];
  characteristics: string[];
  preferredPaths: string[];
  quizAnswers: Record<string, string>;
  lastAnalyzed: string;
}

export type AdvisoryStyle =
  | "Direct"
  | "Action-Oriented"
  | "Mentor"
  | "Coach"
  | "Professional"
  | "Crisis Support";

export const ADVISORY_STYLES: { value: AdvisoryStyle; label: string; desc: string; icon: LucideIcon }[] = [
  { value: "Direct",          label: "Direct",         desc: "Just the facts. No padding, no empathy preamble.", icon: Zap },
  { value: "Action-Oriented", label: "Action Mode",    desc: "Verbs only. What to do right now.", icon: Target },
  { value: "Mentor",          label: "Mentor",         desc: "\"In your shoes, I'd…\" — personal & opinionated.", icon: Brain },
  { value: "Coach",           label: "Coach",          desc: "Guides you to your own answer. Warm Socratic.", icon: Handshake },
  { value: "Professional",    label: "Professional",   desc: "Structured analysis with rationale & timeline.", icon: BarChart3 },
  { value: "Crisis Support",  label: "Crisis Support", desc: "Warm acknowledgment + immediate action.", icon: LifeBuoy },
];

export interface Task {
  id: string;
  title: string;
  completed: boolean;
}

export interface Milestone {
  id: string;
  title: string;
  tasks: Task[];
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  domain: 'education' | 'work' | 'legal' | 'finance' | 'health' | 'family';
  situationSummary: string;
  deadline?: string;
  duration: string;
  progress: number; // 0 to 100
  estimatedTime?: string;
  streakCount: number;
  category: string;
  milestones: Milestone[];
  recommendations: string[];
}

export type AiMode = "normal" | "expert" | "max";

export interface ResponseCard {
  type: "resource" | "action" | "step" | "warning" | "insight" | "media";
  title: string;
  subtitle?: string;
  body?: string;
  url?: string;
  applyUrl?: string;   // separate "Apply" link (official apply / details page)
  imageUrl?: string;
  urgency?: "high" | "medium" | "low";
  icon?: string;
  step?: number;
  meta?: string;          // small chip, e.g. "Deadline: 2026-03-15"
  badge?: string;         // type/category tag, e.g. "scholarship"
  opportunityId?: string; // when set, the card can build a tailored mission plan
}

// ─── Path Engine typed UI blocks (backend §5 primitives) ──────────────────────
export interface PathStepView {
  id: string;
  ord: number;
  instruction: string;
  status: string;
  deadline?: string;
  opportunity?: {
    id: string; title: string; organization?: string; location?: string;
    url?: string; applyUrl?: string; image?: string; deadline?: string;
  };
  trust?: { score: number; warn: boolean };
}

export interface FailureMode { mode: string; mitigation: string; salvage: string; }

export interface WarningBlock {
  type: "warning_card";
  severity: "high" | "medium" | "low";
  title: string;
  reasons: string[];
  opportunityId?: string;
  trustScore?: number;
  proceedAction?: string;
  alternativeAction?: string;
}

export interface PathMilestoneView {
  id: string;
  ord: number;
  title: string;
  doneCondition: string;
  verificationType?: string;
  estDays?: number;
  status: string; // locked | active | done | failed | skipped
  dependsOn: number[];
  carriedOver: boolean;
  failureModes?: FailureMode[];
  expanded: boolean;
  steps: PathStepView[];
  warning?: WarningBlock;
}

export interface RubricVerdict { name: string; recommendedDirection?: string; keyConcern?: string; }

export interface DecisionBlock {
  type: "decision_card";
  problemId: string;
  reformulated: string;
  strategy?: string;
  disagreement?: string;
  rationaleLine?: string;
  rubrics?: RubricVerdict[];
  options: { title: string; action: string; pros?: string[]; cons?: string[] }[];
  commitAction?: { label: string; problemId: string };
}

export interface ArtifactVersion { note?: string; createdAt?: string; content: string; }

export interface ArtifactEditorBlock {
  type: "artifact_editor";
  artifactId: string;
  artifactType: string;   // cv | letter | essay | answer
  title?: string;
  draft: string;
  inlineEdit?: boolean;
  versions: ArtifactVersion[];
}

export interface ProgressReflectionBlock {
  type: "progress_reflection";
  pathId: string;
  moved: string[];
  stalled: string[];
  healthScore: number;
  proposedAdjustment: string;
}

export interface PathViewBlock {
  type: "path_view";
  pathId: string;
  problemId: string;
  status: string;
  rationale?: string;
  reformulated?: string;
  strategy?: string;
  preserved?: string;
  milestones: PathMilestoneView[];
}

export interface SalvageBlock {
  type: "salvage_card";
  acknowledgment: string;
  gains: string[];
  preserved: string;
  nextStep?: string;
}

export interface TruthBlock {
  type: "truth_card";
  closedDirection: string;
  blockingConstraint: string;
  whatWouldChange: string;
  alternatives: { title: string; fit: number }[];
}

export interface ChatTextBlock { type: "chat_text"; text: string; }

export interface PathHistoryRow {
  pathId: string;
  status: string; // active | replanned | completed
  compiledAt?: string;
  supersedesPathId?: string;
  milestonesDone: number;
  milestonesTotal: number;
}

export interface PathHistoryBlock {
  type: "path_history";
  paths: PathHistoryRow[];
}

export type UIBlock =
  | WarningBlock
  | DecisionBlock
  | PathViewBlock
  | SalvageBlock
  | TruthBlock
  | ArtifactEditorBlock
  | ProgressReflectionBlock
  | PathHistoryBlock
  | ChatTextBlock;

/** Action a Path block can dispatch back to the engine. */
export type PathActionKind =
  | "compile" | "milestoneDone" | "milestoneFail" | "milestoneSkip" | "report"
  | "adjust" | "warningOverride" | "pathHistory"
  | "artifactGenerate" | "artifactSave" | "artifactRevise" | "artifactDelete";

export type MessageRole = "user" | "assistant";

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
  missionId?: string;
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: string;
  topic?: string;         // e.g. "job_search", "education", "startup", "housing"
  topicLabel?: string;    // human-readable label for the topic chip
  missionId?: string;
  hasInteractiveCard?: boolean;
  cardData?: {
    type: "checklist" | "table" | "roadmap" | "progress" | "exercise";
    title?: string;
    items?: string[] | { key: string; value: string }[] | any[];
  };
  suggestedCase?: {
    title: string;
    domain: "education" | "work" | "legal" | "finance" | "health" | "family";
    summary: string;
  };
  quizQuestions?: QuizQuestion[];
  imageUrl?: string;
  cards?: ResponseCard[];
  blocks?: UIBlock[];      // Path Engine typed UI blocks (decision/path/warning/salvage/truth)
  crisis?: boolean;        // crisis interceptor care response — render calmly, no actions
}

export interface IntelligenceItem {
  id: string;
  title: string;
  summary: string;
  category: string;
  source: string;
  aiAnalysis: string;
  saved?: boolean;
}

export interface SmartNotification {
  id: string;
  title: string;
  description: string;
  type: "reminder" | "reflection" | "deadline" | "achievement";
  timestamp: string;
  read: boolean;
  missionId?: string;
}

export interface Achievement {
  id: string;
  type: 'language_cert' | 'degree' | 'work_exp' | 'skill' | 'document';
  title: string;
  value: string;
  issuedBy: string;
  validUntil?: string;
  verified: boolean;
}

export interface UserProfile {
  name: string;
  location: string;
  currentGoal?: string;
  interests: string[];
  goals: string[];
  responseStyle: string;
  streakCount: number;
  learningProgress: number; // 0 to 100
  userDataset?: UserDataset;
  plan?: "free" | "pro" | "family";
  plan_renews_at?: string;
  referral_code?: string;
  language?: "uz" | "ru" | "en";
  stats: {
    activeMissions: number;
    completedMissions: number;
    hoursTracked: number;
    aiConsultations: number;
  };
  achievements: Achievement[];
  settings: {
    darkMode: boolean;
    notificationsEnabled: boolean;
    voiceEnabled?: boolean;
    voiceName: "Zephyr" | "Kore" | "Puck" | "Fenrir" | "Charon";
    handsFreeMode: boolean;
    style: AdvisoryStyle;
  };
}
