-- ==============================================================================
-- CHICKENFUN - ORDER SERVICE DATABASE SCHEMA & SAMPLE DATA
-- Service: order-service (Port: 8082)
-- Target Database: chickenfun_order (hoặc chickenfun nếu dùng chung 1 DB)
-- ==============================================================================

-- 1. TẠO DATABASE (Bỏ comment dòng dưới nếu bạn muốn tạo Database riêng bằng psql/admin)
-- CREATE DATABASE chickenfun_order;
-- \c chickenfun_order;

-- 2. TẠO BẢNG ORDERS (Đơn hàng giao tận nơi, ăn tại quán, mang về, đối soát thanh toán)
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(50) PRIMARY KEY,                    -- Internal ID: e.g. ord_1001
    public_id VARCHAR(50) UNIQUE NOT NULL,         -- External Public ID: e.g. ord_pub_20261121_001
    order_number VARCHAR(30) UNIQUE NOT NULL,      -- Mã hiển thị cho khách: e.g. JB-20261121-001
    order_type VARCHAR(20) NOT NULL DEFAULT 'DELIVERY', -- 'DELIVERY', 'DINE_IN', 'TAKEAWAY'
    user_id BIGINT,                                -- User ID (Lưu ý: Không dùng FK sang DB users để đảm bảo độc lập Microservice)
    user_public_id VARCHAR(50),
    customer_name VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(20),
    delivery_address TEXT,
    customer_note TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'PREPARING', 'READY', 'DELIVERING', 'COMPLETED', 'CANCELLED'
    payment_method VARCHAR(30) NOT NULL DEFAULT 'CASH', -- 'CASH', 'QR_TRANSFER', 'CARD'
    payment_status VARCHAR(30) NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'PAID', 'FAILED'
    subtotal NUMERIC(12, 2) NOT NULL,
    tax NUMERIC(12, 2) DEFAULT 0,
    delivery_fee NUMERIC(12, 2) DEFAULT 0,
    discount NUMERIC(12, 2) DEFAULT 0,
    voucher_code VARCHAR(50),
    voucher_discount NUMERIC(12, 2) DEFAULT 0,
    points_used INT DEFAULT 0,
    points_discount NUMERIC(12, 2) DEFAULT 0,
    points_earned INT DEFAULT 0,
    total_amount NUMERIC(12, 2) NOT NULL,
    cashier_name VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_orders_public_id ON orders(public_id);
