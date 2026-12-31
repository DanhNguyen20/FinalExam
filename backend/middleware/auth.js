const jwt = require("jsonwebtoken");
const User = require("../models/User");
const R = require("../config/resources");
const { fail, wrap } = require("../middleware/http");
exports.auth = wrap(async (req, res, next) => {
  try { req.me = await User.findById(jwt.verify((req.headers.authorization || "").slice(7), process.env.JWT_SECRET).uid); } catch (e) { req.me = null; }
  if (!req.me || !req.me.isActive) return fail(res, 401, "Phiên đã hết, hãy đăng nhập lại.");
  next();
});
exports.access = write => (req, res, next) => {
  const r = R[req.params.res];
  if (!r) return fail(res, 404, "Không tìm thấy.");
  if (!(write ? r.write : r.read).includes(req.me.role)) return fail(res, 403, "Bạn không có quyền.");
  req.r = r;
  req.scope = req.me.role === "operator" && r.own ? { [r.own]: req.me._id } : {};
  next();
};
