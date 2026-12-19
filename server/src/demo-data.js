export function demoIncidents() {
  const rows = [
    [
      "Checkout API latency spike",
      "Payments",
      "Critical",
      "Investigating",
      "Aarav Shah",
      36,
      "p95 latency exceeded 2s after a traffic spike. Investigating upstream gateway timeouts.",
    ],
    [
      "Worker queue backlog growing",
      "Background jobs",
      "High",
      "Open",
      "Unassigned",
      78,
      "Queue depth has increased above the normal operating range. Check worker throughput and retry rates.",
    ],
    [
      "Intermittent object storage errors",
      "Storage",
      "High",
      "Monitoring",
      "Maya Patel",
      160,
      "A retry policy change reduced failures. Monitor error rates before closure.",
    ],
    [
      "Scheduled backup delayed",
      "Database",
      "Medium",
      "Open",
      "Neel Joshi",
      230,
      "Daily backup started late. Verify scheduling and available storage.",
    ],
    [
      "Dashboard metrics missing",
      "Observability",
      "Medium",
      "Investigating",
      "Maya Patel",
      340,
      "Some charts show missing metrics for one region. Check collection and aggregation.",
    ],
    [
      "DNS lookup failures",
      "Networking",
      "Low",
      "Resolved",
      "Aarav Shah",
      480,
      "Cache invalidation restored normal lookup times.",
    ],
    [
      "Stale session warning",
      "Authentication",
      "Low",
      "Resolved",
      "Neel Joshi",
      1200,
      "Session expiry mismatch corrected and confirmed.",
    ],
  ];
  return rows.map(
    ([title, service, severity, status, owner, minutes, description]) => {
      const createdAt = new Date(Date.now() - minutes * 60000);
      const events = [
        { type: "created", message: "Incident reported", at: createdAt },
      ];
      if (status === "Monitoring") {
        events.push({
          type: "status",
          message: "Open → Investigating: Investigate storage retries.",
          at: new Date(+createdAt + 15 * 60000),
        });
        events.push({
          type: "status",
          message: "Investigating → Monitoring: Retry policy adjusted.",
          at: new Date(+createdAt + 30 * 60000),
        });
      } else if (status !== "Open")
        events.push({
          type: "status",
          message: "Open → " + status + ": Initial assessment completed.",
          at: new Date(+createdAt + 15 * 60000),
        });
      return {
        title,
        service,
        severity,
        status,
        owner,
        description,
        createdAt,
        updatedAt: events.at(-1).at,
        resolvedAt: status === "Resolved" ? events.at(-1).at : null,
        version: events.length - 1,
        events,
      };
    },
  );
}
