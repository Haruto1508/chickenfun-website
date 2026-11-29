# HƯỚNG DẪN KIỂM THỬ HIỆU NĂNG HỆ THỐNG CHICKENFUN (PERFORMANCE TESTING GUIDE)

> **Tài liệu hướng dẫn thực hành kiểm thử hiệu năng cho hệ thống ChickenFun**  
> **Kiến trúc**: React 19 Frontend + Spring Boot 3 Microservices + PostgreSQL + Redis + API Gateway

---

## 1. TỔNG QUAN KIỂM THỬ HIỆU NĂNG LÀ GÌ?

Kiểm thử hiệu năng (**Performance Testing**) là quá trình đo lường tốc độ, độ ổn định, khả năng chịu tải và khả năng mở rộng của toàn bộ hệ thống dưới các mức độ truy cập khác nhau của người dùng.

Trong hệ thống ChickenFun, hiệu năng được kiểm thử ở cả 2 tầng:
1. **Tầng Backend & Microservices**: Khả năng xử lý của Spring Cloud API Gateway, các dịch vụ nghiệp vụ (Product, Order, Voucher, User) và cơ sở dữ liệu PostgreSQL.
2. **Tầng Frontend (Client-side)**: Tốc độ tải trang, kích thước gói mã nguồn (bundle size), các chỉ số Core Web Vitals (LCP, FID/INP, CLS).

---

## 2. CÁC LOẠI HÌNH KIỂM THỬ HIỆU NĂNG CHÍNH

| Loại hình kiểm thử | Mục đích | Kịch bản áp dụng tại ChickenFun |
| :--- | :--- | :--- |
| **1. Load Testing (Kiểm thử tải bình thường)** | Đánh giá hành vi của hệ thống ở mức tải người dùng dự kiến trong điều kiện bình thường. | Giả lập **50 - 100 người dùng đồng thời (VUs)** liên tục xem thực đơn, chọn voucher và đặt hàng. |
| **2. Stress Testing (Kiểm thử quá tải / Điểm gãy)** | Tìm ra giới hạn tối đa (**breakpoint**) mà hệ thống bắt đầu nghẽn, sinh lỗi hoặc sập (OOM, Connection Pool Timeout). | Tăng tải bậc thang từ **100 $\rightarrow$ 300 $\rightarrow$ 500 $\rightarrow$ 1.000 VUs** để tìm xem ở mức nào CPU/RAM đạt 100% hoặc response time vượt ngưỡng chấp nhận. |
| **3. Spike Testing (Kiểm thử đột biến tải)** | Đánh giá khả năng hồi phục của hệ thống khi lượng truy cập tăng vọt đột ngột trong thời gian rất ngắn. | Mô phỏng sự kiện **Flash Sale / Khuyến mãi 12h trưa**: từ 20 VUs nhảy vọt lên **500 VUs trong 10 giây**, sau đó hạ nhiệt. |
| **4. Soak / Endurance Testing (Kiểm thử độ bền)** | Chạy tải liên tục ở mức 60-70% công suất trong thời gian dài (vài giờ đến 24h). | Phát hiện hiện tượng rò rỉ bộ nhớ (**Memory Leak**), rò rỉ kết nối Database (**Connection Leak**), hoặc tràn ổ đĩa log. |

---

## 3. CÁC CHỈ SỐ ĐO LƯỜNG CỐT LÕI (KEY METRICS & SLAs)

Khi kiểm thử hiệu năng API Backend, các chỉ số sau quyết định đạt hay không đạt (Pass/Fail criteria):

- **Thông lượng (Throughput - RPS)**: Số lượng request hệ thống xử lý được trên 1 giây. Với ChickenFun mục tiêu:
  - API đọc (Menu, Voucher): **$\ge 200 - 500$ RPS**
  - API ghi (Tạo đơn hàng): **$\ge 50 - 100$ RPS**
