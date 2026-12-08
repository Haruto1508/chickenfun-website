-- =============================================================
-- ChickenFun (Jollibee-inspired Fried Chicken) Master Database Schema
-- Multi-language supported: VI (Vietnamese), EN (English), KO (Korean)
-- Internal ID vs Public ID, Google Auth, SĐT OTP, Loyalty Points, Vouchers
-- Dành cho chế độ Single-Database (Docker Compose hoặc Local All-in-One)
-- =============================================================

-- 1. USERS TABLE (Google Sign-In, Phone OTP & Loyalty Points Wallet)
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    public_id VARCHAR(50) UNIQUE NOT NULL,
    google_id VARCHAR(100) UNIQUE,
    email VARCHAR(150) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    avatar_url TEXT,
    points INT DEFAULT 0,
    phone VARCHAR(20),
    address TEXT,
    role VARCHAR(20) DEFAULT 'CUSTOMER',
    password_hash VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_public_id ON users(public_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);

-- 2. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(50) PRIMARY KEY,
    public_id VARCHAR(50) UNIQUE NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    name_vi VARCHAR(100) NOT NULL,
    name_en VARCHAR(100) NOT NULL,
    name_ko VARCHAR(100) NOT NULL,
    icon VARCHAR(50) NOT NULL,
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(50) PRIMARY KEY,
    public_id VARCHAR(50) UNIQUE NOT NULL,
    category_id VARCHAR(50) REFERENCES categories(id) ON DELETE SET NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    name_vi VARCHAR(200) NOT NULL,
    name_en VARCHAR(200) NOT NULL,
    name_ko VARCHAR(200) NOT NULL,
    description_vi TEXT,
    description_en TEXT,
    description_ko TEXT,
    price NUMERIC(12, 2) NOT NULL,
    image_url TEXT NOT NULL,
    is_spicy BOOLEAN DEFAULT FALSE,
    is_combo BOOLEAN DEFAULT FALSE,
    in_stock BOOLEAN DEFAULT TRUE,
    calories INT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. VOUCHERS TABLE
