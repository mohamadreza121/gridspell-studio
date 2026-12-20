import { useEffect, useRef, useState, type ReactNode } from "react";
import { Download, History, Undo2, X } from "lucide-react";
import s from "./Demo.module.css";
import w from "./Workspace.module.css";

// Only keep the current visitor's changes in memory. Reset demo remounts the view.
export function useWorkspace<T>(initial: T) {
  const [entries, setEntries] = useState([{ data: initial, note: "" }]);
  const current = entries[entries.length - 1];
  return {
    data: current.data,
    commit(data: T, note: string) {
      setEntries((previous) => [...previous, { data, note }]);
    },
    log: entries.slice(1).map((entry) => entry.note),
    undo() {
      setEntries((previous) => (previous.length > 1 ? previous.slice(0, -1) : previous));
    }
  };
}

export function Sheet({
  title,
  onDismiss,
  children
}: {
  title: string;
  onDismiss: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={w.sheet}
      aria-label={title}
      onCancel={onDismiss}
      onClick={(event) => {
        if (event.target === event.currentTarget) onDismiss();
      }}
    >
      <div>
        <header>
          <h2>{title}</h2>
          <button type="button" aria-label="Close panel" onClick={onDismiss}>
            <X size={20} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

type Rows = (string | number)[][];
function download(name: string, rows: Rows) {
  const csv = rows
    .map((row) =>
      row
        .map((value) => {
          // Keep visitor-entered values as text when a spreadsheet opens the file.
          const text = String(value);
          const safe =
            typeof value === "string" && /^\s*[=+@-]/.test(text) ? "'" + text : text;
          return '"' + safe.replaceAll('"', '""') + '"';
        })
        .join(",")
    )
    .join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" })
  );
  link.download = name + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

export function WorkBar({
  workspace,
  report,
  rows,
  title,
  detail,
  children
}: {
  workspace: { log: string[]; undo: () => void };
  report: string;
  rows: Rows;
  title: string;
  detail: string;
  children?: ReactNode;
}) {
  const [show, setShow] = useState(false);
  const { log, undo } = workspace;
  return (
    <div className={w.bar}>
      <div className={w.signal}>
        <strong>{title}</strong>
        <small>{detail}</small>
      </div>
      {children}
      <div className={w.tools}>
        <button
          type="button"
          disabled={!log.length}
          onClick={undo}
          title={log.length ? "Undo " + log.at(-1) : "No changes yet"}
        >
          <Undo2 size={15} /> Undo
        </button>
        <button type="button" onClick={() => setShow(true)}>
          <History size={15} /> Activity{log.length ? " · " + log.length : ""}
        </button>
        <button
          type="button"
          onClick={() => download(report, rows)}
          aria-label="Export CSV"
          title={`Export ${report}.csv`}
        >
          <Download size={15} /> CSV
        </button>
      </div>
      {show && (
        <Sheet title="Activity" onDismiss={() => setShow(false)}>
          <p>Changes in this demo last until you reset or leave the page.</p>
          {log.length ? (
            <>
              <ol reversed className={w.log}>
                {[...log].reverse().map((note, i) => (
                  <li key={log.length - i}>{note}</li>
                ))}
              </ol>
              <button className={s.action} onClick={undo}>
                <Undo2 size={16} /> Undo last change
              </button>
            </>
          ) : (
            <p>No changes yet. Try an action to see it here.</p>
          )}
        </Sheet>
      )}
    </div>
  );
}

export function Search({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <input
      type="search"
      className={w.search}
      aria-label={label}
      placeholder={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
