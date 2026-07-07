import React, { useState } from "react";
import {
  AlertTriangle, CheckCircle2, Circle, Lock, XCircle, ShieldAlert, Compass,
  ChevronDown, ChevronRight, Flag, LifeBuoy, ArrowRight, ExternalLink,
  FileText, Save, Sparkles, Scale, TrendingUp, ShieldCheck, HeartPulse, Activity,
  SkipForward, Trash2, History, Pencil,
} from "lucide-react";
import {
  UIBlock, DecisionBlock, PathViewBlock, WarningBlock, SalvageBlock, TruthBlock,
  ChatTextBlock, PathMilestoneView, PathActionKind, ArtifactEditorBlock, ProgressReflectionBlock,
  PathHistoryBlock,
} from "../types";

// TODO(teammate) — brainstormed follow-ups for this file, still not built (decision-card adjust input,
// warning-override logging, milestone skip, and artifact delete now ARE wired — see below):
//  - HIGH PRIORITY, please verify with Sanjar: check whether Mission cards (SmartCard/QuizCard in
//    AssistantScreen.tsx, driven by data.ts + old chat flow) and these Path Engine blocks are the two
//    systems he means by "there was one request and it is working wrong" — they render side-by-side
//    in the same chat with different visual language (rounded cards vs. the older SmartCard style).
//    App.tsx now bridges a compiled Path into a Mission card so at least the Missions tab is unified —
//    see App.tsx's TODO for what's still separate (the chat-message rendering itself).
//  - No localization — every string here (labels, button text, "Draft a document") is English-only.
//  - No loading/error state per block — e.g. clicking "Mark done" or "artifactGenerate" just disables
//    buttons via the shared `busy` flag; a failed action gives no visible in-card feedback, only a
//    toast from App.tsx that's easy to miss.
export type PathAction = (kind: PathActionKind, payload: Record<string, any>) => void;

interface Props {
  blocks: UIBlock[];
  onAction: PathAction;
  busy?: boolean;
}

/** Renders the Path Engine's typed UI blocks (§5) and dispatches their actions. */
export const PathBlocks: React.FC<Props> = ({ blocks, onAction, busy }) => (
  <div className="space-y-3">
    {blocks.map((b, i) => {
      switch (b.type) {
        case "decision_card": return <DecisionCard key={i} block={b} onAction={onAction} busy={busy} />;
        case "path_view":     return <PathView key={i} block={b} onAction={onAction} busy={busy} />;
        case "warning_card":  return <WarningCard key={i} block={b} onAction={onAction} />;
        case "salvage_card":  return <SalvageCard key={i} block={b} />;
        case "truth_card":    return <TruthCard key={i} block={b} />;
        case "artifact_editor": return <ArtifactEditor key={i} block={b} onAction={onAction} busy={busy} />;
        case "progress_reflection": return <ProgressReflection key={i} block={b} />;
        case "path_history":  return <PathHistory key={i} block={b} />;
        case "chat_text":     return <p key={i} className="text-brand-text-primary whitespace-pre-wrap">{(b as ChatTextBlock).text}</p>;
        default:              return null;
      }
    })}
  </div>
);

