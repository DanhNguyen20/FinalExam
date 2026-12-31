module.exports = (err, req, res, next) => {
  console.error(err);
  const bad = err.name === "CastError" || err.name === "ValidationError";
  res.status(err.code === 11000 ? 409 : bad ? 400 : err.status || 500)
    .json({ message: err.code === 11000 ? "Mã hoặc email đã tồn tại." : bad ? "Dữ liệu chưa hợp lệ, hãy kiểm tra các ô đã nhập." : "Lỗi máy chủ." });
};
