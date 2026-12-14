"use client";

import { Fragment, useId, useMemo, useState } from "react";
import { wordDiffMarks, type RevisionCounts, type RevisionRow } from "../lib/revision-diff";

type Props = {
  rows: RevisionRow[];
  counts: RevisionCounts;
  originalSentences: string[];
  finalSentences: string[];
};

const kindLabel: Record<RevisionRow["kind"], string> = {
  unchanged: "Unchanged",
  edited: "Edited",
  added: "Added in final",
  removed: "Removed from draft",
};

const COLLAPSE_LENGTH = 220;

function MarkedText({ tokens, changed, side }: { tokens: string[]; changed: boolean[]; side: "original" | "final" }) {
  return (
    <>
      {tokens.map((token, index) =>
        changed[index] && token.trim() ? (
          <mark key={index} className={side === "original" ? "diff-del" : "diff-ins"}>
            {token}
          </mark>
        ) : (
          <Fragment key={index}>{token}</Fragment>
        ),
      )}
    </>
  );
}

function RevisionRowView({
  row,
  expanded,
  onToggle,
}: {
  row: RevisionRow;
  expanded: boolean;
  onToggle: () => void;
}) {
  const marks = useMemo(
    () => (row.kind === "edited" ? wordDiffMarks(row.original, row.final) : undefined),
    [row],
  );
  const isLong =
    (row.kind === "edited" && (row.original.length > COLLAPSE_LENGTH || row.final.length > COLLAPSE_LENGTH)) ||
    (row.kind === "removed" && row.original.length > COLLAPSE_LENGTH) ||
    (row.kind === "added" && row.final.length > COLLAPSE_LENGTH);
  const collapsible = isLong;
  const collapsed = collapsible && !expanded;

  const originalText =
    row.kind === "removed" || row.kind === "edited" || row.kind === "unchanged" ? row.original : undefined;
  const finalText =
    row.kind === "added" || row.kind === "edited" || row.kind === "unchanged" ? row.final : undefined;

  return (
    <li className={`revision-row revision-row-${row.kind}`} data-kind={row.kind}>
      <div className="revision-row-tag">
        <span className="revision-kind">{kindLabel[row.kind]}</span>
        {collapsible && (
          <button type="button" className="revision-show" aria-expanded={expanded} onClick={onToggle}>
            {expanded ? "Hide" : "Show"}
          </button>
        )}
      </div>
      <div className="revision-cells">
        <div className="revision-cell">
          <span className="revision-cell-label">Original draft: </span>
          {originalText === undefined ? (
            <span className="revision-empty">—</span>
          ) : collapsed ? (
            <span className="revision-collapsed-text">{originalText.slice(0, 90)}…</span>
          ) : row.kind === "edited" && marks ? (
            <MarkedText tokens={marks.original} changed={marks.originalChanged} side="original" />
          ) : (
            (originalText ?? "")
          )}
        </div>
        <div className="revision-cell">
          <span className="revision-cell-label">Final: </span>
          {finalText === undefined ? (
            <span className="revision-empty">—</span>
          ) : row.kind === "edited" && marks ? (
            <MarkedText tokens={marks.final} changed={marks.finalChanged} side="final" />
          ) : (
            (finalText ?? "")
          )}
        </div>
      </div>
    </li>
  );
}

export function RevisionCompare({ rows, counts, originalSentences, finalSentences }: Props) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | RevisionRow["kind"]>("all");
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set());
  const baseId = useId().replace(/:/g, "");
  const panelId = `${baseId}-panel`;
  const summaryId = `${baseId}-summary`;

  const visibleRows = useMemo(
    () =>
      rows
        .map((row, index) => ({ row, index }))
        .filter(({ row }) => filter === "all" || row.kind === filter),
    [rows, filter],
  );

  const filterOptions: Array<{ value: "all" | RevisionRow["kind"]; label: string }> = [
    { value: "all", label: "Each sentence" },
    { value: "unchanged", label: "Unchanged" },
    { value: "edited", label: "Edited" },
    { value: "added", label: "Added" },
    { value: "removed", label: "Removed" },
  ];

  function toggleRow(index: number) {
    setExpanded((previous) => {
      const next = new Set(previous);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  return (
    <section className="revision-compare no-print" aria-labelledby={summaryId}>
      <div className="revision-compare-head">
        <p className="revision-summary" id={summaryId}>
          Compared with the original draft: {counts.unchanged} sentences unchanged, {counts.edited} edited,{" "}
          {counts.added} added, and {counts.removed} removed.
        </p>
        <button
          type="button"
          className="revision-toggle"
          aria-pressed={open}
          aria-expanded={open}
          aria-controls={panelId}
          aria-describedby={summaryId}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Hide comparison" : "Compare with original draft"}
        </button>
      </div>
      {open && (
        <div className="revision-panel" id={panelId}>
          <p className="revision-note">
            The final essay above is unchanged. This view lines the original draft up against it sentence by
            sentence; the final itself was revised over several passes, so treat the pairings as a reading aid
            rather than a step-by-step record. Media and captions, which do not differ between drafts, are left
            out.
          </p>
          <div className="revision-filters" role="group" aria-label="Filter the comparison">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                className="revision-filter"
                aria-pressed={filter === option.value}
                onClick={() => setFilter(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="revision-columns-head" aria-hidden="true">
            <span>Original draft</span>
            <span>Final</span>
          </div>
          <ol className="revision-list">
            {visibleRows.map(({ row, index }) => (
              <RevisionRowView
                key={index}
                row={row}
                expanded={expanded.has(index)}
                onToggle={() => toggleRow(index)}
              />
            ))}
          </ol>
          <details className="revision-full">
            <summary>Read each version in full</summary>
            <div className="revision-full-grid">
              <div>
                <h3>Original draft</h3>
                {originalSentences.map((text, sentenceIndex) => (
                  <p key={sentenceIndex}>{text}</p>
                ))}
              </div>
              <div>
                <h3>Final</h3>
                {finalSentences.map((text, sentenceIndex) => (
                  <p key={sentenceIndex}>{text}</p>
                ))}
              </div>
            </div>
          </details>
        </div>
      )}
    </section>
  );
}