// ─── Decision Card (confirm the reformulated problem) ─────────────────────────
const DecisionCard: React.FC<{ block: DecisionBlock; onAction: PathAction; busy?: boolean }> = ({ block, onAction, busy }) => {
  const [adjusting, setAdjusting] = useState(false);
  const [feedback, setFeedback] = useState("");
  return (
    <div className="rounded-2xl border border-brand-border bg-brand-card p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-2 text-brand-accent">
        <Compass className="w-4 h-4" />
        <span className="text-xs font-semibold uppercase tracking-wide">Is this your situation?</span>
      </div>
      <p className="text-brand-text-primary font-medium leading-snug">{block.reformulated}</p>
      {block.strategy && (
        <div className="mt-3">
          <div className="text-[11px] font-semibold text-brand-text-muted uppercase">Strategy</div>
          <p className="text-sm text-brand-text-secondary">{block.strategy}</p>
        </div>
      )}
      {block.disagreement && (
        <div className="mt-3 rounded-xl bg-brand-subtle/60 p-3">
          <div className="text-[11px] font-semibold text-brand-text-muted uppercase mb-1">The honest tradeoff</div>
          <p className="text-sm text-brand-text-secondary">{block.disagreement}</p>
        </div>
      )}
      {block.rubrics && block.rubrics.length > 0 && (
        <details className="mt-3 group">
          <summary className="cursor-pointer text-xs text-brand-text-muted hover:text-brand-text-secondary">
            Weighed from 4 angles
          </summary>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {block.rubrics.map((r, i) => (
              <div key={i} className="rounded-lg border border-brand-border/70 p-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-text-primary">
                  {RUBRIC_ICON[r.name] || <Activity className="w-3.5 h-3.5" />} {r.name}
                </div>
                {r.recommendedDirection && <p className="mt-0.5 text-[11px] text-brand-text-secondary">→ {r.recommendedDirection}</p>}
                {r.keyConcern && <p className="mt-0.5 text-[11px] text-brand-text-muted">⚠ {r.keyConcern}</p>}
              </div>
            ))}
          </div>
        </details>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          disabled={busy}
          onClick={() => onAction("compile", { problemId: block.commitAction?.problemId || block.problemId })}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-accent text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition"
        >
          {block.commitAction?.label || "Build my path"} <ArrowRight className="w-4 h-4" />
        </button>
        {!adjusting ? (
          <button disabled={busy} onClick={() => setAdjusting(true)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-brand-border text-brand-text-secondary text-xs font-semibold hover:border-brand-accent hover:text-brand-accent disabled:opacity-50">
            <Pencil className="w-3.5 h-3.5" /> Not quite — let me adjust
          </button>
        ) : (
          <div className="flex items-center gap-1.5 w-full mt-1">
            <input value={feedback} onChange={e => setFeedback(e.target.value)}
              placeholder="what's off? e.g. I actually have 2 kids, not 0"
              className="flex-1 px-2.5 py-1.5 rounded-lg border border-brand-border bg-brand-bg text-xs text-brand-text-primary" />
            <button disabled={busy || !feedback.trim()}
              onClick={() => { onAction("adjust", { problemId: block.problemId, feedback }); setAdjusting(false); setFeedback(""); }}
              className="px-3 py-1.5 rounded-lg bg-brand-accent text-white text-xs font-semibold disabled:opacity-40">
              Re-propose
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Path View (milestone DAG) ────────────────────────────────────────────────
const PathView: React.FC<{ block: PathViewBlock; onAction: PathAction; busy?: boolean }> = ({ block, onAction, busy }) => {
  const done = block.milestones.filter(m => m.status === "done").length;
  const total = block.milestones.length;
  return (
    <div className="rounded-2xl border border-brand-border bg-brand-card p-4 shadow-sm">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2 text-brand-accent">
          <Compass className="w-4 h-4" />
          <span className="text-xs font-semibold uppercase tracking-wide">Your path</span>
        </div>
        <span className="text-xs text-brand-text-muted">{done}/{total} done</span>
      </div>
      {block.reformulated && <p className="text-brand-text-primary font-medium leading-snug">{block.reformulated}</p>}
      {block.preserved && (
        <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-success/15 text-brand-success px-2.5 py-1 text-xs font-semibold">
          <LifeBuoy className="w-3.5 h-3.5" /> Preserved {block.preserved}
        </div>
      )}
      <div className="mt-3 space-y-2">
        {block.milestones.map(m => <MilestoneRow key={m.id} m={m} onAction={onAction} busy={busy} />)}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-[11px] text-brand-text-muted">Draft a document:</span>
        {(["cv", "letter", "essay"] as const).map(t => (
          <button key={t} disabled={busy}
            onClick={() => onAction("artifactGenerate", { artifactType: t, context: block.reformulated || "", pathId: block.pathId })}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-brand-border text-brand-text-secondary text-xs font-medium hover:border-brand-accent hover:text-brand-accent disabled:opacity-50">
            <FileText className="w-3 h-3" /> {t === "cv" ? "CV" : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
      {block.rationale && (
        <details className="mt-3 group">
          <summary className="cursor-pointer text-xs text-brand-text-muted hover:text-brand-text-secondary">Why this order?</summary>
          <p className="mt-1 text-xs text-brand-text-secondary">{block.rationale}</p>
        </details>
      )}
    </div>
  );
};

const RUBRIC_ICON: Record<string, React.ReactNode> = {
  Economic:       <Scale className="w-3.5 h-3.5 text-brand-accent" />,
  Career:         <TrendingUp className="w-3.5 h-3.5 text-brand-accent" />,
  Risk:           <ShieldCheck className="w-3.5 h-3.5 text-brand-accent" />,
  Sustainability: <HeartPulse className="w-3.5 h-3.5 text-brand-accent" />,
};

const STATUS_ICON: Record<string, React.ReactNode> = {
  done:   <CheckCircle2 className="w-4 h-4 text-brand-success" />,
  active: <Circle className="w-4 h-4 text-brand-accent" />,
  failed: <XCircle className="w-4 h-4 text-brand-danger" />,
  locked: <Lock className="w-4 h-4 text-brand-text-muted" />,
  skipped:<Circle className="w-4 h-4 text-brand-text-muted" />,
};

const MilestoneRow: React.FC<{ m: PathMilestoneView; onAction: PathAction; busy?: boolean }> = ({ m, onAction, busy }) => {
  const [open, setOpen] = useState(m.expanded);
  const [reason, setReason] = useState("");
  const [failing, setFailing] = useState(false);
  const dim = m.status === "locked" ? "opacity-60" : "";
  return (
    <div className={`rounded-xl border border-brand-border/70 ${dim}`}>
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center gap-2 p-3 text-left">
        {STATUS_ICON[m.status] || STATUS_ICON.locked}
        <span className="flex-1 text-sm font-medium text-brand-text-primary">
          {m.ord}. {m.title}
          {m.carriedOver && <span className="ml-2 text-[10px] font-semibold text-brand-success">✓ kept</span>}
        </span>
        {typeof m.estDays === "number" && <span className="text-[11px] text-brand-text-muted">~{m.estDays}d</span>}
        {open ? <ChevronDown className="w-4 h-4 text-brand-text-muted" /> : <ChevronRight className="w-4 h-4 text-brand-text-muted" />}
      </button>

      {open && (
        <div className="px-3 pb-3 space-y-2">
          <div className="text-xs text-brand-text-secondary">
            <span className="font-semibold text-brand-text-muted">Done when: </span>{m.doneCondition}
          </div>

          {m.warning && <WarningCard block={m.warning} onAction={onAction} compact />}

          {m.steps.length > 0 && (
            <ul className="space-y-1.5">
              {m.steps.map(s => (
                <li key={s.id} className="text-xs text-brand-text-secondary flex items-start gap-1.5">
                  <span className="mt-0.5">•</span>
                  <span className="flex-1">
                    {s.instruction}
                    {s.deadline && <span className="ml-1 text-brand-text-muted">(by {s.deadline})</span>}
                    {s.opportunity && (
                      <span className="mt-1 flex items-center gap-1.5">
                        {s.opportunity.url && (
                          <a href={s.opportunity.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-brand-accent hover:underline">
                            {s.opportunity.title} <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {s.trust?.warn && <ShieldAlert className="w-3.5 h-3.5 text-brand-danger" />}
                        {s.opportunity.id && (
                          <button onClick={() => onAction("report", { opportunityId: s.opportunity!.id })}
                            className="text-[10px] text-brand-text-muted hover:text-brand-danger underline">report</button>
                        )}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}

          {m.failureModes && m.failureModes.length > 0 && (
            <details className="text-xs">
              <summary className="cursor-pointer text-brand-text-muted">If this stalls…</summary>
              <ul className="mt-1 space-y-1">
                {m.failureModes.map((f, i) => (
                  <li key={i} className="text-brand-text-secondary">
                    <span className="font-medium">{f.mode}:</span> {f.mitigation}
                  </li>
                ))}
              </ul>
            </details>
          )}

          {m.status === "active" && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button disabled={busy} onClick={() => onAction("milestoneDone", { milestoneId: m.id })}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-success/15 text-brand-success text-xs font-semibold hover:bg-brand-success/25 disabled:opacity-50">
                <CheckCircle2 className="w-3.5 h-3.5" /> Mark done
              </button>
              <button disabled={busy} onClick={() => onAction("milestoneSkip", { milestoneId: m.id, reason: "blocked externally" })}
                title="Not your failure — e.g. office closed, program cancelled"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-subtle text-brand-text-secondary text-xs font-semibold hover:bg-brand-border disabled:opacity-50">
                <SkipForward className="w-3.5 h-3.5" /> Skip (blocked)
              </button>
              {!failing ? (
                <button onClick={() => setFailing(true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-danger/10 text-brand-danger text-xs font-semibold hover:bg-brand-danger/20">
                  <Flag className="w-3.5 h-3.5" /> Didn't work
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <input value={reason} onChange={e => setReason(e.target.value.slice(0, 200))} placeholder="what happened?"
                    maxLength={200}
                    className="px-2 py-1.5 rounded-lg border border-brand-border bg-brand-bg text-xs text-brand-text-primary w-40" />
                  <button disabled={busy} onClick={() => onAction("milestoneFail", { milestoneId: m.id, reason })}
                    className="px-3 py-1.5 rounded-lg bg-brand-danger text-white text-xs font-semibold disabled:opacity-50">
                    Recover
                  </button>
                  <button disabled={busy} onClick={() => { setFailing(false); setReason(""); }}
                    className="text-[11px] text-brand-text-muted hover:text-brand-text-secondary underline">
                    cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Warning Card (scam shield) ───────────────────────────────────────────────
const WarningCard: React.FC<{ block: WarningBlock; onAction: PathAction; compact?: boolean }> = ({ block, onAction, compact }) => {
  const [ack, setAck] = useState(false);
  return (
    <div className={`rounded-xl border border-brand-danger/40 bg-brand-danger/5 ${compact ? "p-3" : "p-4"}`}>
      <div className="flex items-center gap-2 text-brand-danger mb-1.5">
        <AlertTriangle className="w-4 h-4" />
        <span className="text-xs font-bold uppercase tracking-wide">{block.title}</span>
        {typeof block.trustScore === "number" && (
          <span className="ml-auto text-[11px] font-semibold">trust {Math.round(block.trustScore * 100)}%</span>
        )}
      </div>
      <ul className="space-y-1">
        {block.reasons.map((r, i) => (
          <li key={i} className="text-xs text-brand-text-secondary flex gap-1.5"><span>⚠</span><span>{r}</span></li>
        ))}
      </ul>
      {(block.proceedAction || block.alternativeAction) && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {block.alternativeAction && (
            <button className="px-3 py-1.5 rounded-lg bg-brand-accent text-white text-xs font-semibold hover:opacity-90">
              {block.alternativeAction}
            </button>
          )}
          {block.proceedAction && (
            <button
              onClick={() => { setAck(true); if (block.opportunityId) onAction("warningOverride", { opportunityId: block.opportunityId }); }}
              className="px-3 py-1.5 rounded-lg border border-brand-danger/40 text-brand-danger text-xs font-semibold hover:bg-brand-danger/10">
              {ack ? "Risk acknowledged" : block.proceedAction}
            </button>
          )}
          {block.opportunityId && (
            <button onClick={() => onAction("report", { opportunityId: block.opportunityId })}
              className="px-3 py-1.5 rounded-lg text-brand-text-muted text-xs font-semibold hover:text-brand-danger underline">
              Report this
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Salvage Card (after a failure) ───────────────────────────────────────────
const SalvageCard: React.FC<{ block: SalvageBlock }> = ({ block }) => (
  <div className="rounded-2xl border border-brand-border bg-brand-card p-4 shadow-sm">
    <div className="flex items-center gap-2 mb-2 text-brand-text-primary">
      <LifeBuoy className="w-4 h-4 text-brand-accent" />
      <span className="text-xs font-semibold uppercase tracking-wide">What you keep</span>
    </div>
    <p className="text-sm text-brand-text-primary">{block.acknowledgment}</p>
    <ul className="mt-3 space-y-1.5">
      {block.gains.map((g, i) => (
        <li key={i} className="text-sm text-brand-text-secondary flex items-start gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-brand-success mt-0.5 shrink-0" /><span>{g}</span>
        </li>
      ))}
    </ul>
    <div className="mt-3 flex items-center gap-2 text-xs">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-success/15 text-brand-success px-2.5 py-1 font-semibold">
        Preserved {block.preserved}
      </span>
      {block.nextStep && <span className="text-brand-text-muted">Next: {block.nextStep}</span>}
    </div>
  </div>
);

// ─── Truth Card (honest triage) ───────────────────────────────────────────────
const TruthCard: React.FC<{ block: TruthBlock }> = ({ block }) => (
  <div className="rounded-2xl border border-brand-border bg-brand-card p-4 shadow-sm">
    <div className="flex items-center gap-2 mb-2 text-brand-text-primary">
      <AlertTriangle className="w-4 h-4 text-brand-danger" />
      <span className="text-xs font-semibold uppercase tracking-wide">An honest read</span>
    </div>
    <p className="text-sm text-brand-text-primary"><span className="font-semibold">Closed: </span>{block.closedDirection}</p>
    <p className="text-sm text-brand-text-secondary mt-1"><span className="font-semibold">Because: </span>{block.blockingConstraint}</p>
    <p className="text-sm text-brand-text-secondary mt-1"><span className="font-semibold">What would change it: </span>{block.whatWouldChange}</p>
    {block.alternatives?.length > 0 && (
      <div className="mt-3">
        <div className="text-[11px] font-semibold text-brand-text-muted uppercase mb-1">What is open</div>
        <ul className="space-y-1">
          {block.alternatives.map((a, i) => (
            <li key={i} className="text-sm text-brand-text-secondary flex justify-between">
              <span>{a.title}</span><span className="text-brand-text-muted">{Math.round(a.fit * 100)}% fit</span>
            </li>
          ))}
        </ul>
      </div>
    )}
  </div>
);

// ─── Artifact Editor (CV / letter / essay) ────────────────────────────────────
const ArtifactEditor: React.FC<{ block: ArtifactEditorBlock; onAction: PathAction; busy?: boolean }> = ({ block, onAction, busy }) => {
  const [draft, setDraft] = useState(block.draft);
  const [revise, setRevise] = useState("");
  const [showVersions, setShowVersions] = useState(false);
  const dirty = draft !== block.draft;
  return (
    <div className="rounded-2xl border border-brand-border bg-brand-card p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-2 text-brand-accent">
        <FileText className="w-4 h-4" />
        <span className="text-xs font-semibold uppercase tracking-wide">{block.title || block.artifactType}</span>
        <span className="ml-auto text-[11px] text-brand-text-muted">v{block.versions?.length || 1}</span>
      </div>
      <textarea
        value={draft}
        onChange={e => setDraft(e.target.value)}
        className="w-full h-52 rounded-xl border border-brand-border bg-brand-bg p-3 text-sm text-brand-text-primary font-mono leading-relaxed resize-y focus:outline-none focus:border-brand-accent"
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button disabled={busy || !dirty} onClick={() => onAction("artifactSave", { artifactId: block.artifactId, content: draft })}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-accent text-white text-xs font-semibold hover:opacity-90 disabled:opacity-40">
          <Save className="w-3.5 h-3.5" /> Save version
        </button>
        <div className="flex items-center gap-1.5 flex-1 min-w-[200px]">
          <input value={revise} onChange={e => setRevise(e.target.value)} placeholder="revise: e.g. make it shorter, add my React project"
            className="flex-1 px-2.5 py-1.5 rounded-lg border border-brand-border bg-brand-bg text-xs text-brand-text-primary" />
          <button disabled={busy || !revise.trim()} onClick={() => { onAction("artifactRevise", { artifactId: block.artifactId, instruction: revise }); setRevise(""); }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-subtle text-brand-text-primary text-xs font-semibold hover:bg-brand-border disabled:opacity-40">
            <Sparkles className="w-3.5 h-3.5" /> Revise
          </button>
        </div>
        <button disabled={busy} onClick={() => onAction("artifactDelete", { artifactId: block.artifactId })}
          title="Delete this draft"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-brand-text-muted text-xs font-semibold hover:text-brand-danger hover:bg-brand-danger/10 disabled:opacity-40">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
      {block.versions && block.versions.length > 1 && (
        <details className="mt-2" open={showVersions} onToggle={e => setShowVersions((e.target as HTMLDetailsElement).open)}>
          <summary className="cursor-pointer text-xs text-brand-text-muted">{block.versions.length} versions</summary>
          <ul className="mt-1 space-y-0.5">
            {block.versions.map((v, i) => (
              <li key={i} className="text-[11px] text-brand-text-muted">v{i + 1} · {v.note || "edit"}{v.createdAt ? ` · ${new Date(v.createdAt).toLocaleDateString()}` : ""}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
};

// ─── Progress Reflection (weekly check-in) ─────────────────────────────────────
const ProgressReflection: React.FC<{ block: ProgressReflectionBlock }> = ({ block }) => {
  const h = block.healthScore;
  const color = h >= 66 ? "text-brand-success" : h >= 33 ? "text-brand-accent" : "text-brand-danger";
  return (
    <div className="rounded-2xl border border-brand-border bg-brand-card p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-2">
        <Activity className={`w-4 h-4 ${color}`} />
        <span className="text-xs font-semibold uppercase tracking-wide text-brand-text-primary">Weekly check-in</span>
        <span className={`ml-auto text-sm font-bold ${color}`}>{h}<span className="text-[11px] font-normal text-brand-text-muted">/100</span></span>
      </div>
      {block.moved.length > 0 && (
        <div className="text-xs text-brand-text-secondary mb-1"><span className="font-semibold text-brand-success">Moved:</span> {block.moved.join(", ")}</div>
      )}
      {block.stalled.length > 0 && (
        <div className="text-xs text-brand-text-secondary mb-1"><span className="font-semibold text-brand-text-muted">Open:</span> {block.stalled.join(", ")}</div>
      )}
      <div className="mt-2 rounded-xl bg-brand-subtle/60 p-2.5 text-xs text-brand-text-secondary">
        <span className="font-semibold text-brand-text-muted">Adjustment: </span>{block.proposedAdjustment}
      </div>
    </div>
  );
};

// ─── Path History (timeline of every path a user has compiled) ────────────────
const HISTORY_STATUS_LABEL: Record<string, string> = {
  active: "Active", replanned: "Replanned", completed: "Completed",
};

const PathHistory: React.FC<{ block: PathHistoryBlock }> = ({ block }) => (
  <div className="rounded-2xl border border-brand-border bg-brand-card p-4 shadow-sm">
    <div className="flex items-center gap-2 mb-2 text-brand-accent">
      <History className="w-4 h-4" />
      <span className="text-xs font-semibold uppercase tracking-wide">Your path history</span>
    </div>
    <ul className="space-y-2">
      {block.paths.map(p => (
        <li key={p.pathId} className="flex items-center gap-2 text-sm">
          <span className={`w-2 h-2 rounded-full ${p.status === "active" ? "bg-brand-accent" : p.status === "completed" ? "bg-brand-success" : "bg-brand-text-muted"}`} />
          <span className="flex-1 text-brand-text-primary">
            {HISTORY_STATUS_LABEL[p.status] || p.status}
            {p.supersedesPathId && <span className="text-brand-text-muted"> · recompiled</span>}
          </span>
          <span className="text-xs text-brand-text-muted">{p.milestonesDone}/{p.milestonesTotal}</span>
          {p.compiledAt && <span className="text-[11px] text-brand-text-muted">{new Date(p.compiledAt).toLocaleDateString()}</span>}
        </li>
      ))}
    </ul>
  </div>
);

export default PathBlocks;
