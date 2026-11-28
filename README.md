# 🍗 CHICKENFUN - NỀN TẢNG QUẢN LÝ NHÀ HÀNG & BÁN HÀNG ĐA KÊNH TOÀN DIỆN
### Enterprise Omnichannel F&B Restaurant Management Platform

![Java 21](https://img.shields.io/badge/Java-21-orange?style=flat-square&logo=openjdk)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.5-brightgreen?style=flat-square&logo=springboot)
![Spring Cloud](https://img.shields.io/badge/Spring%20Cloud-2023.0.3-blue?style=flat-square)
![React](https://img.shields.io/badge/React-18.3-61dafb?style=flat-square&logo=react)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=flat-square&logo=postgresql)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ed?style=flat-square&logo=docker)
![Selenium](https://img.shields.io/badge/Selenium-4.26-43B02A?style=flat-square&logo=selenium)
![Tests](https://img.shields.io/badge/Unit%20Tests-100%25%20Passed-success?style=flat-square)

---

## 🏢 1. TỔNG QUAN DỰ ÁN (EXECUTIVE SUMMARY)

**ChickenFun** là giải pháp phần mềm thương mại trọn gói phục vụ vận hành chuỗi nhà hàng ẩm thực và thức ăn nhanh (Fast-Food Chains). Hệ thống được thiết kế theo tiêu chuẩn công nghiệp hiện đại, kết nối liền mạch giữa kênh bán hàng trực tuyến (**Online Customer Web Ordering**) và kênh bán hàng trực tiếp tại quầy (**In-Store POS Terminal**), đồng thời tích hợp trung tâm quản trị tập trung (**Centralized Admin Portal**).

### 🎯 Giá Trị Cốt Lõi Cho Doanh Nghiệp:
* **Tối ưu trải nghiệm khách hàng:** Đặt món đa nền tảng (Mobile/Desktop), tìm kiếm nhanh, cá nhân hóa khẩu vị (độ cay, nước uống, ghi chú bếp).
* **Đăng ký tài khoản an toàn qua SĐT & OTP:** Quy trình xác thực số điện thoại chuẩn xác với **cơ chế 4 lớp chống Spam OTP**, bảo vệ tối đa chi phí gửi SMS Gateway của doanh nghiệp.
* **Hệ sinh thái khách hàng thân thiết (Loyalty & Rewards Engine):** Tự động tích điểm ẩm thực 5% sau mỗi đơn hàng, quy đổi 100 pt = 100 VNĐ, đổi mã giảm giá Voucher thông minh.
* **Vận hành quầy POS mượt mà:** Màn hình thu ngân chuyên dụng, tra cứu thành viên qua SĐT, trừ điểm, áp khuyến mãi, thanh toán VietQR động và in hóa đơn nhiệt tiêu chuẩn.
* **Sẵn sàng mở rộng chuỗi (Franchise-Ready):** Kiến trúc vi dịch vụ (Microservices) độc lập, dễ dàng nâng cấp tải, mở thêm chi nhánh mà không gây gián đoạn hệ thống.

---

## 🏛️ 2. KIẾN TRÚC VI DỊCH VỤ (MICROSERVICES ARCHITECTURE)

Hệ thống backend được phân rã thành các dịch vụ độc lập, giao tiếp nội bộ qua **Spring Cloud OpenFeign** và điều phối qua **Eureka Service Registry**:

```
                                  [ KHÁCH HÀNG / THU NGÂN / ADMIN ]
                                                  │
                                                  ▼
                                       ┌─────────────────────┐
                                       │     API GATEWAY     │ :8080
                                       │ (CORS, Rate Limit)  │
                                       └──────────┬──────────┘
                                                  │ (Dynamic Routing / lb://)
            ┌─────────────────────────────────────┼─────────────────────────────────────┐
            │                                     │                                     │
            ▼                                     ▼                                     ▼
┌───────────────────────┐             ┌───────────────────────┐             ┌───────────────────────┐
│    PRODUCT-SERVICE    │ :8081       │     ORDER-SERVICE     │ :8082       │     USER-SERVICE      │ :8083
│  - Danh mục, Menu món │             │  - Đặt hàng & POS quầy│             │  - OTP Phone & Spam   │
│  - R2 Media & Đa ngữ  │             │  - Sổ địa chỉ nhận    │             │  - Ví điểm & Google   │
└───────────────────────┘             └───────────┬───────────┘             └───────────▲───────────┘
                                                  │                                     │
                                                  │ (OpenFeign)                         │ (OpenFeign)
                                                  ▼                                     │
                                      ┌───────────────────────┐                         │
                                      │    VOUCHER-SERVICE    │ :8084                   │
                                      │  - Động cơ khuyến mãi │─────────────────────────┘
                                      │  - Đổi điểm lấy mã    │
                                      └───────────────────────┘
                                                  ▲
                                                  │ (Heartbeat / Service Discovery)
                                      ┌───────────────────────┐
                                      │     EUREKA SERVER     │ :8761
                                      │  - Central Registry   │
                                      └───────────────────────┘
```

| Microservice | Cổng Port | Vai Trò & Nghiệp Vụ Cốt Lõi | Công Nghệ Chủ Đạo |
| :--- | :---: | :--- | :--- |
| **`eureka-server`** | `8761` | Trung tâm đăng ký & khám phá dịch vụ (Service Registry), kiểm tra trạng thái sức khỏe (Health Check). | Spring Cloud Netflix Eureka |
| **`api-gateway`** | `8080` | Điểm vào duy nhất (Single Entry Point), định tuyến tải động (`lb://`), bảo mật CORS tập trung, Rate Limiter. | Spring Cloud Gateway, Reactive |
| **`product-service`** | `8081` | Quản lý cây danh mục, menu thực đơn gà rán/mì Ý/combo, đồng bộ ảnh Cloudflare R2, đa ngôn ngữ VI/EN/KO. | Spring Boot, JPA, PostgreSQL |
| **`order-service`** | `8082` | Xử lý vòng đời đơn hàng (Pending -> Preparing -> Ready -> Delivering -> Completed), quản lý sổ địa chỉ khách, POS. | Spring Boot, JPA, OpenFeign |
| **`user-service`** | `8083` | Xác thực SĐT + OTP chống spam, Google OAuth2, quản lý hồ sơ cá nhân và ví điểm thưởng Loyalty Points. | Spring Boot, Security, Concurrent Hash |
| **`voucher-service`** | `8084` | Động cơ kiểm tra mã giảm giá (% hoặc số tiền), trần giảm giá, kiểm tra điều kiện đơn và đổi điểm thưởng lấy voucher. | Spring Boot, JPA, OpenFeign |
| **`e2e-test`** | `--` | Bộ kiểm thử tự động toàn diện giao diện Frontend (End-to-End) tương thích Chrome & Edge. | Java 21, Selenium 4, JUnit 5 |

---

## 🛡️ 3. TÍNH NĂNG ĐĂNG KÝ SĐT & CƠ CHẾ CHỐNG SPAM OTP

Để bảo vệ hệ thống trước các cuộc tấn công DDoS, spam SMS và vét cạn OTP, hệ thống trang bị kiến trúc kiểm soát đa tầng:

### Quy Trình Đăng Ký & Nhận OTP:
1. **Phân luồng nghiệp vụ thông minh:**
   * **Chế độ Đăng ký (Register):** Tự động kiểm tra số điện thoại. Nếu số đã tồn tại trên hệ thống, ngay lập tức thông báo lỗi `USER_ALREADY_EXISTS` và hỗ trợ chuyển sang Đăng nhập chỉ với 1 click.
   * **Chế độ Đăng nhập (Login):** Nếu số chưa từng đăng ký, báo lỗi `USER_NOT_REGISTERED` và hướng dẫn đăng ký để nhận 5.000 điểm chào mừng.
2. **Cơ chế 4 lớp chống Spam OTP:**
   * ⏱️ **Lớp 1 - Cooldown 60 giây:** Bắt buộc chờ tối thiểu 60 giây giữa các lần yêu cầu gửi lại mã cho cùng một số điện thoại (có đồng hồ đếm ngược trực quan).
   * 🛡️ **Lớp 2 - Rate Limiting Cửa sổ 15 phút:** Giới hạn tối đa **5 lần yêu cầu OTP trong vòng 15 phút** cho mỗi số điện thoại. Ngăn chặn triệt để hành vi spam gây cạn kiệt tài khoản SMS.
   * 🔒 **Lớp 3 - Khóa mã sau 5 lần nhập sai:** Mỗi phiên OTP chỉ cho phép nhập sai tối đa 5 lần. Quá số lần cho phép, mã lập tức bị tiêu hủy.
   * ⏳ **Lớp 4 - Thời gian sống (TTL) 5 phút & Single-Use:** Mã OTP hết hạn sau 300 giây. Sau khi xác thực thành công, mã bị xóa ngay lập tức khỏi bộ nhớ nhằm triệt tiêu nguy cơ Replay Attack.
3. **Chuẩn hóa số điện thoại:** Tự động chuẩn hóa các đầu số `+84`, `84`, định dạng lại thành số di động Việt Nam 10 chữ số hợp lệ (`03x`, `05x`, `07x`, `08x`, `09x`).

---

## 🎁 4. HỆ SINH THÁI KHÁCH HÀNG THÂN THIẾT & KHUYẾN MÃI

### 1. Cơ Chế Tích Lũy Điểm Ẩm Thực (Loyalty Points):
* **Tặng ngay khi gia nhập:** Mọi tài khoản tạo mới (qua OTP hoặc Google) đều được tặng ngay **5.000 điểm** chào mừng (tương đương 5.000 VNĐ).
* **Hoàn 5% sau mỗi đơn hàng:** Khi đơn hàng hoàn tất, hệ thống tự động cộng **5% giá trị tiền hàng** vào ví điểm của khách hàng.
* **Quy đổi minh bạch 1:1:**
  $$\text{100 điểm} = 100 \text{ VNĐ} \quad\Longleftrightarrow\quad \text{1.000 điểm} = 1.000 \text{ VNĐ}$$
* **Sử dụng điểm linh hoạt:**
  * Trừ trực tiếp vào hóa đơn thanh toán Online hoặc tại quầy POS.
  * Đổi lấy các mã giảm giá Voucher giá trị cao trong mục **Voucher Shop**.

### 2. Động Cơ Voucher Khuyến Mãi:
* **Hỗ trợ đa dạng loại giảm giá:** Giảm theo tỷ lệ phần trăm (VD: Giảm 20% tối đa 40.000đ) hoặc giảm số tiền cố định (VD: Giảm 50.000đ cho đơn từ 180.000đ).
* **Kiểm tra chặt chẽ thời gian thực qua OpenFeign:** Khi đơn hàng được tạo, `order-service` sẽ gọi sang `voucher-service` để khóa mã và áp dụng chính xác theo luật khuyến mãi.

---

## 🔒 5. BẢO MẬT & KIẾN TRÚC MÃ ĐỊNH DANH KÉP (DUAL-ID PATTERN)

Hệ thống áp dụng nghiêm ngặt mô hình **Dual-ID** để triệt tiêu hoàn toàn lỗ hổng bảo mật **IDOR (Insecure Direct Object References)**:

| Loại Thực Thể | Mã Nội Bộ CSDL (Internal ID) | Mã Công Khai (Public ID) | Mục Đích & Phạm Vi Ứng Dụng |
| :--- | :--- | :--- | :--- |
| **Người Dùng (User)** | `BIGSERIAL` (VD: `1`, `2`) | `usr_an_nguyen_98` | Hiển thị giao diện, in trên hóa đơn, tra cứu tại quầy POS. |
| **Đơn Hàng (Order)** | `BIGSERIAL` (VD: `101`) | `ord_pub_20261128_901` | Theo dõi đơn hàng thời gian thực, quét mã QR hóa đơn. |
| **Món Ăn (Product)** | `BIGSERIAL` (VD: `15`) | `prd_chk_spicy_2pc` | Tích hợp API, liên kết giỏ hàng, SEO thân thiện. |
| **Mã Giảm Giá (Voucher)**| `BIGSERIAL` (VD: `4`) | `vch_welcome_20k` | Nhập mã khuyến mãi, chia sẻ chiến dịch marketing. |

---

## 💻 6. HƯỚNG DẪN KHỞI CHẠY HỆ THỐNG

### Yêu Cầu Môi Trường (Prerequisites):
* **Java Development Kit (JDK):** Phiên bản **Java 21 LTS** (Khuyên dùng Eclipse Temurin hoặc Oracle OpenJDK 21).
* **Node.js:** Phiên bản **Node 18+** hoặc Node 20 LTS.
* **Cơ sở dữ liệu:** **PostgreSQL 15+** hoặc **Docker Desktop**.

---

### BƯỚC 1: KHỞI TẠO CƠ SỞ DỮ LIỆU POSTGRESQL

Hệ thống hỗ trợ 2 phương án tổ chức dữ liệu tùy theo nhu cầu triển khai:
* **Phương án 1 (Khuyên dùng cho Microservices độc lập):** Chạy script [database/init_separate_databases.sql](file:///c:/Projects/ChickenFun/database/init_separate_databases.sql) để tạo 4 cơ sở dữ liệu riêng biệt:
  * `chickenfun_user`
  * `chickenfun_product`
  * `chickenfun_voucher`
  * `chickenfun_order`
* **Phương án 2 (Đơn giản / Một Database chung):** Chạy script [database/init.sql](file:///c:/Projects/ChickenFun/database/init.sql) trên database `chickenfun`.

---

### BƯỚC 2: CẤU HÌNH BIẾN MÔI TRƯỜNG (12-FACTOR APP)

Hệ thống sử dụng các profile cấu hình độc lập:
* **Môi trường phát triển:** Sử dụng file [.env.dev](file:///c:/Projects/ChickenFun/.env.dev) hoặc kích hoạt Profile `dev`.
* **Môi trường sản xuất:** Sao chép [.env.example](file:///c:/Projects/ChickenFun/.env.example) thành `.env.prod`, cập nhật mật khẩu mạnh và kích hoạt Profile `prod`.

---

### BƯỚC 3: KHỞI CHẠY BACKEND MICROSERVICES

Khởi động các dịch vụ theo thứ tự ưu tiên sau (trên IntelliJ IDEA hoặc terminal):

1. **Eureka Server:** Chạy class [EurekaServerApplication.java](file:///c:/Projects/ChickenFun/backend/eureka-server/src/main/java/com/chickenfun/eureka/EurekaServerApplication.java) (Port `8761`).
   * *Kiểm tra Dashboard Eureka tại:* `http://localhost:8761`
2. **API Gateway:** Chạy class [ApiGatewayApplication.java](file:///c:/Projects/ChickenFun/backend/api-gateway/src/main/java/com/chickenfun/gateway/ApiGatewayApplication.java) (Port `8080`).
3. **Product Service:** Chạy [ProductServiceApplication.java](file:///c:/Projects/ChickenFun/backend/product-service/src/main/java/com/chickenfun/product/ProductServiceApplication.java) (Port `8081`).
4. **Order Service:** Chạy [OrderServiceApplication.java](file:///c:/Projects/ChickenFun/backend/order-service/src/main/java/com/chickenfun/order/OrderServiceApplication.java) (Port `8082`).
5. **User Service:** Chạy [UserServiceApplication.java](file:///c:/Projects/ChickenFun/backend/user-service/src/main/java/com/chickenfun/user/UserServiceApplication.java) (Port `8083`).
6. **Voucher Service:** Chạy [VoucherServiceApplication.java](file:///c:/Projects/ChickenFun/backend/voucher-service/src/main/java/com/chickenfun/voucher/VoucherServiceApplication.java) (Port `8084`).

---

### BƯỚC 4: KHỞI CHẠY FRONTEND APPLICATION

```powershell
# Di chuyển vào thư mục frontend
cd frontend

# Cài đặt thư viện dependencies
npm install

# Khởi chạy máy chủ phát triển
npm run dev
```
* **Ứng dụng Web Khách hàng & Quầy POS:** `http://localhost:5173`

---

## 🧪 7. QUY TRÌNH KIỂM THỬ TỰ ĐỘNG (AUTOMATED TESTING)

Dự án được bao phủ bài bản từ tầng **Unit Test** đến tầng **E2E UI Test**:

### 1. Chạy Tự Động Toàn Bộ Unit Test (Mockito):
Dự án cung cấp script thực thi tự động [test-backend.ps1](file:///c:/Projects/ChickenFun/test-backend.ps1):
```powershell
# Chạy test toàn bộ 6 Microservices (100% Passed)
.\test-backend.ps1

# Hoặc kiểm tra riêng từng Service
.\test-backend.ps1 -Service user-service
.\test-backend.ps1 -Service voucher-service
.\test-backend.ps1 -Service order-service
```

### 2. Chạy Kiểm Thử Giao Diện Tự Động (Selenium WebDriver E2E):
Module Java [backend/e2e-test](file:///c:/Projects/ChickenFun/backend/e2e-test) tích hợp Selenium 4:
1. Đảm bảo frontend đang chạy ở `http://localhost:5173`.
2. Mở file [ChickenFunUiTest.java](file:///c:/Projects/ChickenFun/backend/e2e-test/src/test/java/com/chickenfun/e2e/ChickenFunUiTest.java) trong IntelliJ IDEA.
3. Bấm nút **▶ Run** cạnh tên class. Trình duyệt (Edge/Chrome) sẽ tự động mở lên, thực hiện kịch bản:
   * Kiểm tra giao diện thương hiệu & Hotline.
   * Điều hướng sang trang đăng ký / đăng nhập OTP.
   * Chuyển đổi ngôn ngữ đa quốc gia (VI/EN).
   * Tương tác mở giỏ hàng và kiểm tra hiển thị.

---

## 📦 8. TRIỂN KHAI VỚI DOCKER COMPOSE

Dự án có sẵn cấu hình đóng gói toàn bộ hệ thống bằng Docker container:
```powershell
# Khởi chạy toàn bộ hạ tầng (Databases, Microservices, Nginx Frontend)
docker compose up -d --build

# Kiểm tra trạng thái các dịch vụ đang chạy
docker compose ps
```

---

## 📜 9. BẢN QUYỀN & THÔNG TIN DỰ ÁN

* **Dự Án:** ChickenFun Restaurant Commercial Management Platform
* **Khách Hàng & Sở Hữu:** Bản quyền thương mại thuộc về đối tác doanh nghiệp.
* **Đội Ngũ Phát Triển:** Haruto1508 & Development Engineering Team.
* **Phiên Bản (Release):** v1.0.0 Enterprise Edition.