CREATE TABLE IF NOT EXISTS vouchers (
    id BIGSERIAL PRIMARY KEY,
    public_id VARCHAR(50) UNIQUE NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    title_vi VARCHAR(200) NOT NULL,
    title_en VARCHAR(200) NOT NULL,
    title_ko VARCHAR(200) NOT NULL,
    description_vi TEXT,
    description_en TEXT,
    description_ko TEXT,
    discount_type VARCHAR(20) NOT NULL,
    discount_value NUMERIC(10, 2) NOT NULL,
    min_order_amount NUMERIC(12, 2) DEFAULT 0,
    max_discount NUMERIC(12, 2),
    points_cost INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. ORDERS TABLE
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(50) PRIMARY KEY,
    public_id VARCHAR(50) UNIQUE NOT NULL,
    order_number VARCHAR(30) UNIQUE NOT NULL,
    order_type VARCHAR(20) NOT NULL DEFAULT 'DELIVERY',
    user_id BIGINT,
    user_public_id VARCHAR(50),
    customer_name VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(20),
    delivery_address TEXT,
    customer_note TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    payment_method VARCHAR(30) NOT NULL DEFAULT 'CASH',
    payment_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    payment_code VARCHAR(50) UNIQUE,
    sepay_transaction_id BIGINT UNIQUE,
    paid_at TIMESTAMP WITH TIME ZONE,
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

-- 6. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS order_items (
    id VARCHAR(50) PRIMARY KEY,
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

-- 7. DELIVERY ADDRESSES TABLE
CREATE TABLE IF NOT EXISTS delivery_addresses (
    id BIGSERIAL PRIMARY KEY,
    public_id VARCHAR(50) UNIQUE NOT NULL,
    user_id BIGINT,
    user_public_id VARCHAR(50),
    recipient_name VARCHAR(150) NOT NULL,
    phone_number VARCHAR(30) NOT NULL,
    address_line TEXT NOT NULL,
    ward VARCHAR(100),
    district VARCHAR(100),
    city VARCHAR(100) DEFAULT 'TP. Hồ Chí Minh',
    label VARCHAR(50) DEFAULT 'HOME',
    is_default BOOLEAN DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. EXPENSES TABLE (Quản lý chi phí & nhập hàng cho Kế toán)
CREATE TABLE IF NOT EXISTS expenses (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(40) NOT NULL,
    expense_type VARCHAR(30) NOT NULL DEFAULT 'OPERATING',
    amount NUMERIC(12, 2) NOT NULL,
    vendor VARCHAR(255),
    payment_method VARCHAR(30) NOT NULL DEFAULT 'CASH',
    reference_code VARCHAR(60),
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    note TEXT,
    created_by VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==============================================================================
-- SEED SAMPLE DATA
-- ==============================================================================

-- Seed Users
INSERT INTO users (public_id, google_id, email, name, avatar_url, points, phone, address, role) VALUES
('usr_admin_master', 'google_admin_001', 'admin@chickenfun.vn', 'Quản Trị Viên ChickenFun', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80', 100000, '0909000001', 'Trụ sở chính ChickenFun, Quận 1, TP.HCM', 'ADMIN'),
('usr_seller_pos_01', 'google_staff_002', 'seller@chickenfun.vn', 'Nguyễn Mai Linh (Thu Ngân POS)', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80', 0, '0909000002', 'Chi nhánh ChickenFun Landmark 81, Bình Thạnh', 'SELLER'),
('usr_accountant_01', 'google_acc_003', 'accountant@chickenfun.vn', 'Trần Minh Quang (Kế Toán Trưởng)', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80', 0, '0909000003', 'Phòng Tài Chính ChickenFun, Quận 1, TP.HCM', 'ACCOUNTANT'),
('usr_an_nguyen_98', 'google_10928374829', 'nguyen.van.an@gmail.com', 'Nguyễn Văn An', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80', 15000, '0912345678', 'Tòa nhà Landmark 81, 720A Điện Biên Phủ, P.22, Bình Thạnh, TP.HCM', 'CUSTOMER'),
('usr_lan_tran_45', 'google_83920183746', 'jollibee.fan@gmail.com', 'Trần Hoàng Lan', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80', 28000, '0903999888', '123 Nguyễn Huệ, P. Bến Nghé, Quận 1, TP.HCM', 'CUSTOMER'),
('usr_minh_le_09', 'google_99281726354', 'minh.le@gmail.com', 'Lê Hoàng Minh', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80', 5000, '0988776655', 'Chung cư Masteri Thảo Điền, TP. Thủ Đức', 'CUSTOMER')
ON CONFLICT (email) DO NOTHING;

-- Seed Categories
INSERT INTO categories (id, public_id, code, name_vi, name_en, name_ko, icon, sort_order) VALUES
('cat_combo', 'cat_combo_pub', 'COMBO', 'Combo Tiết Kiệm', 'Value Combos', '세트 메뉴', 'Utensils', 1),
('cat_chicken', 'cat_chicken_pub', 'CHICKEN', 'Gà Rán Giòn Vui Vẻ', 'Crispy Chickenjoy', '크리스피 치킨', 'Flame', 2),
('cat_burger_pasta', 'cat_burger_pasta_pub', 'BURGER_PASTA', 'Burger & Mì Ý Sốt Bò', 'Burgers & Jolly Spaghetti', '버거 & 스파게티', 'Sandwich', 3),
('cat_rice', 'cat_rice_pub', 'RICE', 'Cơm Gà Giòn Đậm Vị', 'Chicken Rice Meals', '치킨 라이스', 'Soup', 4),
('cat_sides_dessert', 'cat_sides_dessert_pub', 'SIDES_DESSERT', 'Tráng Miệng & Thức Uống', 'Sides & Peach Drinks', '디저트 & 음료', 'CupSoda', 5)
ON CONFLICT (id) DO NOTHING;

-- Seed Products
INSERT INTO products (id, public_id, category_id, code, name_vi, name_en, name_ko, description_vi, description_en, description_ko, price, image_url, is_spicy, is_combo, in_stock, calories) VALUES
('prod_combo_1', 'prd_combo_1_pub', 'cat_combo', 'CB01', 'Combo Gà Giòn Vui Vẻ 1', 'Chickenjoy Solo Combo', '치킨조이 1인 콤보', '1 Miếng gà rán giòn tan + 1 Khoai tây chiên vừa + 1 Ly Coca-Cola tươi mát', '1 Pc Crispy Fried Chicken + 1 Medium Fries + 1 Regular Coke', '크리스피 치킨 1조각 + 감자튀김 중 + 콜라', 65000, 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80', false, true, true, 620),
('prod_combo_2', 'prd_combo_2_pub', 'cat_combo', 'CB02', 'Combo Gà Rán & Mì Ý Sốt Bò Bằm', 'Chickenjoy & Jolly Spaghetti Combo', '치킨 & 스파게티 콤보', '1 Miếng gà rán giòn rụm kết hợp mì Ý sốt bò bằm đậm đà chuẩn vị Jollibee + 1 Nước ngọt', '1 Pc Crispy Fried Chicken + Jolly Beef Spaghetti + 1 Soft Drink', '치킨 1조각 + 볼로네제 스파게티 + 음료 1잔', 89000, 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80', false, true, true, 850),
('prod_combo_duo', 'prd_combo_duo_pub', 'cat_combo', 'CB04', 'Combo Đôi Bạn Cùng Vui (2 Người)', 'Joyful Duo Feast Combo', '조이풀 듀오 세트 (2인)', '2 Miếng gà giòn tan + 1 Đĩa mì Ý bò bằm lớn + 1 Khoai tây lắc + 2 Ly nước ngọt mát lạnh', '2 Pcs Crispy Chicken + 1 Large Jolly Spaghetti + 1 Shake Fries + 2 Cold Drinks', '치킨 2조각 + 라지 스파게티 + 쉐이킹 감자튀김 + 음료 2잔', 149000, 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80', false, true, true, 1350),
('prod_combo_family', 'prd_combo_family_pub', 'cat_combo', 'CB03', 'Combo Gia Đình Vui Vẻ (4-5 người)', 'Family Joy Bucket Combo', '패밀리 조이 버킷 콤보', '6 Miếng gà rán vàng ươm + 2 Phần mì Ý + 2 Khoai tây chiên lớn + 4 Ly nước mát lạnh', '6 Pcs Crispy Chicken Bucket + 2 Jolly Spaghetti + 2 Large Fries + 4 Drinks', '치킨 6조각 버킷 + 스파게티 2개 + 감자튀김 2개 + 음료 4잔', 289000, 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=800&q=80', false, true, true, 2100),
('prod_chk_1pc', 'prd_chk_1pc_pub', 'cat_chicken', 'CK01', '1 Miếng Gà Rán Giòn Cay / Không Cay', '1 Pc Crispy Chicken (Spicy/Regular)', '크리스피 치킨 1조각 (매운맛/오리지널)', 'Gà tươi ướp gia vị đậm đà bên trong, phủ lớp bột vàng giòn rụm bên ngoài chấm sốt đặc trưng', 'Fresh chicken hand-breaded and pressure-cooked to golden crispy perfection', '속은 촉촉 겉은 바삭한 시그니처 크리스피 치킨', 36000, 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80', true, false, true, 340),
('prod_chk_2pc', 'prd_chk_2pc_pub', 'cat_chicken', 'CK02', '2 Miếng Gà Rán Giòn Rụm Kèm Sốt Gravy', '2 Pcs Crispy Chicken with Gravy', '크리스피 치킨 2조각 & 그레이비 소스', '2 Miếng gà nóng hổi, thơm nức mũi ăn cùng sốt nước thịt Gravy béo ngậy hảo hạng', '2 Pcs hot crispy chicken served with rich signature gravy', '바삭한 치킨 2조각과 시그니처 그레이비 소스', 70000, 'https://images.unsplash.com/photo-1527477321055-43615b62e739?auto=format&fit=crop&w=800&q=80', false, false, true, 680),
('prod_chk_bucket', 'prd_chk_bucket_pub', 'cat_chicken', 'CK03', 'Xô Gà 6 Miếng Giòn Tan Hoan Ca', '6 Pcs Chickenjoy Bucket', '치킨 6조각 버킷', 'Xô 6 miếng gà rán thơm lừng, da giòn rụm, thịt mềm mọng nước - Thích hợp tiệc tùng', 'Bucket of 6 pcs crispy golden chicken for sharing with friends and family', '친구, 가족과 함께 즐기는 6조각 치킨 버킷', 199000, 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=800&q=80', false, false, true, 1950),
('prod_chk_tenders', 'prd_chk_tenders_pub', 'cat_chicken', 'CK04', 'Gà Không Xương Tẩm Bột Chiên Cay (4 miếng)', 'Spicy Boneless Chicken Tenders (4 pcs)', '매콤 순살 치킨 텐더 (4개)', 'Thịt ức gà mềm ngọt không xương phủ bột chiên xù cay tê vị ớt đỏ hấp dẫn', 'Crispy boneless chicken breast strips dusted with savory spicy kick', '부드러운 닭가슴살 순살 치킨 텐더', 45000, 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80', true, false, true, 380),
('prod_pasta_beef', 'prd_pasta_beef_pub', 'cat_burger_pasta', 'BP01', 'Mì Ý Sốt Bò Bằm Jollibee Thơm Lừng', 'Classic Jolly Spaghetti with Hotdog', '시그니처 볼로네제 핫도그 스파게티', 'Sốt bò bằm vị ngọt đặc trưng phong cách Philippines, phủ phô mai bào béo ngậy và xúc xích đỏ', 'Signature sweet-style bolognese sauce topped with sliced hotdogs and grated cheese', '달콤한 볼로네제 소스, 슬라이스 핫도그와 체다 치즈 토핑', 42000, 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80', false, false, true, 490),
('prod_burger_champ', 'prd_burger_champ_pub', 'cat_burger_pasta', 'BP02', 'Burger Bò Phô Mai Thượng Hạng', 'Jolly Cheesy Beef Burger', '졸리 치즈 비프 버거', 'Bánh mì mè nướng thơm, kẹp thịt bò nướng mọng nước, phô mai cheddar tan chảy và xà lách tươi', 'Grilled beef patty, melted cheddar cheese, fresh lettuce, and savory special sauce', '그릴드 비프 패티, 멜팅 체다 치즈, 신선한 양상추 버거', 48000, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80', false, false, true, 530),
('prod_burger_chicken', 'prd_burger_chicken_pub', 'cat_burger_pasta', 'BP03', 'Burger Gà Giòn Cay Mayonnaise', 'Crispy Spicy Chicken Burger', '크리스피 스파이시 치킨 버거', 'Phi lê gà chiên xù giòn tan, sốt mayonnaise béo bùi và tương ớt cay nồng trong bánh bun mềm mịn', 'Crunchy fried chicken fillet coated in spicy glaze with creamy mayo in sesame bun', '바삭한 매콤 치킨 패티와 고소한 마요네즈 버거', 45000, 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=800&q=80', true, false, true, 510),
('prod_rice_chk', 'prd_rice_chk_pub', 'cat_rice', 'RC01', 'Cơm Gà Rán Giòn & Sốt Gravy Đậm Đà', 'Crispy Chicken Rice Bowl with Gravy', '크리스피 치킨 덮밥 & 그레이비', '1 Miếng gà giòn ăn kèm cơm trắng dẻo thơm, rau củ chua ngọt và sốt nước thịt thơm phức', '1 Pc crunchy chicken served with steamed jasmine rice, pickles and signature gravy', '갓 지은 밥과 바삭한 치킨, 특제 그레이비 소스 세트', 45000, 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80', false, false, true, 610),
('prod_fries_m', 'prd_fries_m_pub', 'cat_sides_dessert', 'SD01', 'Khoai Tây Chiên Vàng Giòn (Cỡ Vừa)', 'Golden French Fries (Medium)', '골든 프렌치 프라이 (M)', 'Khoai tây cắt que nhập khẩu chiên vàng giòn rụm rắc chút muối tinh khiết', 'Classic golden crinkle/straight-cut fries lightly salted', '바삭하고 짭조름한 골든 감자튀김', 22000, 'https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=800&q=80', false, false, true, 310),
('prod_pie_peach', 'prd_pie_peach_pub', 'cat_sides_dessert', 'SD02', 'Bánh Pie Đào & Xoài Nóng Giòn', 'Peach Mango Pie', '피치 망고 파이', 'Vỏ bánh xếp ngàn lớp chiên giòn rụm bọc nhân mứt xoài và đào thơm ngọt nghi ngút khói', 'Crispy flaky crust pastry filled with luscious sweet real peach and mango chunks', '바삭한 페이스트리 속 달콤한 복숭아와 망고 과육 파이', 25000, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80', false, false, true, 260),
('prod_drink_coke', 'prd_drink_coke_pub', 'cat_sides_dessert', 'SD03', 'Coca-Cola Mát Lạnh Sảng Khoái', 'Coca-Cola Zero / Regular (Glass)', '시원한 코카콜라', 'Ly Coca-Cola ướp lạnh có đá đập xua tan mọi cơn khát', 'Chilled ice-cold Coca-Cola fountain drink', '갈증을 날려주는 시원한 탄산음료 코카콜라', 18000, 'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=800&q=80', false, false, true, 140)
ON CONFLICT (id) DO NOTHING;

-- Seed Vouchers
INSERT INTO vouchers (public_id, code, title_vi, title_en, title_ko, description_vi, description_en, description_ko, discount_type, discount_value, min_order_amount, max_discount, points_cost) VALUES
('vch_welcome_20', 'WELCOME20', 'Giảm 20% Cho Khách Hàng Mới', '20% Off For New Customers', '신규 고객 20% 할인', 'Giảm 20% tối đa 40.000đ cho đơn từ 120.000đ (Tặng 0 điểm)', '20% off up to 40,000 VND for orders >= 120,000 VND', '120,000 VND 이상 주문 시 최대 40,000 VND 20% 할인', 'PERCENT', 20, 120000, 40000, 0),
('vch_chicken_50k', 'CHICKEN50K', 'Giảm Trực Tiếp 50.000đ Đơn Gà', '50,000 VND Off Chicken Order', '치킨 주문 50,000 VND 즉시 할인', 'Giảm ngay 50.000đ cho đơn từ 180.000đ (Đổi bằng 5.000 điểm)', 'Flat 50,000 VND discount for orders >= 180,000 VND (Cost: 5,000 pts)', '180,000 VND 이상 주문 시 50,000 VND 즉시 할인 (5,000 포인트로 교환)', 'FIXED', 50000, 180000, NULL, 5000),
('vch_freeship_15k', 'FREESHIP', 'Miễn Phí Giao Hàng Siêu Tốc', 'Free Express Delivery Fee', '무료 특급 배달', 'Giảm 15.000đ phí giao hàng cho đơn từ 80.000đ (Đổi bằng 1.500 điểm)', '15,000 VND delivery fee voucher for orders >= 80,000 VND (Cost: 1,500 pts)', '80,000 VND 이상 주문 시 배달비 15,000 VND 할인 (1,500 포인트로 교환)', 'FIXED', 15000, 80000, NULL, 1500),
('vch_family_joy', 'FAMILYJOY', 'Giảm 15% Tiệc Combo Gia Đình', '15% Off Family Bucket Feast', '패밀리 버킷 파티 15% 할인', 'Giảm 15% tối đa 60.000đ cho đơn từ 250.000đ (Đổi bằng 6.000 điểm)', '15% off up to 60,000 VND for orders >= 250,000 VND (Cost: 6,000 pts)', '250,000 VND 이상 주문 시 최대 60,000 VND 15% 할인 (6,000 포인트로 교환)', 'PERCENT', 15, 250000, 60000, 6000)
ON CONFLICT (code) DO NOTHING;

-- Seed Delivery Addresses
INSERT INTO delivery_addresses (public_id, user_id, user_public_id, recipient_name, phone_number, address_line, ward, district, city, label, is_default, notes) VALUES
('addr_an_home_01', 1, 'usr_an_nguyen_98', 'Nguyễn Văn An', '0912345678', 'Tòa nhà Landmark 81, 720A Điện Biên Phủ', 'Phường 22', 'Quận Bình Thạnh', 'TP. Hồ Chí Minh', 'HOME', true, 'Giao lên sảnh lễ tân tầng 1, gọi trước khi đến 5 phút'),
('addr_an_office_02', 1, 'usr_an_nguyen_98', 'Nguyễn Văn An (Công ty)', '0912345678', 'Tầng 12, Bitexco Financial Tower, 2 Hải Triều', 'Phường Bến Nghé', 'Quận 1', 'TP. Hồ Chí Minh', 'OFFICE', false, 'Giao giờ hành chính, để ở bàn bảo vệ sảnh B'),
('addr_lan_home_01', 2, 'usr_lan_tran_45', 'Trần Hoàng Lan', '0903999888', 'Chung cư Vinhomes Central Park, Block Landmark 4', 'Phường 22', 'Quận Bình Thạnh', 'TP. Hồ Chí Minh', 'HOME', true, 'Gọi số điện thoại phụ nếu không bắt máy')
ON CONFLICT (public_id) DO NOTHING;

-- Seed Sample Orders
INSERT INTO orders (id, public_id, order_number, order_type, user_id, user_public_id, customer_name, customer_phone, delivery_address, status, payment_method, payment_status, subtotal, tax, delivery_fee, discount, voucher_code, voucher_discount, points_used, points_discount, points_earned, total_amount, cashier_name)
VALUES
('ord_1001', 'ord_pub_20261121_001', 'JB-20261121-001', 'DELIVERY', 1, 'usr_an_nguyen_98', 'Nguyễn Văn An', '0912345678', 'Tòa nhà Landmark 81, 720A Điện Biên Phủ, P.22, Bình Thạnh, TP.HCM', 'DELIVERING', 'QR_TRANSFER', 'PAID', 339000, 27120, 15000, 40000, 'WELCOME20', 40000, 0, 0, 16950, 341120, 'Hệ thống Online'),
('ord_1002', 'ord_pub_20261121_002', 'POS-20261121-002', 'DINE_IN', NULL, NULL, 'Bàn số 04 (Khách lẻ)', '0900000000', 'Tại cửa hàng', 'COMPLETED', 'CASH', 'PAID', 178000, 14240, 0, 0, NULL, 0, 0, 0, 8900, 192240, 'Nguyễn Mai Linh (Quầy 01)')
ON CONFLICT (id) DO NOTHING;

INSERT INTO order_items (id, order_id, product_id, product_public_id, product_name_vi, product_name_en, product_name_ko, unit_price, quantity, customization_notes, total_price)
VALUES
('item_1', 'ord_1001', 'prod_combo_family', 'prd_combo_family_pub', 'Combo Gia Đình Vui Vẻ (4-5 người)', 'Family Joy Bucket Combo', '패밀리 조이 버킷 콤보', 289000, 1, 'Gà cay 3 miếng + 3 miếng không cay', 289000),
('item_2', 'ord_1001', 'prod_pie_peach', 'prd_pie_peach_pub', 'Bánh Pie Đào & Xoài Nóng Giòn', 'Peach Mango Pie', '피치 망고 파이', 25000, 2, 'Bánh nóng hổi', 50000),
('item_3', 'ord_1002', 'prod_combo_2', 'prd_combo_2_pub', 'Combo Gà Rán & Mì Ý Sốt Bò Bằm', 'Chickenjoy & Jolly Spaghetti Combo', '치킨 & 스파게티 콤보', 89000, 2, '1 Gà cay, 1 Gà không cay, Coke ít đá', 178000)
ON CONFLICT (id) DO NOTHING;
