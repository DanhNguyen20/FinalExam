# Factory Plan - Hệ thống điều độ sản xuất
Họ tên: Nguyễn Thành Danh | Lớp: (điền) | MSSV: (điền)

## Chức năng
Web: dashboard, lệnh sản xuất, công đoạn, tổ máy, sản lượng, dừng máy, bàn giao ca, nhân viên, điều độ thông minh, báo cáo.
Android: đăng nhập, tổng quan, thêm sửa xóa dữ liệu, chụp ảnh minh chứng.

## Sơ đồ
```
Website ─┐
         ├─> REST API (Express, MVC) ─> MongoDB
Android ─┘
```

## Chạy backend
    cd backend
    copy .env.example .env   (điền MONGODB_URI, JWT_SECRET)
    npm.cmd install
    node server.js
`npm.cmd run seed` tạo dữ liệu mẫu (xóa dữ liệu cũ). Tài khoản: admin@, planner@, supervisor@, operator@factory.local, mật khẩu 123456.

## Build APK
    cd mobile
    npm.cmd install
    npx.cmd eas-cli@latest build -p android --profile preview

## Liên kết và minh chứng
Web/API: (điền sau khi triển khai) | APK: (điền) | Video: (điền) | Ảnh: (thêm)
