async function request(path, options = {}) {
  const response = await fetch("/api" + path, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok)
    throw new Error(data?.error || "Request failed (" + response.status + ").");
  return data;
}
export const api = {
  list: () => request("/incidents"),
  create: (data) =>
    request("/incidents", { method: "POST", body: JSON.stringify(data) }),
  edit: (id, data) =>
    request("/incidents/" + id, { method: "PUT", body: JSON.stringify(data) }),
  status: (id, data) =>
    request("/incidents/" + id + "/status", {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  note: (id, data) =>
    request("/incidents/" + id + "/notes", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  remove: (id, version) =>
    request("/incidents/" + id + "?version=" + version, { method: "DELETE" }),
};
