// CẢNH BÁO: xóa toàn bộ dữ liệu Factory Plan rồi tạo dữ liệu mẫu.
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const [User, Order, Center, Operation, Log, Stop, Handover] = ["User", "ProductionOrder", "WorkCenter", "Operation", "ProductionLog", "StopEvent", "ShiftHandover"].map(n => require("./models/" + n));

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  for (const M of [User, Order, Center, Operation, Log, Stop, Handover]) await M.deleteMany({});
  const password = await bcrypt.hash("123456", 12);
  const users = [];
  for (const [fullName, email, role] of [["Quản trị Factory Plan", "admin@factory.local", "admin"], ["Nguyễn Thành Danh", "planner@factory.local", "planner"], ["Trần Văn Bình", "operator@factory.local", "operator"], ["Lê Thị Hoa", "supervisor@factory.local", "supervisor"]])
    users.push(await User.create({ fullName, email, role, password }));
  const [admin, planner, worker] = users;
  const centers = [];
  for (const [centerCode, name, teamName, machineName, capacityPerShift, status] of [["WC-CAT", "Tổ cắt CNC", "Cơ khí 01", "CNC Laser 3kW", 850, "busy"], ["WC-HAN", "Tổ hàn robot", "Hàn 02", "Robot hàn MIG", 520, "busy"], ["WC-LAP", "Tổ lắp ráp", "Lắp ráp 01", "Dây chuyền số 1", 400, "available"], ["WC-SON", "Tổ sơn tĩnh điện", "Hoàn thiện", "Buồng sơn", 600, "maintenance"], ["WC-GOI", "Tổ đóng gói", "Kho vận", "Máy quấn màng", 900, "available"]])
    centers.push(await Center.create({ centerCode, name, teamName, machineName, capacityPerShift, status, shiftsPerDay: 2, location: "Xưởng A" }));
  const day = n => new Date(Math.floor(Date.now() / 864e5 + n) * 864e5);
  const orders = [];
  for (const [n, productName, quantity, a, b, priority, status] of [[1, "Khung máy công nghiệp FZ-01", 1200, -5, 3, "high", "in_progress"], [2, "Vỏ tủ điện điều khiển", 800, -2, 6, "normal", "in_progress"], [3, "Bệ đỡ động cơ M12", 450, -9, -3, "urgent", "completed"], [4, "Cụm gá lắp robot", 300, 2, 9, "low", "planned"], [5, "Băng tải con lăn 2m", 150, -8, -1, "high", "paused"], [6, "Giá kệ kho 5 tầng", 600, 4, 12, "normal", "draft"]])
    orders.push(await Order.create({ orderCode: "LSX-00" + n, productName, productCode: "SP-0" + n, quantity, plannedStart: day(a), plannedEnd: day(b), priority, status, createdBy: n % 2 ? planner._id : admin._id, assignedTo: n <= 3 || n === 5 ? worker._id : null }));
  for (const [o, c, stepNumber, name, a, b, status] of [[0, 0, 1, "Cắt phôi", -5, -1, "completed"], [0, 1, 2, "Hàn kết cấu", -1, 2, "in_progress"], [0, 3, 3, "Sơn phủ", 2, 3, "waiting"], [1, 0, 1, "Cắt tôn", -1, 2, "in_progress"], [1, 2, 2, "Lắp vỏ tủ", 2, 6, "waiting"], [2, 2, 1, "Lắp cụm động cơ", -7, -3, "completed"], [3, 1, 1, "Hàn gá", 3, 6, "waiting"], [4, 4, 1, "Đóng gói", -2, 1, "blocked"]])
    await Operation.create({ order: orders[o]._id, workCenter: centers[c]._id, stepNumber, name, plannedQuantity: orders[o].quantity, plannedStart: day(a), plannedEnd: day(b), status });
  const good = [90, 105, 100, 135, 120, 95, 130, 110, 160, 145, 185, 120];
  for (let i = 0; i < 12; i++) for (const o of [0, 1])
    await Log.create({ order: orders[o]._id, workCenter: centers[o]._id, reportedBy: worker._id, goodQuantity: Math.round(good[(i + o * 2) % 12] * 0.55) - o * 25, defectQuantity: (i * 3 + o) % 7, reportDate: new Date(Date.now() - (11 - i) * 864e5), shift: "shift_" + (o + 1) });
  await Log.create({ order: orders[2]._id, workCenter: centers[2]._id, reportedBy: worker._id, goodQuantity: 450, reportDate: day(-13) });
  await Stop.create({ order: orders[4]._id, workCenter: centers[4]._id, reportedBy: worker._id, reason: "Thiếu màng quấn", startedAt: new Date(Date.now() - 36e5) });
  await Handover.create({ order: orders[0]._id, fromUser: worker._id, toUser: "Phạm Quốc Huy", shift: "shift_1", goodQuantity: 185, defectQuantity: 3, pendingWork: "Hàn tiếp 20 khung", issues: "Que hàn sắp hết" });
  console.log("Đã tạo dữ liệu mẫu. Mật khẩu chung 123456: admin@ / planner@ / supervisor@ / operator@factory.local");
  await mongoose.disconnect();
})().catch(e => { console.error(e.message); process.exit(1); });
