import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { defaults, severities } from "./incident-ui.jsx";
export function IncidentForm({ initial, onClose, onSubmit, busy, error }) {
  const [data, setData] = useState(
    initial
      ? {
          title: initial.title,
          service: initial.service,
          severity: initial.severity,
          description: initial.description,
          owner: initial.owner,
        }
      : defaults,
  );
  const set = (event) =>
    setData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  const dialog = useRef(null);
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="modal"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      aria-labelledby="form-title"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(data);
        }}
      >
        <div className="modal-heading">
          <div>
            <h2 id="form-title">
              {initial ? "Edit incident" : "Report an incident"}
            </h2>
            <p>
              {initial
                ? "Update incident information."
                : "Provide enough context for a teammate to take action."}
            </p>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Close form"
            disabled={busy}
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        {error && (
          <div role="alert" className="error">
            {error}
          </div>
        )}
        <label>
          Incident title
          <input
            autoFocus
            name="title"
            required
            minLength={5}
            maxLength={100}
            value={data.title}
            onChange={set}
            placeholder="e.g. Checkout API latency spike"
          />
        </label>
        <div className="form-grid">
          <label>
            Affected service
            <input
              name="service"
              required
              minLength={2}
              maxLength={50}
              value={data.service}
              onChange={set}
              placeholder="e.g. Payments"
            />
          </label>
          <label>
            Severity
            <select
              aria-label="Severity"
              name="severity"
              value={data.severity}
              onChange={set}
            >
              {severities.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Incident owner
          <input
            name="owner"
            minLength={2}
            maxLength={50}
            required
            value={data.owner}
            onChange={set}
          />
        </label>
        <label>
          Description
          <textarea
            name="description"
            required
            minLength={10}
            maxLength={1000}
            rows={4}
            value={data.description}
            onChange={set}
            placeholder="What happened? What is affected?"
          />
        </label>
        <div className="modal-actions">
          <button
            type="button"
            className="secondary"
            onClick={onClose}
            disabled={busy}
          >
            Cancel
          </button>
          <button className="primary" disabled={busy}>
            {busy ? "Saving…" : initial ? "Save changes" : "Create incident"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
