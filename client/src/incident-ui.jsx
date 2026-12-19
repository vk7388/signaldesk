import React from "react";
import { Database, Cloud, ShieldCheck, Gauge, Layers } from "lucide-react";
export const severities = ["Critical", "High", "Medium", "Low"];
export const statuses = ["Open", "Investigating", "Monitoring", "Resolved"];
export const transitions = {
  Open: ["Investigating", "Resolved"],
  Investigating: ["Monitoring", "Resolved"],
  Monitoring: ["Investigating", "Resolved"],
  Resolved: ["Open"],
};
export const defaults = {
  title: "",
  service: "",
  severity: "Medium",
  owner: "Unassigned",
  description: "",
};
export const age = (stamp) => {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(stamp)) / 60000));
  return mins < 1
    ? "Just now"
    : mins < 60
      ? mins + "m ago"
      : mins < 1440
        ? Math.floor(mins / 60) + "h ago"
        : Math.floor(mins / 1440) + "d ago";
};
export const date = (stamp) =>
  new Date(stamp).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
export const shortId = (item) => "INC-" + item._id.slice(-6).toUpperCase();
export const Severity = ({ value }) => (
  <span className={"severity sev-" + value.toLowerCase()}>
    <span />
    {value}
  </span>
);
export const Status = ({ value }) => (
  <span className={"status status-" + value.toLowerCase()}>
    <span />
    {value}
  </span>
);
export const serviceIcon = (service) => {
  if (/database|storage/i.test(service)) return Database;
  if (/network/i.test(service)) return Cloud;
  if (/auth/i.test(service)) return ShieldCheck;
  if (/observ/i.test(service)) return Gauge;
  return Layers;
};
