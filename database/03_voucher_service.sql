-- ==============================================================================
-- CHICKENFUN - VOUCHER & PROMOTION SERVICE DATABASE SCHEMA & SAMPLE DATA
-- Service: voucher-service (Port: 8084)
-- Target Database: chickenfun_voucher (hoặc chickenfun nếu dùng chung 1 DB)
-- ==============================================================================

-- 1. TẠO DATABASE (Bỏ comment dòng dưới nếu bạn muốn tạo Database riêng bằng psql/admin)
-- CREATE DATABASE chickenfun_voucher;
-- \c chickenfun_voucher;

-- 2. TẠO BẢNG VOUCHERS (Chương trình khuyến mãi, giảm giá %, số tiền cố định, đổi bằng điểm)
CREATE TABLE IF NOT EXISTS vouchers (
    id BIGSERIAL PRIMARY KEY,
    public_id VARCHAR(50) UNIQUE NOT NULL, -- e.g. vch_welcome_20
    code VARCHAR(50) UNIQUE NOT NULL,      -- e.g. WELCOME20
    title_vi VARCHAR(200) NOT NULL,
    title_en VARCHAR(200) NOT NULL,
    title_ko VARCHAR(200) NOT NULL,
    description_vi TEXT,
    description_en TEXT,
    description_ko TEXT,
    discount_type VARCHAR(20) NOT NULL,    -- 'PERCENT', 'FIXED'
    discount_value NUMERIC(10, 2) NOT NULL,
    min_order_amount NUMERIC(12, 2) DEFAULT 0,
    max_discount NUMERIC(12, 2),
    points_cost INT DEFAULT 0,             -- Số điểm tích lũy cần để đổi voucher (0 = miễn phí)
    is_active BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_vouchers_public_id ON vouchers(public_id);
CREATE INDEX IF NOT EXISTS idx_vouchers_code ON vouchers(code);
CREATE INDEX IF NOT EXISTS idx_vouchers_is_active ON vouchers(is_active);

-- ==============================================================================
-- 3. DỮ LIỆU MẪU VOUCHERS (SAMPLE SEED DATA)
-- ==============================================================================
INSERT INTO vouchers (public_id, code, title_vi, title_en, title_ko, description_vi, description_en, description_ko, discount_type, discount_value, min_order_amount, max_discount, points_cost, is_active, expires_at)
VALUES
-- Voucher chào mừng khách hàng mới (Miễn phí 0 điểm)
('vch_welcome_20', 'WELCOME20', 
 'Giảm 20% Cho Khách Hàng Mới', '20% Off For New Customers', '신규 고객 20% 할인', 
 'Giảm 20% tối đa 40.000đ cho đơn từ 120.000đ (Tặng 0 điểm)', 
 '20% off up to 40,000 VND for orders >= 120,000 VND', 
 '120,000 VND 이상 주문 시 최대 40,000 VND 20% 할인', 
 'PERCENT', 20, 120000, 40000, 0, true, CURRENT_TIMESTAMP + INTERVAL '1 year'),

-- Voucher giảm 50K (Đổi bằng 5.000 điểm)
('vch_chicken_50k', 'CHICKEN50K', 
 'Giảm Trực Tiếp 50.000đ Đơn Gà', '50,000 VND Off Chicken Order', '치킨 주문 50,000 VND 즉시 할인', 
 'Giảm ngay 50.000đ cho đơn từ 180.000đ (Đổi bằng 5.000 điểm)', 
 'Flat 50,000 VND discount for orders >= 180,000 VND (Cost: 5,000 pts)', 
 '180,000 VND 이상 주문 시 50,000 VND 즉시 할인 (5,000 포인트로 교환)', 
 'FIXED', 50000, 180000, NULL, 5000, true, CURRENT_TIMESTAMP + INTERVAL '1 year'),

-- Voucher miễn phí giao hàng 15K (Đổi bằng 1.500 điểm)
('vch_freeship_15k', 'FREESHIP', 
 'Miễn Phí Giao Hàng Siêu Tốc', 'Free Express Delivery Fee', '무료 특급 배달', 
 'Giảm 15.000đ phí giao hàng cho đơn từ 80.000đ (Đổi bằng 1.500 điểm)', 
 '15,000 VND delivery fee voucher for orders >= 80,000 VND (Cost: 1,500 pts)', 
 '80,000 VND 이상 주문 시 배달비 15,000 VND 할인 (1,500 포인트로 교환)', 
 'FIXED', 15000, 80000, NULL, 1500, true, CURRENT_TIMESTAMP + INTERVAL '1 year'),

-- Voucher combo gia đình (Đổi bằng 6.000 điểm)
('vch_family_joy', 'FAMILYJOY', 
 'Giảm 15% Tiệc Combo Gia Đình', '15% Off Family Bucket Feast', '패밀리 버킷 파티 15% 할인', 
 'Giảm 15% tối đa 60.000đ cho đơn từ 250.000đ (Đổi bằng 6.000 điểm)', 
 '15% off up to 60,000 VND for orders >= 250,000 VND (Cost: 6,000 pts)', 
 '250,000 VND 이상 주문 시 최대 60,000 VND 15% 할인 (6,000 포인트로 교환)', 
 'PERCENT', 15, 250000, 60000, 6000, true, CURRENT_TIMESTAMP + INTERVAL '1 year'),

-- Voucher giảm 30K ngày hội gà rán (Đổi bằng 3.000 điểm)
('vch_megagasot_30k', 'MEGAGASOT', 
 'Giảm 30.000đ Ngày Hội Gà Sốt', '30,000 VND Off Mega Glazed Chicken Day', '양념 치킨 데이 30,000 VND 할인', 
 'Giảm ngay 30.000đ cho đơn hàng có gà sốt từ 150.000đ (Đổi bằng 3.000 điểm)', 
 '30,000 VND discount for orders >= 150,000 VND (Cost: 3,000 pts)', 
 '150,000 VND 이상 주문 시 30,000 VND 할인 (3,000 포인트로 교환)', 
 'FIXED', 30000, 150000, NULL, 3000, true, CURRENT_TIMESTAMP + INTERVAL '1 year'),

-- Voucher giảm 30% giờ vàng ăn trưa (Đổi bằng 4.500 điểm)
('vch_combo_30', 'COMBO30', 
 'Giảm 30% Giờ Vàng Ăn Trưa', '30% Off Golden Lunch Hour', '점심 골든 타임 30% 할인', 
 'Giảm 30% tối đa 50.000đ cho hóa đơn từ 160.000đ (Đổi bằng 4.500 điểm)', 
 '30% off up to 50,000 VND for orders >= 160,000 VND (Cost: 4,500 pts)', 
 '160,000 VND 이상 주문 시 최대 50,000 VND 30% 할인 (4,500 포인트로 교환)', 
 'PERCENT', 30, 160000, 50000, 4500, true, CURRENT_TIMESTAMP + INTERVAL '1 year')
ON CONFLICT (code) DO UPDATE
SET title_vi = EXCLUDED.title_vi,
    discount_value = EXCLUDED.discount_value,
    min_order_amount = EXCLUDED.min_order_amount,
    max_discount = EXCLUDED.max_discount,
    points_cost = EXCLUDED.points_cost;
