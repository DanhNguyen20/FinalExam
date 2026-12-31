const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const QR = require("qrcode");
const User = require("../models/User");
const { fail, wrap } = require("../middleware/http");
exports.login = wrap(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email || "").trim().toLowerCase() }).select("+password");
  if (!user || !user.isActive || !(await bcrypt.compare(String(req.body.password || ""), user.password))) return fail(res, 401, "Email hoặc mật khẩu không đúng.");
  res.json({ token: jwt.sign({ uid: user.id }, process.env.JWT_SECRET, { expiresIn: "8h" }) });
});
exports.register = wrap(async (req, res) => {
  const fullName = String(req.body.fullName || "").trim(), email = String(req.body.email || "").trim().toLowerCase(), password = String(req.body.password || "");
  if (fullName.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || password.length < 6) return fail(res, 400, "Nhập họ tên, email hợp lệ và mật khẩu từ 6 ký tự.");
  await User.create({ fullName, email, password: await bcrypt.hash(password, 12), role: "operator" });
  res.status(201).json({ success: true });
});
exports.appInfo = wrap(async (req, res) => {
  const url = process.env.APK_URL || "";
  res.json({ url, qr: url ? await QR.toDataURL(url, { width: 220, margin: 1 }) : "" });
});

exports.password = wrap(async (req, res) => {
  const user = await User.findById(req.me.id).select("+password");
  if (!(await bcrypt.compare(String(req.body.current || ""), user.password))) return fail(res, 400, "Mật khẩu hiện tại không đúng.");
  if (String(req.body.next || "").length < 6) return fail(res, 400, "Mật khẩu mới tối thiểu 6 ký tự.");
  user.password = await bcrypt.hash(String(req.body.next), 12);
  await user.save();
  res.json({ success: true });
});
exports.meta = (req, res) => {
  const R = require("../config/resources"), role = req.me.role;
  res.json({ me: { id: req.me.id, name: req.me.fullName, role }, resources: Object.entries(R).filter(([, r]) => r.read.includes(role)).map(([key, r]) => ({ key, title: r.title, fields: r.fields, write: r.write.includes(role), own: !!r.own })) });
};
