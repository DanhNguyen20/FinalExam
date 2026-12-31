const [User, Order, Center, Operation, Log, Stop, Handover] = ["User", "ProductionOrder", "WorkCenter", "Operation", "ProductionLog", "StopEvent", "ShiftHandover"].map(n => require("../models/" + n));
const { fail, wrap } = require("../middleware/http");
exports.summary = wrap(async (req, res) => {
  const mine = req.me.role === "operator";
  const [orders, openStops, centers] = await Promise.all([
    Order.find(mine ? { assignedTo: req.me._id } : {}).select("status plannedEnd").lean(),
    Stop.countDocuments({ status: "open", ...(mine ? { reportedBy: req.me._id } : {}) }),
    Center.countDocuments()
  ]);
  const byStatus = {};
  orders.forEach(o => byStatus[o.status] = (byStatus[o.status] || 0) + 1);
  const late = orders.filter(o => !["completed", "cancelled"].includes(o.status) && +new Date(o.plannedEnd) + 864e5 < Date.now()).length;
  res.json({ orders: orders.length, byStatus, late, openStops, centers });
});