- **Độ trễ phản hồi (Response Time / Latency)**:
  - **p50 (Median)**: Thời gian phản hồi của 50% người dùng (Mục tiêu: $< 50\text{ms}$).
  - **p95 (95th Percentile)**: Chuẩn SLA chính ngành Web, đảm bảo 95% yêu cầu được xử lý nhanh (Mục tiêu: $< 200\text{ms}$).
  - **p99 (99th Percentile)**: Đo lường trường hợp tải nặng nhất (Mục tiêu: $< 500\text{ms}$).
- **Tỷ lệ lỗi (Error Rate)**: Tỷ lệ request trả về mã lỗi HTTP 5xx hoặc Timeout (Tiêu chuẩn: **$< 1\%$**).
- **Tài nguyên phần cứng (Resource Utilization)**:
  - CPU usage: $< 75\%$
  - RAM Heap size: Không tăng liên tục theo đường dốc (phải thu hồi được sau Garbage Collection - GC).

---

## 4. HƯỚNG DẪN THỰC HÀNH TEST HIỆU NĂNG BACKEND

### Cách 1: Sử dụng Script Node.js tích hợp sẵn (`perf-runner.mjs`)
Dự án đã tích hợp sẵn script chạy kiểm thử tải tức thì mà **không cần cài thêm bất kỳ phần mềm nào**:

```bash
# Chạy với cấu hình mặc định (20 người dùng ảo đồng thời trong 10 giây)
node test-plan/performance/perf-runner.mjs

# Hoặc tùy biến số lượng người dùng ảo và thời gian:
# (Ví dụ: 50 người dùng ảo trong 30 giây)
$env:CONCURRENCY="50"; $env:DURATION="30"; node test-plan/performance/perf-runner.mjs
```

**Báo cáo mẫu xuất ra terminal:**
```
📊 KẾT QUẢ HIỆU NĂNG:
  • Tổng số requests:    3250
  • Requests thành công: 3250 ✅
  • Requests thất bại:   0
  • Tỷ lệ lỗi:           0.00%
  • Thông lượng (RPS):   325.00 req/sec

⏱️ THỐNG KÊ ĐỘ TRỄ (LATENCY):
  • Nhanh nhất (Min):    8.42 ms
  • Trung bình (Avg):    28.15 ms
  • 50% người dùng (p50): 24.30 ms
  • 95% người dùng (p95): 52.80 ms (Chỉ số SLA chính)
  • 99% người dùng (p99): 89.10 ms
```

---

### Cách 2: Sử dụng Grafana k6 (Chuẩn công nghiệp hiện đại)
k6 là công cụ kiểm thử tải bằng code JavaScript phổ biến nhất hiện nay, rất nhẹ và chính xác.

1. **Cài đặt k6** (trên Windows qua `winget` hoặc `choco`):
   ```powershell
   winget install k6 --source winget
   # hoặc: choco install k6
   ```

2. **Chạy k6 với kịch bản có sẵn**:
   ```powershell
   k6 run test-plan/performance/k6-load-test.js
   ```

3. **Kịch bản đã cấu hình trong file**:
   - `00:00 - 00:30`: Tăng từ 0 lên 50 users (Ramp-up).
   - `00:30 - 01:30`: Giữ đều 100 users liên tục đặt hàng và xem menu.
   - `01:30 - 01:50`: Đẩy tải đỉnh lên 250 users (Spike flash sale).
   - `01:50 - 02:10`: Giảm tải về 0 (Ramp-down).

---

### Cách 3: Sử dụng Apidog hoặc Postman Collection Runner
Nếu bạn thích giao diện đồ họa (GUI):
1. Mở **Apidog** (hoặc click vào shortcut `test-plan/Apidog.lnk` trong dự án).
2. Import OpenAPI/Swagger hoặc chọn collection các API của ChickenFun (`/api/v1/products`, `/api/v1/orders`).
3. Vào tab **Automated Testing** $\rightarrow$ chọn **Performance / Load Test**.
4. Cài đặt số lượng **Virtual Users (VUs)** và số vòng lặp (Iterations) $\rightarrow$ Bấm **Run**.
5. Xem biểu đồ trực quan về TPS (Transactions per second) và đường cong Response Time.

