const [User, Order, Center, Operation, Log, Stop, Handover] = ["User", "ProductionOrder", "WorkCenter", "Operation", "ProductionLog", "StopEvent", "ShiftHandover"].map(n => require("../models/" + n));
const SHIFT = { shift_1: "Ca 1", shift_2: "Ca 2", shift_3: "Ca 3" };
const ALL = ["admin", "planner", "supervisor", "operator"], PLAN = ["admin", "planner"], LEAD = ["admin", "planner", "supervisor"];
const order = ["order", "Lệnh sản xuất", "ref:orders"], center = ["workCenter", "Tổ máy", "ref:centers"], shift = ["shift", "Ca", SHIFT];
// fields: [key, nhãn, kiểu, tùy chọn?]
const R = {
  orders: { title: "Lệnh sản xuất", M: Order, write: PLAN, read: ALL, own: "assignedTo", fields: [["orderCode", "Mã lệnh", "text"], ["productName", "Sản phẩm", "text"], ["quantity", "Số lượng", "number"], ["status", "Trạng thái", { draft: "Nháp", planned: "Đã lập kế hoạch", in_progress: "Đang sản xuất", paused: "Tạm dừng", completed: "Hoàn thành", cancelled: "Đã hủy" }], ["plannedEnd", "Hạn", "date"], ["productCode", "Mã sản phẩm", "text"], ["plannedStart", "Bắt đầu", "date"], ["priority", "Ưu tiên", { low: "Thấp", normal: "Bình thường", high: "Cao", urgent: "Khẩn cấp" }], ["assignedTo", "Công nhân", "ref:users", 1]] },
  operations: { title: "Công đoạn", M: Operation, write: LEAD, read: ALL, fields: [["name", "Công đoạn", "text"], order, center, ["status", "Trạng thái", { waiting: "Đang chờ", in_progress: "Đang chạy", completed: "Hoàn thành", blocked: "Bị chặn" }], ["plannedStart", "Bắt đầu", "date"], ["plannedEnd", "Kết thúc", "date"], ["stepNumber", "Bước số", "number"], ["plannedQuantity", "Số lượng", "number"]] },
  centers: { title: "Tổ máy", M: Center, write: PLAN, read: ALL, fields: [["name", "Tên tổ máy", "text"], ["centerCode", "Mã", "text"], ["machineName", "Máy", "text"], ["status", "Trạng thái", { available: "Sẵn sàng", busy: "Đang bận", maintenance: "Bảo trì" }], ["capacityPerShift", "Năng lực/ca", "number"], ["teamName", "Tổ phụ trách", "text"], ["location", "Vị trí", "text", 1]] },
  logs: { title: "Sản lượng", M: Log, write: ALL, read: ALL, own: "reportedBy", fields: [order, center, ["goodQuantity", "Đạt", "number"], ["defectQuantity", "Lỗi", "number"], shift, ["note", "Ghi chú", "text", 1]] },
  stops: { title: "Dừng máy", M: Stop, write: ALL, read: ALL, own: "reportedBy", fields: [order, center, ["reason", "Lý do", "text"], ["status", "Trạng thái", { open: "Đang dừng", closed: "Đã xử lý" }]] },
  handovers: { title: "Bàn giao ca", M: Handover, write: ALL, read: ALL, own: "fromUser", fields: [order, shift, ["toUser", "Người nhận", "text"], ["goodQuantity", "Đạt", "number"], ["defectQuantity", "Lỗi", "number"], ["pendingWork", "Việc còn lại", "text", 1], ["issues", "Vấn đề", "text", 1], ["notes", "Ghi chú", "text", 1]] },
  users: { title: "Nhân viên", M: User, write: ["admin"], read: PLAN, fields: [["fullName", "Họ tên", "text"], ["email", "Email", "text"], ["role", "Vai trò", { admin: "Quản trị", planner: "Điều độ", supervisor: "Giám sát", operator: "Công nhân" }], ["isActive", "Trạng thái", { true: "Hoạt động", false: "Đã khóa" }], ["password", "Mật khẩu mới", "password", 1]] }
};

module.exports = R;
