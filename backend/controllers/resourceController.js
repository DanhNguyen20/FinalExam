const bcrypt = require("bcryptjs");
const [User, Order, Center, Operation, Log, Stop, Handover] = ["User", "ProductionOrder", "WorkCenter", "Operation", "ProductionLog", "StopEvent", "ShiftHandover"].map(n => require("../models/" + n));
const { fail, wrap } = require("../middleware/http");
const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// GET /:res?q=từ khóa&status=...&order=id : tìm kiếm và lọc tại máy chủ
exports.list = wrap(async (req, res) => {
  const filter = { ...req.scope }, texts = [];
  for (const [key, , type] of req.r.fields) {
    if (type === "text") texts.push(key);
    const value = req.query[key];
    if (typeof value === "string" && value && !filter[key] && (typeof type === "object" || type.startsWith("ref:"))) filter[key] = value;
  }
  const q = String(req.query.q || "").trim();
  if (q && texts.length) filter.$or = texts.map(k => ({ [k]: { $regex: escapeRe(q), $options: "i" } }));
  res.json(await req.r.M.find(filter).sort({ createdAt: -1 }).limit(300).lean());
});
exports.getOne = wrap(async (req, res) => {
  const doc = await req.r.M.findById(req.params.id).lean();
  if (!doc) return fail(res, 404, "Không tìm thấy bản ghi.");
  for (const [key, id] of Object.entries(req.scope)) if (String(doc[key]) !== String(id)) return fail(res, 403, "Bạn không có quyền xem bản ghi này.");
  res.json(doc);
});
async function prepare(req, res, old) {
  const data = {};
  for (const [k] of req.r.fields) if (req.body[k] !== undefined) data[k] = req.body[k] === "" ? null : req.body[k];
  if (req.params.res === "logs" && req.body.photo) {
    if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(req.body.photo)) return fail(res, 400, "Ảnh không hợp lệ.") && null;
    data.photo = req.body.photo; data.hasPhoto = true;
  }
  const v = { ...(old ? old.toObject() : {}), ...data };
  if (v.plannedStart && v.plannedEnd && new Date(v.plannedEnd) < new Date(v.plannedStart)) return fail(res, 400, "Ngày kết thúc phải sau ngày bắt đầu.") && null;
  if (req.me.role === "operator" && data.order && !(await Order.exists({ _id: data.order, assignedTo: req.me._id }))) return fail(res, 403, "Lệnh này không được giao cho bạn.") && null;
  if (req.params.res === "operations" && (!old || data.plannedStart || data.plannedEnd || data.workCenter) && v.status !== "completed" && await Operation.exists({ _id: { $ne: old?._id }, workCenter: v.workCenter, status: { $ne: "completed" }, plannedStart: { $lt: v.plannedEnd }, plannedEnd: { $gt: v.plannedStart } })) return fail(res, 409, "Tổ máy bị trùng lịch.") && null;
  if (req.params.res === "users") {
    if (data.password) { if (String(data.password).length < 6) return fail(res, 400, "Mật khẩu tối thiểu 6 ký tự.") && null; data.password = await bcrypt.hash(String(data.password), 12); }
    else { delete data.password; if (!old) return fail(res, 400, "Hãy nhập mật khẩu.") && null; }
    if (old && old.id === req.me.id && (String(data.isActive) === "false" || (data.role && data.role !== "admin"))) return fail(res, 400, "Không thể tự khóa hoặc hạ quyền của mình.") && null;
  }
  if (req.params.res === "stops") {
    if (!old) data.startedAt = new Date();
    if (data.status === "closed" && old?.status !== "closed") { data.endedAt = new Date(); data.durationMinutes = Math.round((data.endedAt - (old?.startedAt || data.endedAt)) / 60000); }
  }
  return data;
}
exports.create = wrap(async (req, res) => {
  const data = await prepare(req, res);
  if (!data) return;
  Object.keys(data).forEach(k => data[k] === null && delete data[k]);
  if (req.r.own && req.r.own !== "assignedTo") data[req.r.own] = req.me._id;
  if (req.params.res === "orders") data.createdBy = req.me._id;
  await req.r.M.create(data);
  res.status(201).json({ success: true });
});
exports.update = wrap(async (req, res) => {
  const doc = await req.r.M.findOne({ _id: req.params.id, ...req.scope });
  if (!doc) return fail(res, 404, "Không tìm thấy bản ghi.");
  const data = await prepare(req, res, doc);
  if (!data) return;
  doc.set(data); await doc.save();
  res.json({ success: true });
});
exports.remove = wrap(async (req, res) => {
  const { id } = req.params, name = req.params.res;
  if (name === "users" && id === req.me.id) return fail(res, 400, "Không thể xóa chính mình.");
  const link = { orders: [[Operation, "order"], [Log, "order"], [Stop, "order"], [Handover, "order"]], centers: [[Operation, "workCenter"], [Log, "workCenter"], [Stop, "workCenter"]], operations: [[Log, "operation"]], users: [[Order, "assignedTo"], [Order, "createdBy"], [Log, "reportedBy"], [Stop, "reportedBy"], [Handover, "fromUser"]] }[name] || [];
  for (const [M, k] of link) if (await M.exists({ [k]: id })) return fail(res, 409, "Đang có dữ liệu liên quan nên không xóa được.");
  if (!(await req.r.M.findOneAndDelete({ _id: id, ...req.scope }))) return fail(res, 404, "Không tìm thấy bản ghi.");
  res.json({ success: true });
});
