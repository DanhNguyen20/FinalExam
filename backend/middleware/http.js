exports.wrap = f => (req, res, next) => f(req, res, next).catch(next);
exports.fail = (res, status, message) => res.status(status).json({ success: false, message });