CREATE INDEX IF NOT EXISTS idx_orders_order_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_orders_user_public_id ON orders(user_public_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

-- 3. TẠO BẢNG ORDER_ITEMS (Chi tiết từng món trong đơn, đa ngôn ngữ, ghi chú topping)
CREATE TABLE IF NOT EXISTS order_items (
    id VARCHAR(50) PRIMARY KEY,                    -- Internal ID: e.g. item_1
    order_id VARCHAR(50) REFERENCES orders(id) ON DELETE CASCADE,
    product_id VARCHAR(50),
    product_public_id VARCHAR(50),
    product_name_vi VARCHAR(200) NOT NULL,
    product_name_en VARCHAR(200),
    product_name_ko VARCHAR(200),
    unit_price NUMERIC(12, 2) NOT NULL,
    quantity INT NOT NULL,
    customization_notes TEXT,
    total_price NUMERIC(12, 2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

-- 4. TẠO BẢNG DELIVERY_ADDRESSES (Sổ địa chỉ đã lưu của khách hàng)
CREATE TABLE IF NOT EXISTS delivery_addresses (
    id BIGSERIAL PRIMARY KEY,
    public_id VARCHAR(50) UNIQUE NOT NULL,         -- e.g. addr_an_home_01
    user_id BIGINT,                                -- User ID (Độc lập microservice)
    user_public_id VARCHAR(50),
    recipient_name VARCHAR(150) NOT NULL,
    phone_number VARCHAR(30) NOT NULL,
    address_line TEXT NOT NULL,                    -- Số nhà, tên đường
    ward VARCHAR(100),                             -- Phường / Xã
    district VARCHAR(100),                         -- Quận / Huyện
    city VARCHAR(100) DEFAULT 'TP. Hồ Chí Minh',
    label VARCHAR(50) DEFAULT 'HOME',              -- 'HOME', 'OFFICE', 'OTHER'
    is_default BOOLEAN DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_delivery_addresses_public_id ON delivery_addresses(public_id);
CREATE INDEX IF NOT EXISTS idx_delivery_addresses_user_public_id ON delivery_addresses(user_public_id);

-- ==============================================================================
-- 5. DỮ LIỆU MẪU DELIVERY_ADDRESSES (SAMPLE SEED DATA)
-- ==============================================================================
INSERT INTO delivery_addresses (public_id, user_id, user_public_id, recipient_name, phone_number, address_line, ward, district, city, label, is_default, notes)
VALUES
('addr_an_home_01', 1, 'usr_an_nguyen_98', 'Nguyễn Văn An', '0912345678', 'Tòa nhà Landmark 81, 720A Điện Biên Phủ', 'Phường 22', 'Quận Bình Thạnh', 'TP. Hồ Chí Minh', 'HOME', true, 'Giao lên sảnh lễ tân tầng 1, gọi trước khi đến 5 phút'),
('addr_an_office_02', 1, 'usr_an_nguyen_98', 'Nguyễn Văn An (Công ty)', '0912345678', 'Tầng 12, Bitexco Financial Tower, 2 Hải Triều', 'Phường Bến Nghé', 'Quận 1', 'TP. Hồ Chí Minh', 'OFFICE', false, 'Giao giờ hành chính, để ở bàn bảo vệ sảnh B'),
('addr_lan_home_01', 2, 'usr_lan_tran_45', 'Trần Hoàng Lan', '0903999888', 'Chung cư Vinhomes Central Park, Block Landmark 4', 'Phường 22', 'Quận Bình Thạnh', 'TP. Hồ Chí Minh', 'HOME', true, 'Gọi số điện thoại phụ nếu không bắt máy')
ON CONFLICT (public_id) DO UPDATE
SET address_line = EXCLUDED.address_line,
    phone_number = EXCLUDED.phone_number,
    is_default = EXCLUDED.is_default;

-- ==============================================================================
-- 6. DỮ LIỆU MẪU ORDERS & ORDER_ITEMS (SAMPLE SEED DATA)
-- ==============================================================================
-- Đơn hàng 1: Giao tận nơi đang trên đường giao (DELIVERING, QR_TRANSFER đã thanh toán)
INSERT INTO orders (
    id, public_id, order_number, order_type, user_id, user_public_id,
    customer_name, customer_phone, delivery_address, customer_note,
    status, payment_method, payment_status,
    subtotal, tax, delivery_fee, discount, voucher_code, voucher_discount,
    points_used, points_discount, points_earned, total_amount, cashier_name,
    created_at, updated_at
) VALUES (
    'ord_1001', 'ord_pub_20261121_001', 'JB-20261121-001', 'DELIVERY', 1, 'usr_an_nguyen_98',
    'Nguyễn Văn An', '0912345678', 'Tòa nhà Landmark 81, 720A Điện Biên Phủ, P.22, Bình Thạnh, TP.HCM',
    'Giao lên sảnh lễ tân tầng 1 giúp mình nhé, lấy nhiều tương ớt',
    'DELIVERING', 'QR_TRANSFER', 'PAID',
    339000, 27120, 15000, 40000, 'WELCOME20', 40000,
    0, 0, 16950, 341120, 'Hệ thống Online',
    CURRENT_TIMESTAMP - INTERVAL '40 minute', CURRENT_TIMESTAMP - INTERVAL '10 minute'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO order_items (id, order_id, product_id, product_public_id, product_name_vi, product_name_en, product_name_ko, unit_price, quantity, customization_notes, total_price)
VALUES
('item_1', 'ord_1001', 'prod_combo_family', 'prd_combo_family_pub', 'Combo Gia Đình Vui Vẻ (4-5 người)', 'Family Joy Bucket Combo', '패밀리 조이 버킷 콤보', 289000, 1, 'Gà cay 3 miếng + 3 miếng không cay', 289000),
('item_2', 'ord_1001', 'prod_pie_peach', 'prd_pie_peach_pub', 'Bánh Pie Đào & Xoài Nóng Giòn', 'Peach Mango Pie', '피치 망고 파이', 25000, 2, 'Bánh nóng hổi', 50000)
ON CONFLICT (id) DO NOTHING;

-- Đơn hàng 2: Ăn tại quán tại quầy POS đã hoàn tất (DINE_IN, COMPLETED, CASH)
INSERT INTO orders (
    id, public_id, order_number, order_type, user_id, user_public_id,
    customer_name, customer_phone, delivery_address, customer_note,
    status, payment_method, payment_status,
    subtotal, tax, delivery_fee, discount, voucher_code, voucher_discount,
    points_used, points_discount, points_earned, total_amount, cashier_name,
    created_at, updated_at
) VALUES (
    'ord_1002', 'ord_pub_20261121_002', 'POS-20261121-002', 'DINE_IN', NULL, NULL,
    'Bàn số 04 (Khách lẻ)', '0900000000', 'Tại cửa hàng',
    'Ăn tại bàn số 4',
    'COMPLETED', 'CASH', 'PAID',
    178000, 14240, 0, 0, NULL, 0,
    0, 0, 8900, 192240, 'Nguyễn Mai Linh (Quầy 01)',
    CURRENT_TIMESTAMP - INTERVAL '2 hour', CURRENT_TIMESTAMP - INTERVAL '1 hour 45 minute'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO order_items (id, order_id, product_id, product_public_id, product_name_vi, product_name_en, product_name_ko, unit_price, quantity, customization_notes, total_price)
VALUES
('item_3', 'ord_1002', 'prod_combo_2', 'prd_combo_2_pub', 'Combo Gà Rán & Mì Ý Sốt Bò Bằm', 'Chickenjoy & Jolly Spaghetti Combo', '치킨 & 스파게티 콤보', 89000, 2, '1 Gà cay, 1 Gà không cay, Coke ít đá', 178000)
ON CONFLICT (id) DO NOTHING;

-- Đơn hàng 3: Mang về đang chuẩn bị (TAKEAWAY, PREPARING, CASH, Phí ship = 0)
INSERT INTO orders (
    id, public_id, order_number, order_type, user_id, user_public_id,
    customer_name, customer_phone, delivery_address, customer_note,
    status, payment_method, payment_status,
    subtotal, tax, delivery_fee, discount, voucher_code, voucher_discount,
    points_used, points_discount, points_earned, total_amount, cashier_name,
    created_at, updated_at
) VALUES (
    'ord_1003', 'ord_pub_20261126_003', 'ORD-20261126-003', 'TAKEAWAY', 2, 'usr_lan_tran_45',
    'Trần Hoàng Lan', '0903999888', 'Khách tự đến nhận tại chi nhánh Landmark 81',
    'Đóng gói hộp giấy mang đi, thêm 2 tương cà',
    'PREPARING', 'CASH', 'PENDING',
    217000, 0, 0, 0, NULL, 0,
    0, 0, 10850, 217000, 'Hệ thống Online',
    CURRENT_TIMESTAMP - INTERVAL '15 minute', CURRENT_TIMESTAMP - INTERVAL '10 minute'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO order_items (id, order_id, product_id, product_public_id, product_name_vi, product_name_en, product_name_ko, unit_price, quantity, customization_notes, total_price)
VALUES
('item_4', 'ord_1003', 'prod_chk_bucket', 'prd_chk_bucket_pub', 'Xô Gà 6 Miếng Giòn Tan Hoan Ca', '6 Pcs Chickenjoy Bucket', '치킨 6조각 버킷', 199000, 1, 'Gà giòn cay', 199000),
('item_5', 'ord_1003', 'prod_drink_coke', 'prd_drink_coke_pub', 'Coca-Cola Mát Lạnh Sảng Khoái', 'Coca-Cola Zero / Regular (Glass)', '시원한 코카콜라', 18000, 1, 'Không đá', 18000)
ON CONFLICT (id) DO NOTHING;

-- Đơn hàng 4: Đơn mới chờ xác nhận (DELIVERY, PENDING, Tiêu 10.000 điểm)
INSERT INTO orders (
    id, public_id, order_number, order_type, user_id, user_public_id,
    customer_name, customer_phone, delivery_address, customer_note,
    status, payment_method, payment_status,
    subtotal, tax, delivery_fee, discount, voucher_code, voucher_discount,
    points_used, points_discount, points_earned, total_amount, cashier_name,
    created_at, updated_at
) VALUES (
    'ord_1004', 'ord_pub_20261126_004', 'ORD-20261126-004', 'DELIVERY', 1, 'usr_an_nguyen_98',
    'Nguyễn Văn An', '0912345678', 'Tòa nhà Landmark 81, 720A Điện Biên Phủ, P.22, Bình Thạnh, TP.HCM',
    'Giao nhanh trước 12h trưa',
    'PENDING', 'CASH', 'PENDING',
    70000, 0, 15000, 10000, NULL, 0,
    10000, 10000, 3500, 75000, 'Hệ thống Online',
    CURRENT_TIMESTAMP - INTERVAL '5 minute', CURRENT_TIMESTAMP - INTERVAL '5 minute'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO order_items (id, order_id, product_id, product_public_id, product_name_vi, product_name_en, product_name_ko, unit_price, quantity, customization_notes, total_price)
VALUES
('item_6', 'ord_1004', 'prod_rice_chk', 'prd_rice_chk_pub', 'Cơm Gà Rán Giòn & Sốt Gravy Đậm Đà', 'Crispy Chicken Rice Bowl with Gravy', '크리스피 치킨 덮밥 & 그레이비', 45000, 1, 'Thêm sốt gravy', 45000),
('item_7', 'ord_1004', 'prod_pie_peach', 'prd_pie_peach_pub', 'Bánh Pie Đào & Xoài Nóng Giòn', 'Peach Mango Pie', '피치 망고 파이', 25000, 1, 'Nóng', 25000)
ON CONFLICT (id) DO NOTHING;
