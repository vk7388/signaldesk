import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowDownUp,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Clock,
  Cloud,
  Filter,
  List,
  Menu,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { api } from "./api.js";
import {
  severities,
  statuses,
  age,
  shortId,
  Severity,
  Status,
  serviceIcon,
} from "./incident-ui.jsx";
import { IncidentForm } from "./IncidentForm.jsx";
import { Detail } from "./IncidentDetail.jsx";
export function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [view, setView] = useState("All incidents");
  const [severity, setSeverity] = useState("All severities");
  const [status, setStatus] = useState("All statuses");
  const [sort, setSort] = useState("priority");
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [toast, setToast] = useState("");
  const [mobileNav, setMobileNav] = useState(false);

  async function refresh() {
    setLoading(true);
    setLoadError("");
    try {
      setItems(await api.list());
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    refresh();
  }, []);
  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => setToast(""), 3500);
      return () => clearTimeout(id);
    }
  }, [toast]);
  const active = items.filter((item) => item.status !== "Resolved");
  const critical = active.filter((item) => item.severity === "Critical").length;
  const resolved = items.filter((item) => item.status === "Resolved");
  const selectedItem = items.find((item) => item._id === selected);
  const counts = {
    "All incidents": items.length,
    "Active incidents": active.length,
    "Resolved incidents": resolved.length,
  };
  const filtered = useMemo(
    () =>
      items
        .filter((item) => {
          const term = query.trim().toLowerCase();
          return (
            (view === "All incidents" ||
              (view === "Active incidents"
                ? item.status !== "Resolved"
                : item.status === "Resolved")) &&
            (severity === "All severities" || item.severity === severity) &&
            (status === "All statuses" || item.status === status) &&
            (!term ||
              [item.title, item.service, item.owner, shortId(item)].some(
                (value) => value.toLowerCase().includes(term),
              ))
          );
        })
        .sort((a, b) =>
          sort === "priority"
            ? (a.status === "Resolved") - (b.status === "Resolved") ||
              severities.indexOf(a.severity) - severities.indexOf(b.severity) ||
              new Date(b.createdAt) - new Date(a.createdAt)
            : new Date(b.createdAt) - new Date(a.createdAt),
        ),
    [items, view, severity, status, query, sort],
  );

  function selectView(value) {
    setView(value);
    setStatus("All statuses");
    setSeverity("All severities");
    setQuery("");
    setMobileNav(false);
  }
  function openForm(value) {
    setActionError("");
    setForm(value);
  }
  async function mutate(operation, message) {
    setActionError("");
    setBusy(true);
    try {
      const result = await operation();
      if (result) {
        setItems((previous) => [
          result,
          ...previous.filter((item) => item._id !== result._id),
        ]);
        setSelected(result._id);
      } else {
        setItems((previous) =>
          previous.filter((item) => item._id !== selected),
        );
        setSelected(null);
      }
      setToast(message);
      setForm(null);
      return true;
    } catch (error) {
      setActionError(error.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  const metrics = [
    {
      label: "Active incidents",
      value: active.length,
      icon: Activity,
      theme: "blue",
      hint: "Require attention",
      action: () => selectView("Active incidents"),
    },
    {
      label: "Critical active",
      value: critical,
      icon: AlertTriangle,
      theme: "red",
      hint: "Highest priority",
      action: () => {
        selectView("Active incidents");
        setSeverity("Critical");
      },
    },
    {
      label: "Investigating",
      value: items.filter((i) => i.status === "Investigating").length,
      icon: Search,
      theme: "amber",
      hint: "Under diagnosis",
      action: () => {
        selectView("All incidents");
        setStatus("Investigating");
      },
    },
    {
      label: "Resolved",
      value: resolved.length,
      icon: CheckCircle2,
      theme: "green",
      hint: "Successfully closed",
      action: () => selectView("Resolved incidents"),
    },
  ];
  const reset = () => {
    setQuery("");
    setSeverity("All severities");
    setStatus("All statuses");
  };
  return (
    <div className="app">
      <aside className={"sidebar " + (mobileNav ? "mobile-open" : "")}>
        <div className="brand">
          <div className="brand-icon">
            <Activity size={23} strokeWidth={2.8} />
          </div>
          <div>
            Signal<span>Desk</span>
            <small>INCIDENT OPERATIONS</small>
          </div>
        </div>
        <div className="workspace">
          <div className="workspace-icon">
            <Cloud size={18} />
          </div>
          <div>
            <strong>Cloud operations</strong>
            <small>Local workspace</small>
          </div>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          {[
            ["All incidents", List],
            ["Active incidents", CircleDot],
            ["Resolved incidents", CheckCircle2],
          ].map(([label, Icon]) => (
            <button
              key={label}
              className={"nav-item " + (view === label ? "current" : "")}
              onClick={() => selectView(label)}
            >
              <Icon size={18} />
              <span>{label}</span>
              <small>{counts[label]}</small>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="connection">
            <span
              className={"connection-dot " + (loadError ? "offline" : "")}
            />
            {loading
              ? "Connecting…"
              : loadError
                ? "Connection unavailable"
                : "Workspace connected"}
          </div>
          <div className="profile">
            <div className="avatar">OP</div>
            <div>
              <strong>Operations team</strong>
              <small>Local instance</small>
            </div>
          </div>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div className="breadcrumbs">
            <button
              className="icon-button mobile-toggle"
              aria-label="Toggle navigation"
              onClick={() => setMobileNav(!mobileNav)}
            >
              <Menu />
            </button>
            <span>Workspace</span>
            <ChevronRight size={15} />
            <strong>Incidents</strong>
          </div>
          <button className="refresh" onClick={refresh} disabled={loading}>
            <RefreshCw size={16} className={loading ? "spin" : ""} />
            <span>Refresh</span>
          </button>
        </header>
        <div className="content">
          <div className="page-title">
            <div>
              <div className="eyebrow live">
                <span /> OPERATIONS OVERVIEW
              </div>
              <h1>Incident command center</h1>
              <p>
                Track, prioritize and resolve service disruptions in one place.
              </p>
            </div>
            <button className="primary new" onClick={() => openForm("new")}>
              <Plus size={19} /> New incident
            </button>
          </div>
          {loadError && (
            <div role="alert" className="error">
              Unable to load incidents: {loadError}{" "}
              <button className="secondary" onClick={refresh}>
                Retry
              </button>
            </div>
          )}
          <div className="metrics">
            {metrics.map(
              ({ label, value, icon: Icon, theme, hint, action }) => (
                <button className="metric" key={label} onClick={action}>
                  <div className="metric-label">
                    <span>{label}</span>
                    <div className={"metric-icon " + theme}>
                      <Icon size={19} />
                    </div>
                  </div>
                  <strong>{loading ? "—" : value}</strong>
                  <small>{hint}</small>
                </button>
              ),
            )}
          </div>
          <section className="queue">
            <div className="queue-title">
              <div>
                <h2>
                  {view} <span className="count">{filtered.length}</span>
                </h2>
                <p>Prioritize impact and keep the team aligned.</p>
              </div>
              <button
                className="secondary sort"
                onClick={() =>
                  setSort(sort === "priority" ? "newest" : "priority")
                }
              >
                <ArrowDownUp size={16} />{" "}
                {sort === "priority" ? "Priority first" : "Newest first"}
              </button>
            </div>
            <div className="filters">
              <div className="search">
                <Search size={18} />
                <input
                  aria-label="Search incidents"
                  placeholder="Search title, service, owner or ID…"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
                {query && (
                  <button
                    className="icon-button"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
              <div className="select-wrap">
                <Filter size={15} />
                <select
                  aria-label="Filter severity"
                  value={severity}
                  onChange={(event) => setSeverity(event.target.value)}
                >
                  {["All severities", ...severities].map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </div>
              <div className="select-wrap">
                <select
                  aria-label="Filter status"
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                >
                  {["All statuses", ...statuses].map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Incident</th>
                    <th>Severity</th>
                    <th>Status</th>
                    <th>Owner</th>
                    <th>Reported</th>
                    <th aria-label="Open incident" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => {
                    const Icon = serviceIcon(item.service);
                    return (
                      <tr
                        key={item._id}
                        onClick={() => {
                          setActionError("");
                          setSelected(item._id);
                        }}
                        className={selected === item._id ? "selected-row" : ""}
                      >
                        <td>
                          <button
                            className="incident-name"
                            onClick={(event) => {
                              event.stopPropagation();
                              setActionError("");
                              setSelected(item._id);
                            }}
                          >
                            <div className="service-icon">
                              <Icon size={18} />
                            </div>
                            <div>
                              <strong>{item.title}</strong>
                              <small>
                                {shortId(item)} <span>·</span> {item.service}
                              </small>
                            </div>
                          </button>
                        </td>
                        <td>
                          <Severity value={item.severity} />
                        </td>
                        <td>
                          <Status value={item.status} />
                        </td>
                        <td>
                          <div className="owner">
                            <span
                              className={
                                "owner-avatar " +
                                (item.owner === "Unassigned"
                                  ? "unassigned"
                                  : "")
                              }
                            >
                              {item.owner === "Unassigned"
                                ? "?"
                                : item.owner
                                    .split(" ")
                                    .map((n) => n[0])
                                    .slice(0, 2)
                                    .join("")}
                            </span>
                            <span>{item.owner}</span>
                          </div>
                        </td>
                        <td className="age">
                          <Clock size={14} />
                          {age(item.createdAt)}
                        </td>
                        <td>
                          <ChevronRight size={17} className="row-arrow" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!filtered.length && (
                <div className="empty">
                  <div className="empty-icon">
                    <Search size={24} />
                  </div>
                  <h3>
                    {loading ? "Loading incidents…" : "No incidents found"}
                  </h3>
                  <p>
                    {loading
                      ? "Connecting to your workspace."
                      : "Try a different search or filter, or report a new incident."}
                  </p>
                  {!loading && (
                    <button className="secondary" onClick={reset}>
                      Clear filters
                    </button>
                  )}
                </div>
              )}
            </div>
            <div className="queue-footer">
              Showing {filtered.length} of {items.length} incidents{" "}
              <span>
                Click an incident to view its history <ArrowRight size={14} />
              </span>
            </div>
          </section>
          <section className="distribution">
            <div>
              <h2>Active severity breakdown</h2>
              <p>Current workload by priority</p>
            </div>
            <div className="breakdown">
              {severities.map((value) => {
                const count = active.filter((i) => i.severity === value).length;
                return (
                  <div key={value}>
                    <div className="breakdown-label">
                      <Severity value={value} />
                      <strong>{count}</strong>
                    </div>
                    <div className="track">
                      <div
                        className={"bar bar-" + value.toLowerCase()}
                        style={{
                          width:
                            (active.length
                              ? (count / active.length) * 100
                              : 0) + "%",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
          <footer>
            SignalDesk <span>·</span> Cloud incident management
          </footer>
        </div>
      </main>
      {selectedItem && (
        <>
          <div className="drawer-backdrop" onClick={() => setSelected(null)} />
          <Detail
            key={selectedItem._id + ":" + selectedItem.status}
            item={selectedItem}
            close={() => {
              setSelected(null);
              setActionError("");
            }}
            edit={() => openForm("edit")}
            mutate={mutate}
            busy={busy}
            error={form ? "" : actionError}
          />
        </>
      )}
      {form && (
        <IncidentForm
          initial={form === "edit" ? selectedItem : null}
          onClose={() => {
            setForm(null);
            setActionError("");
          }}
          onSubmit={(data) =>
            mutate(
              () =>
                form === "edit"
                  ? api.edit(selectedItem._id, {
                      ...data,
                      version: selectedItem.version,
                    })
                  : api.create(data),
              form === "edit" ? "Incident updated" : "Incident created",
            )
          }
          busy={busy}
          error={actionError}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={20} />
          {toast}
        </div>
      )}
    </div>
  );
}
