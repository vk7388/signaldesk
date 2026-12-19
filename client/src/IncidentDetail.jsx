import React, { useState } from "react";
import {
  PanelRightClose,
  Pencil,
  Trash2,
  Radio,
  ArrowRight,
  MessageSquare,
} from "lucide-react";
import {
  Severity,
  Status,
  shortId,
  date,
  transitions,
} from "./incident-ui.jsx";
import { api } from "./api.js";
export function Detail({ item, close, edit, mutate, busy, error }) {
  const [next, setNext] = useState(transitions[item.status][0]);
  const [handoff, setHandoff] = useState("");
  const [note, setNote] = useState("");
  const [confirm, setConfirm] = useState(false);
  return (
    <aside className="detail" aria-label="Incident details">
      <div className="detail-top">
        <span className="eyebrow">{shortId(item)}</span>
        <button
          className="icon-button"
          aria-label="Close incident details"
          onClick={close}
        >
          <PanelRightClose size={21} />
        </button>
      </div>
      <div className="detail-title">
        <Severity value={item.severity} />
        <Status value={item.status} />
        <h2>{item.title}</h2>
        <p>{item.description}</p>
      </div>
      <div className="detail-meta">
        <div>
          <span>Service</span>
          <strong>{item.service}</strong>
        </div>
        <div>
          <span>Owner</span>
          <strong>{item.owner}</strong>
        </div>
        <div>
          <span>Reported</span>
          <strong>{date(item.createdAt)}</strong>
        </div>
        <div>
          <span>Last update</span>
          <strong>{date(item.updatedAt)}</strong>
        </div>
      </div>
      <div className="detail-tools">
        <button className="secondary" disabled={busy} onClick={edit}>
          <Pencil size={15} /> Edit details
        </button>
        {item.status === "Resolved" && (
          <button
            className="danger-link"
            disabled={busy}
            onClick={() => setConfirm(!confirm)}
          >
            <Trash2 size={15} /> Delete
          </button>
        )}
      </div>
      {confirm && (
        <div className="error">
          Permanently delete this resolved incident?
          <div className="inline-actions">
            <button className="secondary" onClick={() => setConfirm(false)}>
              Cancel
            </button>
            <button
              className="danger"
              disabled={busy}
              onClick={() =>
                mutate(
                  () => api.remove(item._id, item.version),
                  "Incident deleted",
                )
              }
            >
              Delete incident
            </button>
          </div>
        </div>
      )}
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      <section className="detail-section">
        <h3>
          <Radio size={16} /> Update status
        </h3>
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            await mutate(
              () =>
                api.status(item._id, {
                  status: next,
                  note: handoff,
                  version: item.version,
                }),
              "Status updated",
            );
          }}
        >
          <label>
            Move to
            <select
              aria-label="Move to"
              value={next}
              onChange={(event) => setNext(event.target.value)}
            >
              {transitions[item.status].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <label>
            Handoff note
            <textarea
              rows={2}
              value={handoff}
              onChange={(event) => setHandoff(event.target.value)}
              required
              minLength={3}
              maxLength={500}
              placeholder="What changed or what should happen next?"
            />
          </label>
          <button className="primary full" disabled={busy}>
            Update status <ArrowRight size={15} />
          </button>
        </form>
      </section>
      <section className="detail-section">
        <h3>
          <MessageSquare size={16} /> Activity timeline
        </h3>
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            if (
              await mutate(
                () => api.note(item._id, { note, version: item.version }),
                "Note added",
              )
            )
              setNote("");
          }}
        >
          <label>
            Add a note
            <textarea
              rows={2}
              required
              minLength={3}
              maxLength={500}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Share an observation…"
            />
          </label>
          <button className="secondary full" disabled={busy}>
            Add note
          </button>
        </form>
        <ol className="timeline">
          {[...item.events].reverse().map((entry, index) => (
            <li key={index}>
              <span className="timeline-dot" />
              <div>
                <strong>
                  {
                    {
                      created: "Reported",
                      status: "Status changed",
                      note: "Note added",
                      edited: "Details edited",
                    }[entry.type]
                  }
                </strong>
                <p>{entry.message}</p>
                <small>{date(entry.at)}</small>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </aside>
  );
}
