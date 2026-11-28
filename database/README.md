# 🍗 ChickenFun - Database Initialization & Sample Data Guide

Thư mục này chứa toàn bộ Database Schema (DDL) và Dữ Liệu Mẫu (Seed Data phong phú) được **tách biệt độc lập theo từng Microservice** (Database-per-Service Architecture), hỗ trợ bạn chạy và tạo database độc lập hoặc chạy gộp chung.

---

## 📂 Danh Sách Các File SQL Theo Từng Service

| File SQL | Microservice Tương Ứng | Port Service | Tên Database Gợi Ý | Mô Tả & Bảng Chứa |
| :--- | :--- | :---: | :---: | :--- |
| **[01_user_service.sql](file:///c:/Projects/ChickenFun/database/01_user_service.sql)** | `user-service` | `8083` | `chickenfun_user` | Bảng `users` (Admin, Staff POS, Khách hàng VIP, Google Auth, SĐT OTP, Tích điểm) |
| **[02_product_service.sql](file:///c:/Projects/ChickenFun/database/02_product_service.sql)** | `product-service` | `8081` | `chickenfun_product` | Bảng `categories`, `products` (17 món ăn Jollibee-style, đa ngôn ngữ VI-EN-KO, ảnh HD) |
| **[03_voucher_service.sql](file:///c:/Projects/ChickenFun/database/03_voucher_service.sql)** | `voucher-service` | `8084` | `chickenfun_voucher` | Bảng `vouchers` (Mã giảm 20%, giảm 50K, Freeship, Family Combo, đổi bằng điểm) |
| **[04_order_service.sql](file:///c:/Projects/ChickenFun/database/04_order_service.sql)** | `order-service` | `8082` | `chickenfun_order` | Bảng `orders`, `order_items`, `delivery_addresses` (Đơn giao hàng, Ăn tại quán, Mang về) |
| **[init.sql](file:///c:/Projects/ChickenFun/database/init.sql)** | *All-in-One* | `5432` | `chickenfun` | Chạy toàn bộ 4 service vào chung 1 database (Dành cho Docker Compose khởi động 1 chạm) |
| **[init_separate_databases.sql](file:///c:/Projects/ChickenFun/database/init_separate_databases.sql)** | *Admin Setup* | `5432` | `postgres` | Lệnh nhanh tạo sẵn 4 database riêng biệt trên PostgreSQL server |

---

## 🚀 Cách 1: Tạo Database & Chạy Riêng Lẻ Từng Service (Khuyên Dùng)

### Bước 1: Tạo 4 Database trên PostgreSQL
Mở terminal (PowerShell hoặc CMD) và kết nối PostgreSQL:
```powershell
# Chạy script tạo sẵn 4 DB
psql -U postgres -f database/init_separate_databases.sql

# HOẶC gõ lệnh tạo thủ công từng DB:
createdb -U postgres chickenfun_user
createdb -U postgres chickenfun_product
createdb -U postgres chickenfun_voucher
createdb -U postgres chickenfun_order
```

### Bước 2: Import bảng và dữ liệu mẫu cho từng Service
Chạy từng lệnh tương ứng vào đúng Database:
```powershell
# 1. Chạy User Service DB
psql -U postgres -d chickenfun_user -f database/01_user_service.sql

# 2. Chạy Product Service DB
psql -U postgres -d chickenfun_product -f database/02_product_service.sql

# 3. Chạy Voucher Service DB
psql -U postgres -d chickenfun_voucher -f database/03_voucher_service.sql

# 4. Chạy Order Service DB
psql -U postgres -d chickenfun_order -f database/04_order_service.sql
```

### Bước 3: Cấu hình Spring Boot kết nối vào từng DB
Khi chạy từng Microservice riêng lẻ (ví dụ trong IntelliJ IDEA hoặc `mvn spring-boot:run`), bạn chỉ cần truyền biến môi trường DataSource:

- **user-service**: `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/chickenfun_user`
- **product-service**: `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/chickenfun_product`
- **voucher-service**: `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/chickenfun_voucher`
- **order-service**: `SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/chickenfun_order`

---

## 🖥️ Cách 2: Sử Dụng Giao Diện Trực Quan (DBeaver / pgAdmin / Navicat)

1. Mở công cụ quản lý Database của bạn (DBeaver / pgAdmin / IntelliJ Database Tool).
2. Tạo 1 Database mới (ví dụ: `chickenfun_product`).
3. Mở file SQL tương ứng (ví dụ: `database/02_product_service.sql`).
4. Nhấn **Execute SQL Script** (phím tắt `Ctrl + Enter` hoặc `Alt + X`).
5. Kiểm tra bảng và dữ liệu mẫu vừa tạo.

---

## ⚡ Cách 3: Chạy Tự Động Toàn Bộ Bằng Docker Compose (All-in-One)

Nếu bạn muốn khởi động nhanh bằng Docker Compose:
```powershell
docker compose up -d
```
Container PostgreSQL sẽ tự động nạp toàn bộ cấu trúc và dữ liệu mẫu từ [database/init.sql](file:///c:/Projects/ChickenFun/database/init.sql).

---

## 👤 Danh Sách Tài Khoản Dữ Liệu Mẫu Có Sẵn

| Quyền hạn | Email | SĐT | Điểm tích lũy | Public ID | Mục đích test |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **Quản trị viên (ADMIN)** | `admin@chickenfun.vn` | `0909000001` | 100,000 | `usr_admin_master` | Đăng nhập Admin Dashboard, CRUD món ăn, tạo voucher |
| **Thu ngân (STAFF_POS)** | `cashier.q1@chickenfun.vn` | `0909000002` | 0 | `usr_staff_pos_01` | Mở màn hình POS, bán hàng tại quầy |
| **Khách hàng VIP 1** | `nguyen.van.an@gmail.com` | `0912345678` | 15,000 | `usr_an_nguyen_98` | Test đặt hàng giao tận nơi, đổi voucher, tiêu điểm |
| **Khách hàng VIP 2** | `jollibee.fan@gmail.com` | `0903999888` | 28,000 | `usr_lan_tran_45` | Test đặt hàng mang về (Takeaway), đổi voucher 50K |
| **Khách hàng mới** | `minh.le@gmail.com` | `0988776655` | 5,000 | `usr_minh_le_09` | Test đăng ký mới tặng 5.000 điểm |
