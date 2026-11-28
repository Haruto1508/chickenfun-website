# 🍗 ChickenFun - Hệ Thống Đặt Đồ Ăn & Bán Hàng Gà Rán (Phong Cách Jollibee)

Hệ thống website đặt món nhà hàng gà rán với giao diện chuẩn nhận diện **Đỏ (#D62300), Trắng (#FFFFFF), Vàng (#FFC72C)** lấy cảm hứng từ thương hiệu **Jollibee**.

Hệ thống đã tích hợp đầy đủ:
- 🔑 **Đăng nhập Google** (Google Sign-In) & Quản lý thông tin cá nhân.
- 🛡️ **Kiến trúc Public ID vs Internal ID**: Mã công khai bên ngoài (`usr_...`, `ord_...`, `prd_...`, `vch_...`) và ID bảo mật bên trong CSDL.
- 🎟️ **Chương trình Voucher Khuyến Mãi**: Giảm theo % hoặc số tiền cố định, điều kiện đơn tối thiểu và trần giảm giá.
- ⭐ **Tích Điểm Thưởng (Loyalty Points)**: Tặng 5% giá trị đơn hàng sau mỗi lần mua; tỷ lệ quy đổi **100 point = 100 đ, 1.000 point = 1.000 đ** dùng để **trừ trực tiếp vào hóa đơn** hoặc **đổi lấy Voucher**.
- 🌐 **Đa ngôn ngữ toàn diện**: 🇻🇳 Tiếng Việt (chính), 🇬🇧 Tiếng Anh (phụ), 🇰🇷 Tiếng Hàn (sẵn sàng tương lai).

---

## 🌟 Tính Năng Chi Tiết

### 1. Đăng Nhập Google & Hồ Sơ Thành Viên (Google Auth)
* Hỗ trợ nút đăng nhập Google chuẩn thương hiệu.
* Cho phép chọn nhanh các tài khoản Google mẫu (`nguyen.van.an@gmail.com`, `jollibee.fan@gmail.com`) hoặc nhập Google Email tùy ý.
* Modal hiển thị hồ sơ cá nhân:
  * **Public ID (Mã định danh công khai)**: Ví dụ `usr_an_nguyen_98` dùng an toàn cho hiển thị, tích điểm tại quầy và in trên hóa đơn.
  * **Internal ID (Mã nội bộ)**: `id: #1` lưu trữ bảo mật trong PostgreSQL.
  * **Ví Điểm Thưởng Jollifan**: Xem số dư điểm khả dụng và lịch sử.

---

### 2. Tích Điểm Thưởng & Trừ Tiền Đơn Hàng (Loyalty Points)
* **Tỷ lệ quy đổi chuẩn**:
  * **100 point = 100 VND**
  * **1.000 point = 1.000 VND** (1:1 point/VND)
* **Tặng điểm khi mua hàng**: Mỗi đơn hàng giao tận nơi hoặc tại quầy POS đều tự động hoàn trả **5% giá trị tiền món** thành điểm thưởng vào tài khoản khách hàng.
* **Sử dụng điểm**:
  * Tại giỏ hàng khách hoặc màn hình thu ngân POS, có thể tích chọn *"Sử dụng điểm thưởng để giảm giá"*.
  * Hỗ trợ các nút chọn nhanh: `5.000 pts` (giảm 5.000đ), `10.000 pts` (giảm 10.000đ) hoặc `Dùng tối đa`.
  * Trừ trực tiếp vào tổng tiền thanh toán của đơn hàng.

---

### 3. Chương Trình Mã Giảm Giá Voucher & Đổi Điểm (Rewards Shop)
* Các mã Voucher khởi tạo sẵn trong hệ thống:
  * `WELCOME20`: Giảm 20% tối đa 40.000đ cho đơn từ 120.000đ (Miễn phí 0 điểm).
  * `CHICKEN50K`: Giảm 50.000đ cho đơn từ 180.000đ (Đổi bằng 5.000 điểm).
  * `FREESHIP`: Miễn phí giao hàng 15.000đ cho đơn từ 80.000đ (Đổi bằng 1.500 điểm).
  * `FAMILYJOY`: Giảm 15% tối đa 60.000đ cho combo gia đình từ 250.000đ (Đổi bằng 6.000 điểm).
* **Đổi Điểm Lấy Voucher**: Khách hàng có thể dùng điểm tích lũy để đổi các Voucher giá trị cao trong **Voucher Shop Modal**.
* Áp dụng Voucher dễ dàng tại Giỏ hàng hoặc màn hình POS của thu ngân.

---

### 4. Phân Hệ 3 Vai Trò
* 👨‍👩‍👧‍👦 **Khách hàng (Customer View)**:
  * Xem thực đơn gà rán, mì Ý, combo, burger.
  * Tùy biến cay, nước uống, món kèm, ghi chú bếp.
  * Áp dụng Voucher + Điểm thưởng cùng lúc.
  * Nhập địa chỉ giao hàng và theo dõi đơn hàng với tiến trình thời gian thực.
* 🏪 **Người bán / Thu ngân tại quầy (Seller POS Terminal)**:
  * Tra cứu khách hàng thành viên bằng **Số điện thoại** hoặc **Public ID** (`usr_...`).
  * Khi gắn thành viên: Hiển thị ngay số dư điểm của khách, hỗ trợ thu ngân trừ điểm hoặc nhập Voucher cho khách.
  * Thanh toán Tiền mặt (tính tiền thừa), Chuyển khoản VietQR, Thẻ ngân hàng.
  * **In hóa đơn nhiệt** chuẩn fast food (hiển thị Public ID, chi tiết món, giảm giá Voucher, trừ điểm và điểm thưởng được tặng thêm).
* ⚙️ **Quản trị viên (Admin Dashboard)**:
  * KPI: Doanh thu, số đơn hàng, giá trị đơn TB, tổng điểm thưởng đã tặng.
  * Quản lý đơn hàng (chuyển trạng thái `PENDING` -> `PREPARING` -> `READY` -> `DELIVERING` -> `COMPLETED`).
  * Quản lý thực đơn (bật/tắt Còn hàng/Hết hàng, sửa giá, tên đa ngôn ngữ).
  * Quản lý danh mục & Quản lý chương trình Voucher / Điểm.
  * Cài đặt Mock Data & kiểm tra kết nối API Gateway / PostgreSQL.

---

## 🏗️ Kiến Trúc Public ID vs Internal ID

| Đối tượng | Internal ID (DB Backend) | Public ID (Hiển thị ra ngoài / Frontend / API) |
| :--- | :--- | :--- |
| **User (Người dùng)** | `id BIGSERIAL` | `public_id` (VD: `usr_an_nguyen_98`) |
| **Order (Đơn hàng)** | `id VARCHAR` / `BIGINT` | `public_id` (VD: `ord_pub_20261121_001`) |
| **Product (Món ăn)** | `id VARCHAR` / `BIGINT` | `public_id` (VD: `prd_chk_1pc_pub`) |
| **Category (Danh mục)** | `id VARCHAR` / `BIGINT` | `public_id` (VD: `cat_chicken_pub`) |
| **Voucher (Mã giảm giá)** | `id BIGSERIAL` | `public_id` (VD: `vch_chicken_50k`) |

---

## 🚀 Hướng Dẫn Chạy Thử Ứng Dụng

### Cách 1: Chạy Frontend Ngay Lập Tức (Chế độ Mock Data)
Frontend đã được biên dịch thành công 100%. Bạn có thể chạy ngay lệnh sau để trải nghiệm toàn bộ tính năng:

```powershell
cd c:\Projects\ChickenFun\frontend
npm run dev
```
Truy cập trình duyệt tại: **`http://localhost:3000`**.

Bạn có thể:
1. Nhấn nút **Đăng nhập Google** ở góc phải để đăng nhập tài khoản mẫu (đã có sẵn điểm thưởng).
2. Nhấn nút **Voucher** để mở kho voucher hoặc dùng điểm đổi voucher mới.
3. Đặt hàng và thử tick chọn **"Sử dụng điểm thưởng"** để xem tiền được trừ trực tiếp (100 pt = 100đ).
4. Chuyển sang vai trò **Thu ngân (POS)**, nhập SĐT `0912 345 678` hoặc Public ID `usr_an_nguyen_98` để liên kết thành viên và trừ điểm tại quầy.
5. In hóa đơn bán hàng để xem Public ID và điểm tích lũy được in trên phiếu.

---

### Cách 2: Khởi Chạy Toàn Bộ Hệ Thống Với Docker Compose
```powershell
cd c:\Projects\ChickenFun
docker compose up --build
```
* **Frontend Web & POS**: `http://localhost:3000`
* **API Gateway**: `http://localhost:8080`
* **PostgreSQL Database**: `localhost:5432` (User: `postgres`, Pass: `postgres_password`, DB: `chickenfun`)
