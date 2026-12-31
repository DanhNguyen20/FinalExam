# Factory Plan - Phân tích và thiết kế

## 1. Bài toán
Xưởng nhỏ theo dõi lệnh sản xuất bằng giấy và tin nhắn nên dễ trùng lịch máy, trễ hạn mà không biết sớm. Factory Plan giúp lập lệnh, xếp máy, ghi sản lượng và cảnh báo dừng máy, trễ hạn.

## 2. Vai trò
Quản trị (tài khoản, toàn bộ dữ liệu), Điều độ (lệnh, tổ máy), Giám sát (công đoạn), Công nhân (lệnh được giao, sản lượng, dừng máy, bàn giao ca).

## 3. Luồng hoạt động
Điều độ tạo lệnh trên web → xếp công đoạn vào tổ máy → công nhân nhận lệnh trên app, bắt đầu, ghi sản lượng, chụp ảnh, báo dừng máy → dữ liệu lưu MongoDB → dashboard và báo cáo trên web.

## 4. Kiến trúc
Website (Pug, CSS, JS) / Android (Expo) → REST API Express (routes → middleware → controllers → models) → MongoDB.

## 5. Phác thảo giao diện
Web: thanh menu trái | tiêu đề, 4 thẻ số liệu, biểu đồ, tổ máy, lịch máy.
App: Đăng nhập → 5 tab (Tổng quan, Lệnh, Sản lượng, Dừng máy, Tôi) → Danh sách → Biểu mẫu.

## 6. Kế hoạch
Phân tích → thiết kế dữ liệu và API → backend → kiểm thử Postman → web, app → tích hợp → triển khai.

## 7. API bổ sung và mã lỗi
- GET /api/v2/{tên}?q=&status=&order= : tìm kiếm, lọc tại máy chủ.
- GET /api/v2/{tên}/{id} : xem chi tiết.
- GET /api/v2/dashboard : số liệu tổng hợp.
- Xác thực: header `Authorization: Bearer <token>` (trừ login, register, app).

Ví dụ: `POST /api/v2/login` với `{"email":"planner@factory.local","password":"123456"}` trả `200 {"token":"..."}`. Sai mật khẩu trả `401 {"success":false,"message":"Email hoặc mật khẩu không đúng."}`.

Mã lỗi: 400 dữ liệu sai hoặc ID sai định dạng; 401 chưa đăng nhập; 403 không đủ quyền; 404 không tìm thấy; 409 trùng mã, trùng lịch hoặc còn dữ liệu liên quan; 500 lỗi máy chủ.

## 8. Kịch bản nghiệm thu
| STT | Kịch bản | Kết quả mong đợi | Thực tế |
|---|---|---|---|
| 1 | Đăng nhập web và Android | Đúng quyền | Chưa chạy |
| 2 | Thêm trên web | Android thấy khi tải lại | Chưa chạy |
| 3 | Sửa, xóa trên Android | Web thấy khi tải lại | Chưa chạy |
| 4 | Thiếu dữ liệu, sai ID | 400 hoặc 404 | Chưa chạy |
| 5 | Công nhân xem dữ liệu người khác | 403 hoặc 404 | Chưa chạy |
| 6 | Tắt mạng trên Android | Báo lỗi, không thoát | Chưa chạy |

## 9. Thiết kế chi tiết

### Công nghệ
- Máy chủ: Node.js, Express, Mongoose, MongoDB Atlas. Xác thực JWT (8 giờ), mật khẩu băm bcrypt.
- Web: HTML/CSS/JavaScript trong `public/`, dùng được trên máy tính và điện thoại.
- Android: React Native (Expo) trong `mobile/`, dùng chung API `/api/v2`.

## Chức năng
Đăng nhập, đăng ký, đổi mật khẩu, phân quyền; quản lý lệnh sản xuất, công đoạn (chặn trùng lịch), tổ máy, sản lượng (kèm ảnh), dừng máy, bàn giao ca, nhân viên; tổng quan có biểu đồ và lịch máy; báo cáo theo tổ máy; xuất CSV; tải APK bằng mã QR.

Lịch máy và báo cáo chỉ có trên web.

## Phân quyền
| Dữ liệu | Được xem | Được thêm, sửa, xóa |
|---|---|---|
| Lệnh sản xuất | Quản trị, Điều độ, Giám sát, Công nhân | Quản trị, Điều độ |
| Công đoạn | Quản trị, Điều độ, Giám sát, Công nhân | Quản trị, Điều độ, Giám sát |
| Tổ máy | Quản trị, Điều độ, Giám sát, Công nhân | Quản trị, Điều độ |
| Sản lượng | Quản trị, Điều độ, Giám sát, Công nhân | Quản trị, Điều độ, Giám sát, Công nhân |
| Dừng máy | Quản trị, Điều độ, Giám sát, Công nhân | Quản trị, Điều độ, Giám sát, Công nhân |
| Bàn giao ca | Quản trị, Điều độ, Giám sát, Công nhân | Quản trị, Điều độ, Giám sát, Công nhân |
| Nhân viên | Quản trị, Điều độ | Quản trị |

