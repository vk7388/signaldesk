import { randomBytes } from "node:crypto";

export function memoryRepository() {
  const items = new Map();
  const copy = (data) => structuredClone(data);
  return {
    async list() {
      return [...items.values()].map(copy);
    },
    async get(id) {
      return items.has(id) ? copy(items.get(id)) : null;
    },
    async create(data) {
      const record = {
        ...copy(data),
        _id: randomBytes(12).toString("hex"),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      items.set(record._id, record);
      return copy(record);
    },
    async update(id, version, fields, event) {
      const current = items.get(id);
      if (!current || current.version !== version) return null;
      Object.assign(current, copy(fields), {
        version: version + 1,
        updatedAt: new Date(),
      });
      current.events.push(copy(event));
      return copy(current);
    },
    async remove(id, version) {
      const current = items.get(id);
      return (
        current?.version === version &&
        current.status === "Resolved" &&
        items.delete(id)
      );
    },
  };
}
