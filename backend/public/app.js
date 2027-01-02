const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = $("#root"), sheet = $("#sheet");
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ICON = {
  andon: "M3 4h18v12H3zM8 21h8M12 16v5M7 9h3v3H7zM14 9h3v3h-3z",
  insight: "M4 19l5-7 4 3 7-10M15 5h5v5M3 21h18",
  home: "M3 11l9-8 9 8v10h-6v-6H9v6H3z", orders: "M7 3h10v4H7zM5 5H4v16h16V5h-1M8 12h8M8 16h5", operations: "M3 5h9v4H3zM8 11h9v4H8zM12 17h9v4h-9z",
  centers: "M3 21V9l6 4V9l6 4V3h6v18zM7 17h2M13 17h2", logs: "M3 21h18M6 17v-5M11 17V6M16 17v-8", stops: "M8 3h8l5 5v8l-5 5H8l-5-5V8zM12 8v5M12 16v.5",
  handovers: "M4 8h15l-4-4M20 16H5l4 4", users: "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-8 14-8 14 0M17 4a4 4 0 010 7M18 14c3 1 4 3 4 7",
  report: "M5 3h10l4 4v14H5zM9 17v-4M12 17v-7M15 17v-2", app: "M7 2h10v20H7zM11 18h2", key: "M14 4a6 6 0 11-5 9l-6 6v-4l3-3 1 1a6 6 0 017-9zM16 8h.5", out: "M15 4h5v16h-5M3 12h12M11 8l4 4-4 4",
  plus: "M12 5v14M5 12h14", bolt: "M13 2L4 14h7l-1 8 9-12h-7z"
};
const icon = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const ANDROID = /Android/i.test(navigator.userAgent);
const DAY = 864e5, PER = 8;
const num = n => Number(n || 0).toLocaleString("vi-VN");
const date = v => v ? new Date(v).toLocaleDateString("vi-VN") : "–";
const sum = (a, k) => a.reduce((t, x) => t + (x[k] || 0), 0);
const late = o => !["completed", "cancelled"].includes(o.status) && +new Date(o.plannedEnd) + DAY < Date.now();
let token = sessionStorage.getItem("t"), meta, page = "home", after = "home", finding = "", refs = {};

function toast(m) {
  const t = $("#toast"); (sheet.open ? sheet : document.body).append(t);
  t.textContent = m; t.className = "show"; clearTimeout(t.h); t.h = setTimeout(() => t.className = "", 3200);
}
sheet.addEventListener("close", () => document.body.append($("#toast")));
async function api(path, method = "GET", body) {
  let r;
  try { r = await fetch("/api/v2/" + path, { method, headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: body && JSON.stringify(body) }); }
  catch { throw new Error("Mất kết nối tới máy chủ."); }
  const d = await r.json().catch(() => ({ message: "Máy chủ trả về dữ liệu lỗi." }));
  if (!r.ok) { if (r.status === 401 && path !== "login" && token) logout(); throw new Error(d.message); }
  return d;
}
/* Logo riêng TD: chữ T là thanh lịch máy, chữ D là nửa bánh răng, có phôi chạy trên băng chuyền */
const T_PATH = "M32 62H100M66 62V150", D_PATH = "M122 62V150H134C168 150 180 128 180 106S168 62 134 62H122";
function mark(extra = "") {
  return `<svg class="mark ${extra}" viewBox="0 0 212 212" role="img" aria-label="Logo TD">
  <rect x="4" y="4" width="204" height="204" rx="52" fill="#10172b"/>
  <circle class="gear" cx="106" cy="106" r="84" fill="none" stroke="#6d5a33" stroke-width="12" stroke-dasharray="11 11"/>
  <path d="${T_PATH}" fill="none" stroke="#f3eee2" stroke-width="22" stroke-linejoin="round"/>
  <path d="${D_PATH}" fill="none" stroke="#d9b46a" stroke-width="22" stroke-linejoin="round"/>
  <path class="belt" d="${D_PATH}" fill="none" stroke="#10172b" stroke-width="4" stroke-dasharray="10 16"/></svg>`;
}
const factory = () => mark("factory");
const logo = `<span class="logo">${mark("sm")}Factory<b>Plan</b></span>`;

