import { Incident } from "./model.js";

export const mongoRepository = {
  async list() {
    return Incident.find().sort({ createdAt: -1 }).lean();
  },
  async get(id) {
    return Incident.findById(id).lean();
  },
  async create(data) {
    return (await Incident.create(data)).toObject();
  },
  async update(id, version, fields, event) {
    return Incident.findOneAndUpdate(
      { _id: id, version },
      { $set: fields, $inc: { version: 1 }, $push: { events: event } },
      { new: true, runValidators: true },
    ).lean();
  },
  async remove(id, version) {
    const result = await Incident.deleteOne({
      _id: id,
      version,
      status: "Resolved",
    });
    return result.deletedCount === 1;
  },
};