Công nhân chỉ xem và sửa lệnh được giao cho mình và bản ghi do mình tạo (sản lượng, dừng máy, bàn giao ca). Với lệnh, công nhân chỉ được bắt đầu, tạm dừng, hoàn thành.

## Cấu trúc dữ liệu

### Lệnh sản xuất (`/api/v2/orders`)
| Trường | Ý nghĩa | Kiểu | Bắt buộc |
|---|---|---|---|
| orderCode | Mã lệnh | chữ | có |
| productName | Sản phẩm | chữ | có |
| quantity | Số lượng | số | có |
| status | Trạng thái | một trong: draft, planned, in_progress, paused, completed, cancelled | có |
| plannedEnd | Hạn | ngày | có |
| productCode | Mã sản phẩm | chữ | có |
| plannedStart | Bắt đầu | ngày | có |
| priority | Ưu tiên | một trong: low, normal, high, urgent | có |
| assignedTo | Công nhân | tham chiếu users | không |

### Công đoạn (`/api/v2/operations`)
| Trường | Ý nghĩa | Kiểu | Bắt buộc |
|---|---|---|---|
| name | Công đoạn | chữ | có |
| order | Lệnh sản xuất | tham chiếu orders | có |
| workCenter | Tổ máy | tham chiếu centers | có |
| status | Trạng thái | một trong: waiting, in_progress, completed, blocked | có |
| plannedStart | Bắt đầu | ngày | có |
| plannedEnd | Kết thúc | ngày | có |
| stepNumber | Bước số | số | có |
| plannedQuantity | Số lượng | số | có |

### Tổ máy (`/api/v2/centers`)
| Trường | Ý nghĩa | Kiểu | Bắt buộc |
|---|---|---|---|
| name | Tên tổ máy | chữ | có |
| centerCode | Mã | chữ | có |
| machineName | Máy | chữ | có |
| status | Trạng thái | một trong: available, busy, maintenance | có |
| capacityPerShift | Năng lực/ca | số | có |
| teamName | Tổ phụ trách | chữ | có |
| location | Vị trí | chữ | không |

### Sản lượng (`/api/v2/logs`)
| Trường | Ý nghĩa | Kiểu | Bắt buộc |
|---|---|---|---|
| order | Lệnh sản xuất | tham chiếu orders | có |
| workCenter | Tổ máy | tham chiếu centers | có |
| goodQuantity | Đạt | số | có |
| defectQuantity | Lỗi | số | có |
| shift | Ca | một trong: shift_1, shift_2, shift_3 | có |
| note | Ghi chú | chữ | không |

### Dừng máy (`/api/v2/stops`)
| Trường | Ý nghĩa | Kiểu | Bắt buộc |
|---|---|---|---|
| order | Lệnh sản xuất | tham chiếu orders | có |
| workCenter | Tổ máy | tham chiếu centers | có |
| reason | Lý do | chữ | có |
| status | Trạng thái | một trong: open, closed | có |

### Bàn giao ca (`/api/v2/handovers`)
| Trường | Ý nghĩa | Kiểu | Bắt buộc |
|---|---|---|---|
| order | Lệnh sản xuất | tham chiếu orders | có |
| shift | Ca | một trong: shift_1, shift_2, shift_3 | có |
| toUser | Người nhận | chữ | có |
| goodQuantity | Đạt | số | có |
| defectQuantity | Lỗi | số | có |
| pendingWork | Việc còn lại | chữ | không |
| issues | Vấn đề | chữ | không |
| notes | Ghi chú | chữ | không |

### Nhân viên (`/api/v2/users`)
| Trường | Ý nghĩa | Kiểu | Bắt buộc |
|---|---|---|---|
| fullName | Họ tên | chữ | có |
| email | Email | chữ | có |
| role | Vai trò | một trong: admin, planner, supervisor, operator | có |
| isActive | Trạng thái | một trong: true, false | có |
| password | Mật khẩu mới | mật khẩu | không |

## API
| Phương thức | Đường dẫn | Công dụng |
|---|---|---|
| POST | /api/v2/login, /register | Đăng nhập, đăng ký |
| GET | /api/v2/app | Link và mã QR tải app |
| GET | /api/v2/meta | Người dùng hiện tại và quyền |
| POST | /api/v2/password | Đổi mật khẩu |
| GET, POST | /api/v2/{tên} | Danh sách (tối đa 300 bản ghi mới nhất), thêm |
| PUT, DELETE | /api/v2/{tên}/{id} | Sửa, xóa |
| POST | /api/v2/action/orders/{id} | do: start, pause, done |
| POST | /api/v2/action/stops/{id} | do: close |
| GET | /api/v2/photo/{id} | Ảnh minh chứng |