function welcome() {
  root.innerHTML = `<div class="land"><header>${logo}<span><button class="ghost dl">Tải app Android</button><button class="btn go">Đăng nhập</button></span></header>
  <section class="hero"><div><h1>Nhìn thấy cả xưởng <em>trong một màn hình</em></h1><p>Lập lệnh, xếp máy, ghi sản lượng và báo dừng máy. Điều độ dùng trên máy tính, công nhân dùng trên điện thoại.</p><button class="btn big go">${icon("bolt")}Vào hệ thống</button> <button class="ghost big dl">Tải app</button></div>${factory()}</section>
  <section class="bento">${[["orders", "Lệnh sản xuất", "Số lượng, hạn giao, tiến độ và cảnh báo trễ hạn.", "w2"], ["operations", "Lịch máy", "Công đoạn xếp theo tổ máy, chặn trùng lịch.", ""], ["stops", "Dừng máy", "Báo tại chỗ, tính thời gian dừng khi đóng.", ""], ["logs", "Sản lượng", "Ghi đạt và lỗi theo ca, kèm ảnh minh chứng.", ""], ["handovers", "Bàn giao ca", "Ca sau biết việc còn lại và vấn đề tồn đọng.", ""], ["report", "Báo cáo", "Tổng hợp theo tổ máy và khoảng ngày, in hoặc xuất Excel.", "w2"]].map(([k, t, d, w]) => `<button class="${w}" data-open="${k}">${icon(k)}<b>${t}</b><span>${d}</span><em>Mở →</em></button>`).join("")}</section>
  <footer>Factory Plan · Hệ thống điều độ sản xuất · Thiết kế bởi Nguyễn Thành Danh</footer></div>`;
  $$(".go").forEach(b => b.onclick = () => { after = "home"; login(); }); $$("[data-open]").forEach(b => b.onclick = () => { after = b.dataset.open; login(); }); $$(".dl").forEach(b => b.onclick = download);
}
async function download() {
  root.innerHTML = `<div class="land"><header>${logo}<span><button class="ghost home">Trang đầu</button><button class="btn go">Đăng nhập</button></span></header><div class="get"></div></div>`;
  $(".home").onclick = welcome; $(".go").onclick = login; appBox($(".get"));
}
async function appBox(box) {
  box.innerHTML = `<div class="skeleton"></div>`;
  try {
    const a = await api("app");
    box.innerHTML = `<section class="panel center"><h2>Factory Plan cho Android</h2><p>Nhận lệnh, báo sản lượng, chụp ảnh minh chứng, báo dừng máy và bàn giao ca.</p>${a.url ? `<img src="${a.qr}" alt="Mã QR tải APK" width="220" height="220"><p><a class="btn big" href="${esc(a.url)}">${icon("app")}Tải APK</a></p><p class="muted">Hoặc quét mã bằng camera điện thoại.</p>` : "<p><b>Chưa có bản APK.</b> Quản trị viên thêm APK_URL vào file .env.</p>"}</section>
    <section class="panel"><h3>Cách cài</h3><ol class="steps"><li>Mở trang này bằng điện thoại Android hoặc quét mã.</li><li>Bấm <b>Install</b> để tải file APK.</li><li>Cho phép cài ứng dụng từ nguồn này nếu được hỏi.</li><li>Mở app, nhập địa chỉ máy chủ <code>${esc(location.origin)}</code></li><li>Đăng nhập bằng tài khoản được cấp.</li></ol>${location.hostname === "localhost" ? `<p class="muted">Điện thoại không vào được địa chỉ localhost. Hãy mở web bằng địa chỉ IP mà máy chủ in ra rồi xem lại trang này.</p>` : ""}</section>`;
  } catch (e) { box.innerHTML = fail(e.message); }
}
const fail = m => `<div class="empty">${esc(m)}</div>`;
function logout() { after = "home"; sessionStorage.clear(); token = null; meta = null; refs = {}; sheet.close(); login(); }
function login() {
  root.innerHTML = `<div class="auth"><aside>${logo}${factory()}<h2>Vào ca thôi.</h2></aside><main><form><button type="button" class="link back">${ANDROID ? "Tải app Android" : "← Trang đầu"}</button><h1>Đăng nhập</h1><label>Email<input name="email" type="email" autocomplete="username" autocapitalize="none" required></label><label>Mật khẩu<input name="password" type="password" autocomplete="current-password" required></label><p class="err" role="alert"></p><button class="btn big">Đăng nhập</button><button type="button" class="link reg">Chưa có tài khoản? Đăng ký công nhân</button></form></main></div>`;
  $(".back").onclick = ANDROID ? download : welcome;
  $(".reg").onclick = () => simple("Đăng ký tài khoản công nhân", [["fullName", "Họ tên", "text"], ["email", "Email", "email"], ["password", "Mật khẩu (từ 6 ký tự)", "password"]], "register", "Đã tạo tài khoản, mời đăng nhập.");
  $("form").onsubmit = async e => {
    e.preventDefault();
    const b = $("form .btn"); b.disabled = true; $("form .err").textContent = "";
    try { token = (await api("login", "POST", Object.fromEntries(new FormData(e.target)))).token; sessionStorage.setItem("t", token); page = after; after = "home"; await start(); }
    catch (x) { $("form .err").textContent = x.message; b.disabled = false; }
  };
}
const ROLE = { admin: "Quản trị", planner: "Điều độ", supervisor: "Giám sát", operator: "Công nhân" };
async function start() {
  try { meta = await api("meta"); } catch (e) { login(); return toast(e.message); }
  const items = [["home", "Tổng quan"], ...meta.resources.map(r => [r.key, r.title]), ["insight", "Điều độ thông minh"], ["andon", "Bảng Andon"], ["report", "Báo cáo"], ["app", "Tải app"]];
  root.innerHTML = `<div class="shell"><nav>${logo}<div class="menu">${items.map(([k, t]) => `<button data-p="${k}">${icon(k)}<span>${t}</span></button>`).join("")}</div>
  <div class="me"><b>${esc(meta.me.name.trim().split(" ").pop()[0])}</b><span>${esc(meta.me.name)}<small>${ROLE[meta.me.role]}</small></span><button data-p="key" aria-label="Đổi mật khẩu" title="Đổi mật khẩu">${icon("key")}</button><button data-p="out" aria-label="Đăng xuất" title="Đăng xuất">${icon("out")}</button></div></nav><main id="view"></main></div>`;
  $("nav").onclick = e => {
    const p = e.target.closest("button")?.dataset.p;
    if (!p) return;
    if (p === "out") return logout();
    if (p === "key") return simple("Đổi mật khẩu", [["current", "Mật khẩu hiện tại", "password"], ["next", "Mật khẩu mới", "password"]], "password", "Đã đổi mật khẩu.");
    go(p);
  };
  await show();
}
function go(p) { page = p; show(); scrollTo(0, 0); }
const nameOf = o => o ? o.orderCode || o.name || o.fullName : "–";
const ref = (kind, id) => (refs[kind] || []).find(x => x._id === id);
function label([key, , type], v) {
  if (typeof type === "object") return `<span class="tag ${esc(v)}">${esc(type[v] ?? v)}</span>`;
  if (type.startsWith("ref:")) return esc(nameOf(ref(type.slice(4), v)));
  if (type === "date") return date(v);
  if (type === "number") return num(v);
  return esc(v || "–");
}
const plain = html => { const d = document.createElement("div"); d.innerHTML = html; return d.textContent; };
const resource = k => meta.resources.find(r => r.key === k);
async function loadRefs(list) {
  await Promise.all(list.map(async n => { if (resource(n)) refs[n] = await api(n); }));
}
async function show() {
  const view = $("#view"), here = page;
  $$("nav [data-p]").forEach(b => b.classList.toggle("on", b.dataset.p === page));
  view.innerHTML = `<div class="skeleton"></div>`;
  try {
    if (page === "app") { view.innerHTML = `<div class="get"></div>`; return appBox($(".get")); }
    if (page === "home") return await home(view, here);
    if (page === "andon") return await andon(view, here);
    if (page === "insight") return await insight(view, here);
    if (page === "report") return await report(view, here);
    await list(view, here);
  } catch (e) { if (view.isConnected && here === page) view.innerHTML = fail(e.message); }
}
const progress = (o, logs) => Math.min(100, Math.round(sum(logs.filter(l => l.order === o._id), "goodQuantity") * 100 / o.quantity));
const bar = p => `<div class="bar"><i style="width:${p}%"></i></div>`;
function donut(orders) {
  const map = resource("orders").fields.find(f => f[0] === "status")[2];
  const color = { in_progress: "#d9b46a", planned: "#93b4f8", completed: "#059669", paused: "#d97706", draft: "#cbd5e1", cancelled: "#64748b" };
  let at = 0;
  const parts = Object.keys(map).map(k => { const a = at; at += orders.filter(o => o.status === k).length * 100 / (orders.length || 1); return `${color[k]} ${a}% ${at}%`; });
  return `<div class="donutwrap"><div class="donut" style="background:conic-gradient(${orders.length ? parts : "#e7e6f2 0 100%"})"><b>${orders.length}<small>lệnh</small></b></div><div>${Object.entries(map).map(([k, t]) => `<p class="key"><i style="background:${color[k]}"></i>${t}<b>${orders.filter(o => o.status === k).length}</b></p>`).join("")}</div></div>`;
}
function gantt(machines, ops) {
  const start = new Date().setHours(0, 0, 0, 0) - 4 * DAY, days = 14;
  const at = t => (t - start) * 100 / (days * DAY);
  return `<div class="scroll"><div class="gantt"><div class="line head"><span></span><div>${Array.from({ length: days }, (_, i) => `<em>${new Date(start + i * DAY).getDate()}</em>`).join("")}</div></div>${machines.map(m => `<div class="line"><span>${esc(m.name)}</span><div><s style="left:${at(Date.now())}%"></s>${ops.filter(o => o.workCenter === m._id).map(o => { const a = Math.max(0, at(new Date(o.plannedStart).setHours(0, 0, 0, 0))), b = Math.min(100, at(new Date(o.plannedEnd).setHours(0, 0, 0, 0) + DAY)); return b > a ? `<u class="${o.status}" style="left:${a}%;width:${b - a}%" title="${esc(nameOf(ref("orders", o.order)))} · ${esc(o.name)}">${esc(o.name)}</u>` : ""; }).join("")}</div></div>`).join("")}</div></div>`;
}
const dayStart = n => new Date().setHours(0, 0, 0, 0) - n * DAY;
const series = (logs, days, key) => Array.from({ length: days }, (_, i) => { const a = dayStart(days - 1 - i); return sum(logs.filter(l => { const t = +new Date(l.reportDate); return t >= a && t < a + DAY; }), key); });
function spark(v, color) {
  const max = Math.max(1, ...v), pts = v.map((n, i) => `${(i * 100 / (v.length - 1)).toFixed(1)},${(28 - n * 24 / max).toFixed(1)}`).join(" ");
  return `<svg class="spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,30 ${pts} 100,30" fill="${color}" opacity=".15"/><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
}
async function home(view, here) {
  const [orders, logs, stops, ops, machines] = await Promise.all(["orders", "logs", "stops", "operations", "centers"].map(k => api(k)));
  if (here !== page) return;
  Object.assign(refs, { orders, centers: machines });
  const open = stops.filter(s => s.status === "open"), lates = orders.filter(late), active = orders.filter(o => !["cancelled", "draft"].includes(o.status));
  const good = series(logs, 7, "goodQuantity"), bad = series(logs, 7, "defectQuantity");
  const rates = good.map((g, i) => g + bad[i] ? bad[i] * 100 / (g + bad[i]) : 0);
  const total = sum(logs, "goodQuantity") + sum(logs, "defectQuantity"), rate = total ? (sum(logs, "defectQuantity") * 100 / total).toFixed(1).replace(".", ",") : "0";
  const onTime = active.length ? Math.round((active.length - lates.length) * 100 / active.length) : 100;
  const running = machines.filter(m => !open.some(s => s.workCenter === m._id) && ops.some(o => o.workCenter === m._id && o.status === "in_progress"));
  const diff = good[6] - good[5];
  const kpis = [["Sản phẩm đạt hôm nay", num(good[6]), `${diff >= 0 ? "▲" : "▼"} ${num(Math.abs(diff))} so với hôm qua`, good, "#d9b46a", "logs"],
    ["Máy đang chạy", `${running.length}/${machines.length}`, open.length ? `${open.length} máy đang dừng` : "Không có máy dừng", running.length * 100 / (machines.length || 1), "#059669", "centers"],
    ["Tỷ lệ lỗi", rate + "%", "Tính trên mọi bản ghi", rates, "#dc2626", "logs"],
    ["Lệnh đúng hạn", onTime + "%", lates.length ? `${lates.length} lệnh trễ hạn` : "Không có lệnh trễ", onTime, "#d97706", "orders"]];
  const bars = series(logs, 12, "goodQuantity"), top = Math.max(1, ...bars);
  const alerts = [...open.map(s => ["bad", `${nameOf(ref("centers", s.workCenter))} dừng ${num(Math.max(0, Math.round((Date.now() - new Date(s.startedAt)) / 6e4)))} phút: ${s.reason}`, "stops"]),
    ...lates.map(o => ["warn", `${o.orderCode} trễ hạn (hạn ${date(o.plannedEnd)})`, "orders"]),
    ...machines.filter(m => m.status === "maintenance").map(m => ["warn", `${m.name} đang bảo trì`, "centers"]),
    ...orders.filter(o => o.status === "completed").slice(0, 3).map(o => ["ok", `${o.orderCode} đã hoàn thành`, "orders"])];
  view.innerHTML = `<header class="top"><div><h1>Trung tâm điều hành xưởng</h1><p class="muted">Chào ${esc(meta.me.name)} · ${date(Date.now())}</p></div><div class="topact"><input type="search" id="find" placeholder="Tìm lệnh, rồi nhấn Enter" aria-label="Tìm lệnh">${resource("orders").write ? `<button class="btn" id="new">${icon("plus")}Tạo lệnh</button>` : ""}</div></header>
  <div class="kpis">${kpis.map(([t, v, note, data, color, p]) => `<button class="kpi" data-go="${p}"><span>${t}</span><strong>${v}</strong><small style="color:${color}">${note}</small>${Array.isArray(data) ? spark(data, color) : `<div class="meter"><i style="width:${data}%;background:${color}"></i></div>`}</button>`).join("")}</div>
  <div class="grid"><section class="panel"><h3>Sản lượng đạt 12 ngày</h3><div class="bars">${bars.map((v, i) => `<div title="${num(v)} sản phẩm"><em>${v ? num(v) : ""}</em><i style="height:${v * 150 / top}px"></i><small>${new Date(dayStart(11 - i)).getDate()}/${new Date(dayStart(11 - i)).getMonth() + 1}</small></div>`).join("")}</div></section>
  <section class="panel"><h3>Tổ máy trực tiếp</h3><div class="machines">${machines.map(m => { const stop = open.find(x => x.workCenter === m._id), op = ops.find(x => x.workCenter === m._id && x.status === "in_progress"), o = op && orders.find(x => x._id === op.order); const [c, t, color] = stop ? ["open", "Dừng", "#dc2626"] : m.status === "maintenance" ? ["maintenance", "Bảo trì", "#d97706"] : op ? ["in_progress", "Đang chạy", "#059669"] : ["available", "Sẵn sàng", "#64748b"]; const p = o ? progress(o, logs) : 0; return `<div class="mc" title="Vòng tròn: tiến độ lệnh đang làm"><div class="gauge" style="--p:${p};--s:${color}"><span>${o ? p + "%" : "–"}</span></div><div><b>${esc(m.name)}</b><small style="color:${color}">● ${t}</small></div></div>`; }).join("") || fail("Chưa có tổ máy.")}</div></section></div>
  <div class="grid"><section class="panel"><h3>Tiến độ lệnh</h3>${active.slice(0, 6).map(o => { const p = progress(o, logs); return `<button class="prog" data-order="${o._id}"><span><b>${esc(o.orderCode)}</b> ${esc(o.productName)}</span><em>${p}%</em>${bar(p)}</button>`; }).join("") || fail("Chưa có lệnh.")}</section>
  <section class="panel"><h3>Cảnh báo</h3>${alerts.slice(0, 6).map(([c, t, p]) => `<button class="note ${c}" data-go="${p}">${esc(t)}</button>`).join("") || fail("Mọi thứ đang ổn.")}</section></div>
  <div class="grid"><section class="panel"><h3>Lịch máy</h3>${gantt(machines, ops)}</section><section class="panel"><h3>Trạng thái lệnh</h3>${donut(orders)}</section></div>`;
  view.onclick = e => {
    const g = e.target.closest("[data-go]"), o = e.target.closest("[data-order]");
    if (e.target.closest("#new")) edit(resource("orders"), {});
    else if (g) go(g.dataset.go);
    else if (o) detail(orders.find(x => x._id === o.dataset.order));
  };
  $("#find").onkeydown = async e => { if (e.key !== "Enter") return; finding = e.target.value; go("orders"); };
  await loadRefs(["users"]);
}
function csv(name, rows) {
  const cell = v => { let t = String(v); if (/^[=+\-@]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map(r => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
  a.download = name + ".csv"; a.click();
}
async function report(view, here) {
  await loadRefs(["orders", "centers"]);
  const [logs, stops] = await Promise.all([api("logs"), api("stops")]);
  if (here !== page) return;
  const iso = t => new Date(t - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  view.innerHTML = `<header class="top"><h1>Báo cáo theo tổ máy</h1></header><div class="tools"><label>Từ ngày<input type="date" id="from" value="${iso(Date.now() - 29 * DAY)}"></label><label>Đến ngày<input type="date" id="to" value="${iso(Date.now())}"></label><button class="ghost" id="print">In báo cáo</button><button class="ghost" id="csv">Xuất Excel</button></div><section class="panel" id="out"></section>`;
  let data;
  const draw = () => {
    const a = new Date($("#from").value + "T00:00"), b = new Date($("#to").value + "T23:59:59");
    const inside = v => new Date(v) >= a && new Date(v) <= b;
    data = [["Tổ máy", "Đạt", "Lỗi", "Tỷ lệ lỗi", "Số lần dừng", "Phút dừng"], ...(refs.centers || []).map(c => {
      const l = logs.filter(x => x.workCenter === c._id && inside(x.reportDate)), s = stops.filter(x => x.workCenter === c._id && inside(x.startedAt));
      const g = sum(l, "goodQuantity"), d = sum(l, "defectQuantity");
      return [c.name, g, d, (g + d ? (d * 100 / (g + d)).toFixed(1) : 0) + "%", s.length, sum(s, "durationMinutes")];
    })];
    $("#out").innerHTML = `<div class="scroll"><table><thead><tr>${data[0].map(t => `<th>${t}</th>`).join("")}</tr></thead><tbody>${data.slice(1).map(r => `<tr>${r.map((v, i) => `<td data-l="${data[0][i]}">${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>${meta.me.role === "operator" ? `<p class="muted">Chỉ tính bản ghi do bạn gửi.</p>` : ""}`;
  };
  draw();
  $("#from").onchange = $("#to").onchange = draw;
  $("#print").onclick = () => print();
  $("#csv").onclick = () => csv("bao-cao", data);
}
/* Nút thao tác nhanh trên từng dòng */
function actions(r, x) {
  const b = (d, t) => `<button class="mini" data-do="${d}">${t}</button>`;
  if (r.key === "orders" && !["completed", "cancelled"].includes(x.status)) return (x.status === "in_progress" ? b("pause", "Tạm dừng") : b("start", "Bắt đầu")) + b("done", "Hoàn thành");
  if (r.key === "stops" && x.status === "open") return b("close", "Đã xử lý");
  if (r.key === "logs" && x.hasPhoto) return b("photo", "Xem ảnh");
  return "";
}
async function list(view, here) {
  const r = resource(page);
  await loadRefs(r.fields.map(f => String(f[2])).filter(t => t.startsWith("ref:")).map(t => t.slice(4)));
  const [rows, logs] = await Promise.all([api(page), page === "orders" ? api("logs") : []]);
  if (here !== page) return;
  refs[page] = rows;
  const cols = page === "logs" || page === "handovers" || page === "stops" ? r.fields.slice(0, 5) : r.fields.slice(0, 5);
  const state = r.fields.find(f => f[0] === "status" || f[0] === "role" || f[0] === "shift");
  let pick = "", term = finding.toLowerCase(), at = 0, sort = null, up = 1;
  view.innerHTML = `<header class="top"><h1>${r.title}</h1>${r.write ? `<button class="btn add">${icon("plus")}Thêm mới</button>` : ""}</header>
  ${state ? `<div class="chips"><button data-chip="" class="on"><b>${rows.length}</b>Tất cả</button>${Object.entries(state[2]).map(([k, t]) => `<button data-chip="${k}"><b>${rows.filter(x => String(x[state[0]]) === k).length}</b>${t}</button>`).join("")}</div>` : ""}
  <div class="tools"><input type="search" value="${esc(finding)}" placeholder="Tìm trong ${r.title.toLowerCase()}…" aria-label="Tìm kiếm"><button class="ghost export">Xuất Excel</button></div><section class="panel" id="list"></section>`;
  const value = (x, f) => f[2] === "date" || f[2] === "number" ? x[f[0]] ?? "" : plain(label(f, x[f[0]]));
  const filtered = () => {
    let l = rows.filter(x => (!pick || String(x[state[0]]) === pick) && (!term || r.fields.map(f => plain(label(f, x[f[0]]))).join(" ").toLowerCase().includes(term)));
    if (sort) l = [...l].sort((a, b) => up * String(value(a, sort)).localeCompare(String(value(b, sort)), "vi", { numeric: true }));
    return l;
  };
  const draw = () => {
    const l = filtered(), pages = Math.max(1, Math.ceil(l.length / PER));
    at = Math.min(at, pages - 1);
    $("#list").innerHTML = l.length ? `<div class="scroll"><table><thead><tr>${cols.map((f, i) => `<th><button data-sort="${i}">${f[1]}${sort === f ? (up > 0 ? " ↑" : " ↓") : ""}</button></th>`).join("")}${page === "orders" ? "<th>Tiến độ</th>" : ""}<th></th></tr></thead><tbody>${l.slice(at * PER, (at + 1) * PER).map(x => `<tr data-id="${x._id}">${cols.map(f => `<td data-l="${f[1]}">${label(f, x[f[0]])}${f[0] === "plannedEnd" && page === "orders" && late(x) ? ` <span class="tag open">Trễ</span>` : ""}</td>`).join("")}${page === "orders" ? `<td data-l="Tiến độ" class="pc">${progress(x, logs)}%${bar(progress(x, logs))}</td>` : ""}<td class="acts">${actions(r, x)}${page === "orders" ? `<button class="mini" data-do="view">Chi tiết</button>` : ""}${r.write ? `<button class="mini" data-do="edit">Sửa</button>` : ""}</td></tr>`).join("")}</tbody></table></div>
    <div class="pager"><span>${l.length} bản ghi</span><button class="ghost" data-page="-1" ${at ? "" : "disabled"}>Trước</button><span>${at + 1}/${pages}</span><button class="ghost" data-page="1" ${at < pages - 1 ? "" : "disabled"}>Sau</button></div>` : fail("Chưa có dữ liệu phù hợp.");
  };
  draw(); finding = "";
  $("input[type=search]", view).oninput = e => { term = e.target.value.toLowerCase(); at = 0; draw(); };
  $(".export", view).onclick = () => { const f = r.fields.filter(f => f[2] !== "password"); csv(r.key, [f.map(f => f[1]), ...filtered().map(x => f.map(f => plain(label(f, x[f[0]]))))]); };
  if (r.write) $(".add", view).onclick = () => edit(r, {});
  view.onclick = async e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.chip !== undefined) { pick = b.dataset.chip; at = 0; $$("[data-chip]", view).forEach(c => c.classList.toggle("on", c === b)); return draw(); }
    if (b.dataset.sort) { const f = cols[b.dataset.sort]; up = sort === f ? -up : 1; sort = f; return draw(); }
    if (b.dataset.page) { at += Number(b.dataset.page); return draw(); }
    const x = rows.find(x => x._id === b.closest("tr")?.dataset.id), d = b.dataset.do;
    if (!x || !d) return;
    if (d === "edit") return edit(r, x);
    if (d === "view") return detail(x);
    try {
      if (d === "photo") return modal(`<h2>Ảnh minh chứng</h2><img class="photo" src="${esc((await api("photo/" + x._id)).photo)}" alt="Ảnh minh chứng"><div class="foot"><button type="button" class="ghost no">Đóng</button></div>`);
      b.disabled = true; await api(`action/${r.key}/${x._id}`, "POST", { do: d }); toast("Đã cập nhật."); show();
    } catch (err) { toast(err.message); b.disabled = false; }
  };
}
function modal(html) {
  sheet.innerHTML = `<form>${html}</form>`;
  const no = $(".no", sheet); if (no) no.onclick = () => sheet.close();
  if (!sheet.open) sheet.showModal();
}
async function detail(o) {
  try {
    const [ops, logs, stops, hand, centers] = await Promise.all(["operations", "logs", "stops", "handovers", "centers"].map(k => api(k)));
    refs.centers = centers;
    const mine = l => l.filter(x => x.order === o._id), p = progress(o, logs);
    const part = (t, l, f) => `<h3>${t}</h3>${l.length ? l.map(x => `<div class="machine">${f(x)}</div>`).join("") : `<p class="muted">Chưa có.</p>`}`;
    const names = (key, field) => resource(key).fields.find(f => f[0] === field)[2];
    modal(`<h2>${esc(o.orderCode)} · ${esc(o.productName)}</h2><p>${label(resource("orders").fields.find(f => f[0] === "status"), o.status)} Hạn ${date(o.plannedEnd)} · ${num(o.quantity)} sản phẩm</p>${bar(p)}<p class="muted">Hoàn thành ${p}%</p>
    ${part("Công đoạn", mine(ops).sort((a, b) => a.stepNumber - b.stepNumber), x => `<b>${x.stepNumber}</b><span><b>${esc(x.name)}</b><small>${esc(nameOf(ref("centers", x.workCenter)))} · ${date(x.plannedStart)} – ${date(x.plannedEnd)}</small></span><span class="tag ${x.status}">${names("operations", "status")[x.status]}</span>`)}
    ${part("Sản lượng gần đây", mine(logs).slice(0, 5), x => `<span><b>Đạt ${num(x.goodQuantity)}, lỗi ${num(x.defectQuantity)}</b><small>${date(x.reportDate)}</small></span>`)}
    ${part("Dừng máy", mine(stops), x => `<span><b>${esc(x.reason)}</b><small>${date(x.startedAt)}</small></span><span class="tag ${x.status}">${x.status === "open" ? "Đang dừng" : (x.durationMinutes || 0) + " phút"}</span>`)}
    ${part("Bàn giao ca", mine(hand).slice(0, 3), x => `<span><b>Giao cho ${esc(x.toUser)}</b><small>${esc([x.pendingWork, x.issues].filter(Boolean).join(" · "))}</small></span>`)}
    <div class="foot"><button type="button" class="ghost no">Đóng</button></div>`);
  } catch (e) { toast(e.message); }
}
function simple(title, fields, path, done) {
  modal(`<h2>${title}</h2>${fields.map(([k, t, type]) => `<label>${t}<input name="${k}" type="${type}" required></label>`).join("")}<p class="err" role="alert"></p><div class="foot"><button type="button" class="ghost no">Hủy</button><button class="btn">Xác nhận</button></div>`);
  $("form", sheet).onsubmit = async e => {
    e.preventDefault();
    try { await api(path, "POST", Object.fromEntries(new FormData(e.target))); sheet.close(); toast(done); }
    catch (x) { $(".err", sheet).textContent = x.message; }
  };
}
// Thu nhỏ ảnh trước khi gửi
async function shrink(file) {
  const img = await createImageBitmap(file), k = Math.min(1, 1280 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = img.width * k; c.height = img.height * k;
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.7);
}
function edit(r, x) {
  const input = ([k, t, type, optional]) => {
    const v = x[k] ?? "", req = optional || (k === "password") ? "" : "required";
    const options = typeof type === "object" ? Object.entries(type) : type.startsWith("ref:") ? (refs[type.slice(4)] || []).map(o => [o._id, nameOf(o)]) : null;
    if (options) return `<label>${t}<select name="${k}" ${req}>${optional ? `<option value="">Chưa chọn</option>` : ""}${options.map(([a, b]) => `<option value="${a}" ${String(v) === a ? "selected" : ""}>${esc(b)}</option>`).join("")}</select></label>`;
    return `<label>${t}<input name="${k}" type="${type}" ${type === "number" ? 'min="0" step="1" inputmode="numeric"' : ""} ${req} value="${esc(type === "date" ? String(v).slice(0, 10) : v)}"></label>`;
  };
  modal(`<h2>${x._id ? "Sửa" : "Thêm"} ${r.title.toLowerCase()}</h2><div class="fields">${r.fields.map(input).join("")}</div>${r.key === "logs" ? `<label>Ảnh minh chứng (chụp hoặc chọn)<input type="file" accept="image/*" capture="environment" id="shot"></label>` : ""}<p class="err" role="alert"></p><div class="foot">${x._id ? `<button type="button" class="danger del">Xóa</button>` : ""}<span></span><button type="button" class="ghost no">Hủy</button><button class="btn">Lưu</button></div>`);
  const send = async (method, body) => {
    const buttons = $$("button", sheet); buttons.forEach(b => b.disabled = true);
    try { await api(r.key + (x._id ? "/" + x._id : ""), method, body); sheet.close(); toast(method === "DELETE" ? "Đã xóa." : "Đã lưu."); show(); }
    catch (e) { $(".err", sheet).textContent = e.message; buttons.forEach(b => b.disabled = false); }
  };
  $("form", sheet).onsubmit = async e => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target)), file = $("#shot", sheet)?.files[0];
    try { if (file) body.photo = await shrink(file); } catch { return void ($(".err", sheet).textContent = "Không đọc được ảnh này."); }
    send(x._id ? "PUT" : "POST", body);
  };
  if (x._id) $(".del", sheet).onclick = e => { if (e.target.dataset.ok) return send("DELETE"); e.target.dataset.ok = 1; e.target.textContent = "Bấm lần nữa để xóa"; };
}
token ? start() : ANDROID ? login() : welcome();

/* Điều độ thông minh: dự báo ngày xong, thứ tự ưu tiên, tải máy, nguyên nhân dừng máy */
async function insight(view, here) {
  const [orders, logs, ops, machines, stops] = await Promise.all(["orders", "logs", "operations", "centers", "stops"].map(k => api(k)));
  if (here !== page) return;
  const today = dayStart(0);
  const rows = orders.filter(o => !["completed", "cancelled", "draft"].includes(o.status)).map(o => {
    const mine = logs.filter(l => l.order === o._id), done = sum(mine, "goodQuantity"), left = Math.max(0, o.quantity - done);
    const first = Math.min(...mine.map(l => +new Date(l.reportDate)));
    const rate = done ? done / (Math.max(0, Math.round((today - new Date(first).setHours(0, 0, 0, 0)) / DAY)) + 1) : 0;
    const due = new Date(o.plannedEnd).setHours(0, 0, 0, 0), days = Math.round((due - today) / DAY) + 1;
    const eta = !left ? today : rate ? today + (Math.ceil(left / rate) - 1) * DAY : null;
    const need = left ? Math.ceil(left / Math.max(1, days)) : 0;
    const state = !left ? ["completed", "Đủ số lượng"] : days <= 0 ? ["urgent", "Quá hạn"] : !rate ? ["planned", "Chưa có sản lượng"] : eta > due ? ["urgent", "Dự báo trễ"] : ["completed", "Kịp hạn"];
    return { o, left, rate, days, eta, need, state };
  }).sort((a, b) => a.days - b.days || b.left - a.left);
  const load = machines.map(m => {
    const busy = Array.from({ length: 7 }, (_, i) => today + i * DAY).filter(d => ops.some(x => x.workCenter === m._id && x.status !== "completed" && new Date(x.plannedStart).setHours(0, 0, 0, 0) <= d && +new Date(x.plannedEnd) >= d)).length;
    return { name: m.name, busy };
  }).sort((a, b) => b.busy - a.busy);
  const why = {};
  stops.forEach(x => { const min = x.durationMinutes ?? Math.max(0, Math.round(((x.endedAt ? new Date(x.endedAt) : Date.now()) - new Date(x.startedAt)) / 6e4)); why[x.reason] = (why[x.reason] || 0) + min; });
  const top = Object.entries(why).sort((a, b) => b[1] - a[1]).slice(0, 5), max = Math.max(1, ...top.map(x => x[1]));
  const meter = (p, c) => `<div class="meter thin"><i style="width:${p}%;background:${c}"></i></div>`;
  view.innerHTML = `<div class="top"><h1>Điều độ thông minh</h1></div>
  <section class="panel"><h3>Nên làm lệnh nào trước</h3><p class="muted">Xếp theo hạn giao gần nhất. Dự báo dựa trên sản lượng đạt trung bình mỗi ngày đã ghi.</p>
  ${rows.length ? `<div class="scroll"><table><thead><tr><th>Thứ tự</th><th>Lệnh</th><th>Còn lại</th><th>Cần mỗi ngày</th><th>Đang đạt mỗi ngày</th><th>Dự kiến xong</th><th>Đánh giá</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${i + 1}</td><td><b>${esc(r.o.orderCode)}</b> ${esc(r.o.productName)}</td><td>${num(r.left)}</td><td>${num(r.need)}</td><td>${num(Math.round(r.rate))}</td><td>${r.eta === null ? "–" : date(r.eta)}</td><td><span class="tag ${r.state[0]}">${r.state[1]}</span></td></tr>`).join("")}</tbody></table></div>` : `<div class="empty">Không có lệnh đang mở.</div>`}</section>
  <div class="grid two"><section class="panel"><h3>Tải máy 7 ngày tới</h3>${load.map(m => `<p class="key">${esc(m.name)}<b>${m.busy}/7 ngày</b></p>${meter(m.busy * 100 / 7, m.busy >= 6 ? "#dc2626" : m.busy ? "#d9b46a" : "#cbd5e1")}`).join("") || `<div class="empty">Chưa có tổ máy.</div>`}</section>
  <section class="panel"><h3>Nguyên nhân dừng máy nhiều nhất</h3>${top.map(([k, v]) => `<p class="key">${esc(k)}<b>${num(v)} phút</b></p>${meter(v * 100 / max, "#d97706")}`).join("") || `<div class="empty">Chưa ghi nhận lần dừng máy nào.</div>`}</section></div>`;
}

/* Bảng Andon: màn hình lớn treo ở xưởng, tự làm mới mỗi 15 giây */
async function andon(view, here) {
  const [machines, ops, stops, logs] = await Promise.all(["centers", "operations", "stops", "logs"].map(k => api(k)));
  if (here !== page) return;
  const today = dayStart(0), made = sum(logs.filter(l => +new Date(l.reportDate) >= today), "goodQuantity");
  const tiles = machines.map(m => {
    const stop = stops.find(x => x.workCenter === m._id && x.status === "open");
    const op = ops.find(x => x.workCenter === m._id && x.status === "in_progress");
    const [cls, label, note] = stop ? ["stop", "Đang dừng", stop.reason] : m.status === "maintenance" ? ["fix", "Bảo trì", "Tạm ngưng nhận việc"] : op ? ["run", "Đang chạy", op.name] : ["idle", "Sẵn sàng", "Chưa có việc"];
    return `<article class="lamp ${cls}"><i></i><h3>${esc(m.name)}</h3><strong>${label}</strong><p>${esc(note || "")}</p></article>`;
  }).join("");
  view.innerHTML = `<div id="andon"><div class="top"><div><h1>Bảng Andon</h1><p class="muted">Đạt hôm nay: <b>${num(made)}</b> sản phẩm, cập nhật lúc ${new Date().toLocaleTimeString("vi-VN")}</p></div><button class="btn" id="full">Toàn màn hình</button></div><div class="lamps">${tiles || `<div class="empty">Chưa có tổ máy. Hãy thêm tổ máy trước.</div>`}</div></div>`;
  view.querySelector("#full").onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  clearTimeout(andon.timer);
  andon.timer = setTimeout(() => { if (page === "andon" && view.querySelector("#andon")) andon(view, page).catch(() => {}); }, 15000);
}