---

### Cách 4: Sử dụng Apache JMeter
1. Tải [Apache JMeter](https://jmeter.apache.org/download_jmeter.cgi).
2. Tạo **Thread Group**:
   - Number of Threads (Users): `100`
   - Ramp-up period (seconds): `30`
   - Loop Count: `Forever` hoặc `10`
3. Thêm **HTTP Request Sampler**:
   - Server Name: `localhost`, Port: `8080`, Path: `/api/v1/products/paged`
4. Thêm các Listeners:
   - **Summary Report**: Xem tổng số mẫu, Average, Min, Max, Error %.
   - **View Results in Table**: Theo dõi từng request.
   - **Graph Results**: Biểu đồ độ trễ theo thời gian.

---

## 5. HƯỚNG DẪN KIỂM THỬ HIỆU NĂNG FRONTEND (CLIENT-SIDE)

Bên cạnh Backend, hiệu năng trải nghiệm người dùng phía trình duyệt (Client-side) cũng cực kỳ quan trọng:

### 1. Phân tích gói Bundle sau khi Build (Vite Bundle Analyzer)
Khi chạy lệnh build Frontend:
```powershell
cd frontend
npm run build
```
Vite và esbuild sẽ thông báo dung lượng các chunks:
- File CSS: ~99.5 kB (Gzip ~15.6 kB) - *Rất nhẹ*
- File JS chính: ~718 kB (Gzip ~186 kB)
- Thời gian build: ~800ms

> **Mẹo tối ưu**: Có thể áp dụng Dynamic Import (`React.lazy()` / code-splitting) cho các màn hình ít dùng như Admin Dashboard (`/admin`) hoặc POS (`/pos`) để giảm dung lượng file JS tải lần đầu của khách hàng xuống dưới 300 kB.

### 2. Đo lường chỉ số Core Web Vitals với Google Lighthouse
1. Mở trang chủ ChickenFun trên Chrome (`http://localhost:5173`).
2. Nhấn `F12` $\rightarrow$ Mở tab **Lighthouse**.
3. Chọn danh mục **Performance**, thiết bị **Mobile** hoặc **Desktop**.
4. Bấm **Analyze page load**.
5. Các chỉ số cần đạt chuẩn xanh:
   - **LCP (Largest Contentful Paint)**: $< 2.5\text{s}$ (Thời gian phần tử nội dung lớn nhất xuất hiện).
   - **FID / INP (Interaction to Next Paint)**: $< 200\text{ms}$ (Độ trễ khi người dùng tương tác, ví dụ bấm nút giỏ hàng).
   - **CLS (Cumulative Layout Shift)**: $< 0.1$ (Mức độ giật/nhảy layout khi tải ảnh).

---

## 6. QUY TRÌNH THỰC HIỆN TỔNG THỂ (TEST PROCESS)

```mermaid
flowchart TD
    A["1. Xác định mục tiêu & SLA (Ví dụ: 100 VUs, p95 < 200ms)"] --> B["2. Chuẩn bị môi trường (Chạy Backend Gateway :8080 & Postgres)"]
    B --> C["3. Thiết lập dữ liệu mẫu (Sản phẩm, Voucher)"]
    C --> D["4. Thực thi kịch bản (k6 / perf-runner.mjs / JMeter)"]
    D --> E{"5. Kiểm tra kết quả có đạt SLA không?"}
    E -- "Đạt SLA" --> F["Hoàn tất & Lưu báo cáo Baseline"]
    E -- "Chưa đạt SLA" --> G["Phân tích Bottleneck: Caching, Index DB, Connection Pool, N+1 Query"]
    G --> H["Tối ưu hóa mã nguồn / Cấu hình"]
    H --> D
```
