const [User, Order, Center, Operation, Log, Stop, Handover] = ["User", "ProductionOrder", "WorkCenter", "Operation", "ProductionLog", "StopEvent", "ShiftHandover"].map(n => require("../models/" + n));
const { fail, wrap } = require("../middleware/http");
exports.photo = wrap(async (req, res) => {
  const log = await Log.findOne({ _id: req.params.id, ...(req.me.role === "operator" ? { reportedBy: req.me._id } : {}) }).select("+photo");
  if (!log?.photo) return fail(res, 404, "Không có ảnh.");
  res.json({ photo: log.photo });
});
// Thao tác nhanh: bắt đầu, tạm dừng, hoàn thành lệnh; đóng sự cố dừng máy
exports.action = wrap(async (req, res) => {
  const { res: name, id } = req.params, mine = key => req.me.role === "operator" ? { [key]: req.me._id } : {};
  if (name === "orders") {
    const status = { start: "in_progress", pause: "paused", done: "completed" }[req.body.do];
    const doc = await Order.findOne({ _id: id, ...mine("assignedTo") });
    if (!doc) return fail(res, 404, "Không tìm thấy lệnh được giao.");
    if (!status || ["completed", "cancelled"].includes(doc.status)) return fail(res, 400, "Không thể đổi trạng thái lệnh này.");
    doc.status = status;
    if (status === "in_progress" && !doc.actualStart) doc.actualStart = new Date();
    if (status === "completed") doc.actualEnd = new Date();
    await doc.save();
  } else if (name === "stops" && req.body.do === "close") {
    const doc = await Stop.findOne({ _id: id, status: "open", ...mine("reportedBy") });
    if (!doc) return fail(res, 404, "Không tìm thấy sự cố đang mở.");
    doc.set({ status: "closed", endedAt: new Date(), durationMinutes: Math.round((Date.now() - doc.startedAt) / 60000) });
    await doc.save();
  } else return fail(res, 404, "Không tìm thấy.");
  res.json({ success: true });
});
