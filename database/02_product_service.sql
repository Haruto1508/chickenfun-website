-- ==============================================================================
-- CHICKENFUN - PRODUCT SERVICE DATABASE SCHEMA & SAMPLE DATA
-- Service: product-service (Port: 8081)
-- Target Database: chickenfun_product (hoặc chickenfun nếu dùng chung 1 DB)
-- ==============================================================================

-- 1. TẠO DATABASE (Bỏ comment dòng dưới nếu bạn muốn tạo Database riêng bằng psql/admin)
-- CREATE DATABASE chickenfun_product;
-- \c chickenfun_product;

-- 2. TẠO BẢNG CATEGORIES (Danh mục món ăn đa ngôn ngữ VI - EN - KO)
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(50) PRIMARY KEY,            -- Internal ID: e.g. cat_combo
    public_id VARCHAR(50) UNIQUE NOT NULL, -- Publicly exposed ID: e.g. cat_combo_pub
    code VARCHAR(50) UNIQUE NOT NULL,
    name_vi VARCHAR(100) NOT NULL,
    name_en VARCHAR(100) NOT NULL,
    name_ko VARCHAR(100) NOT NULL,
    icon VARCHAR(50) NOT NULL,
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_categories_public_id ON categories(public_id);
CREATE INDEX IF NOT EXISTS idx_categories_sort_order ON categories(sort_order);

-- 3. TẠO BẢNG PRODUCTS (Thực đơn món ăn, combo, calories, gia vị cay, ảnh HD)
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(50) PRIMARY KEY,            -- Internal ID: e.g. prod_combo_1
    public_id VARCHAR(50) UNIQUE NOT NULL, -- Publicly exposed ID: e.g. prd_combo_1_pub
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

CREATE INDEX IF NOT EXISTS idx_products_public_id ON products(public_id);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_code ON products(code);

-- ==============================================================================
-- 4. DỮ LIỆU MẪU CATEGORIES (SAMPLE SEED DATA)
-- ==============================================================================
INSERT INTO categories (id, public_id, code, name_vi, name_en, name_ko, icon, sort_order, is_active)
VALUES
('cat_combo', 'cat_combo_pub', 'COMBO', 'Combo Tiết Kiệm', 'Value Combos', '세트 메뉴', 'Utensils', 1, true),
('cat_chicken', 'cat_chicken_pub', 'CHICKEN', 'Gà Rán Giòn Vui Vẻ', 'Crispy Chickenjoy', '크리스피 치킨', 'Flame', 2, true),
('cat_burger_pasta', 'cat_burger_pasta_pub', 'BURGER_PASTA', 'Burger & Mì Ý Sốt Bò', 'Burgers & Jolly Spaghetti', '버거 & 스파게티', 'Sandwich', 3, true),
('cat_rice', 'cat_rice_pub', 'RICE', 'Cơm Gà Giòn Đậm Vị', 'Chicken Rice Meals', '치킨 라이스', 'Soup', 4, true),
('cat_sides_dessert', 'cat_sides_dessert_pub', 'SIDES_DESSERT', 'Tráng Miệng & Thức Uống', 'Sides & Peach Drinks', '디저트 & 음료', 'CupSoda', 5, true)
ON CONFLICT (id) DO UPDATE
SET name_vi = EXCLUDED.name_vi,
    name_en = EXCLUDED.name_en,
    name_ko = EXCLUDED.name_ko,
    icon = EXCLUDED.icon,
    sort_order = EXCLUDED.sort_order;

-- ==============================================================================
-- 5. DỮ LIỆU MẪU PRODUCTS (SAMPLE SEED DATA - 17 MÓN ĂN CHUẨN JOLLIBEE-STYLE)
-- ==============================================================================
INSERT INTO products (id, public_id, category_id, code, name_vi, name_en, name_ko, description_vi, description_en, description_ko, price, image_url, is_spicy, is_combo, in_stock, calories)
VALUES
-- ------------------- [COMBO TIẾT KIỆM] -------------------
('prod_combo_1', 'prd_combo_1_pub', 'cat_combo', 'CB01',
 'Combo Gà Giòn Vui Vẻ 1', 'Chickenjoy Solo Combo', '치킨조이 1인 콤보',
 '1 Miếng gà rán giòn tan + 1 Khoai tây chiên vừa + 1 Ly Coca-Cola tươi mát',
 '1 Pc Crispy Fried Chicken + 1 Medium Fries + 1 Regular Coke',
 '크리스피 치킨 1조각 + 감자튀김 중 + 콜라',
 65000, 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80', false, true, true, 620),

('prod_combo_2', 'prd_combo_2_pub', 'cat_combo', 'CB02',
 'Combo Gà Rán & Mì Ý Sốt Bò Bằm', 'Chickenjoy & Jolly Spaghetti Combo', '치킨 & 스파게티 콤보',
 '1 Miếng gà rán giòn rụm kết hợp mì Ý sốt bò bằm đậm đà chuẩn vị Jollibee + 1 Nước ngọt',
 '1 Pc Crispy Fried Chicken + Jolly Beef Spaghetti + 1 Soft Drink',
 '치킨 1조각 + 볼로네제 스파게티 + 음료 1잔',
 89000, 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80', false, true, true, 850),

('prod_combo_duo', 'prd_combo_duo_pub', 'cat_combo', 'CB04',
 'Combo Đôi Bạn Cùng Vui (2 Người)', 'Joyful Duo Feast Combo', '조이풀 듀오 세트 (2인)',
 '2 Miếng gà giòn tan + 1 Đĩa mì Ý bò bằm lớn + 1 Khoai tây lắc + 2 Ly nước ngọt mát lạnh',
 '2 Pcs Crispy Chicken + 1 Large Jolly Spaghetti + 1 Shake Fries + 2 Cold Drinks',
 '치킨 2조각 + 라지 스파게티 + 쉐이킹 감자튀김 + 음료 2잔',
 149000, 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80', false, true, true, 1350),

('prod_combo_family', 'prd_combo_family_pub', 'cat_combo', 'CB03',
 'Combo Gia Đình Vui Vẻ (4-5 người)', 'Family Joy Bucket Combo', '패밀리 조이 버킷 콤보',
 '6 Miếng gà rán vàng ươm + 2 Phần mì Ý + 2 Khoai tây chiên lớn + 4 Ly nước mát lạnh',
 '6 Pcs Crispy Chicken Bucket + 2 Jolly Spaghetti + 2 Large Fries + 4 Drinks',
 '치킨 6조각 버킷 + 스파게티 2개 + 감자튀김 2개 + 음료 4잔',
 289000, 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=800&q=80', false, true, true, 2100),

('prod_combo_party', 'prd_combo_party_pub', 'cat_combo', 'CB05',
 'Combo Đại Tiệc Giòn Tan (5-6 Người)', 'Mega Party Crispy Feast Combo', '메가 파티 바삭 세트 (5-6인)',
 '8 Miếng gà rán nóng hổi + 3 Mì Ý sốt bò + 3 Khoai tây vừa + 6 Bánh Pie Đào + 6 Nước ngọt',
 '8 Pcs Crispy Chicken Bucket + 3 Jolly Spaghetti + 3 Medium Fries + 6 Peach Pies + 6 Drinks',
 '치킨 8조각 버킷 + 스파게티 3개 + 감자튀김 3개 + 파이 6개 + 음료 6잔',
 389000, 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80', false, true, true, 3200),

-- ------------------- [GÀ RÁN GIÒN VUI VẺ] -------------------
('prod_chk_1pc', 'prd_chk_1pc_pub', 'cat_chicken', 'CK01',
 '1 Miếng Gà Rán Giòn Cay / Không Cay', '1 Pc Crispy Chicken (Spicy/Regular)', '크리스피 치킨 1조각 (매운맛/오리지널)',
 'Gà tươi ướp gia vị đậm đà bên trong, phủ lớp bột vàng giòn rụm bên ngoài chấm sốt đặc trưng',
 'Fresh chicken hand-breaded and pressure-cooked to golden crispy perfection',
 '속은 촉촉 겉은 바삭한 시그니처 크리스피 치킨',
 36000, 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80', true, false, true, 340),

('prod_chk_2pc', 'prd_chk_2pc_pub', 'cat_chicken', 'CK02',
 '2 Miếng Gà Rán Giòn Rụm Kèm Sốt Gravy', '2 Pcs Crispy Chicken with Gravy', '크리스피 치킨 2조각 & 그레이비 소스',
 '2 Miếng gà nóng hổi, thơm nức mũi ăn cùng sốt nước thịt Gravy béo ngậy hảo hạng',
 '2 Pcs hot crispy chicken served with rich signature gravy',
 '바삭한 치킨 2조각과 시그니처 그레이비 소스',
 70000, 'https://images.unsplash.com/photo-1527477321055-43615b62e739?auto=format&fit=crop&w=800&q=80', false, false, true, 680),

('prod_chk_bucket', 'prd_chk_bucket_pub', 'cat_chicken', 'CK03',
 'Xô Gà 6 Miếng Giòn Tan Hoan Ca', '6 Pcs Chickenjoy Bucket', '치킨 6조각 버킷',
 'Xô 6 miếng gà rán thơm lừng, da giòn rụm, thịt mềm mọng nước - Thích hợp tiệc tùng',
 'Bucket of 6 pcs crispy golden chicken for sharing with friends and family',
 '친구, 가족과 함께 즐기는 6조각 치킨 버킷',
 199000, 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=800&q=80', false, false, true, 1950),

('prod_chk_tenders', 'prd_chk_tenders_pub', 'cat_chicken', 'CK04',
 'Gà Không Xương Tẩm Bột Chiên Cay (4 miếng)', 'Spicy Boneless Chicken Tenders (4 pcs)', '매콤 순살 치킨 텐더 (4개)',
 'Thịt ức gà mềm ngọt không xương phủ bột chiên xù cay tê vị ớt đỏ hấp dẫn',
 'Crispy boneless chicken breast strips dusted with savory spicy kick',
 '부드러운 닭가슴살 순살 치킨 텐더',
 45000, 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80', true, false, true, 380),

('prod_chk_yangnyeom', 'prd_chk_yangnyeom_pub', 'cat_chicken', 'CK05',
 'Gà Rán Sốt Cay Yangnyeom Hàn Quốc (2 Miếng)', 'Yangnyeom Korean Sweet & Spicy Chicken (2 Pcs)', '양념 치킨 2조각',
 'Gà giòn rụm áo đẫm nước sốt tương đỏ Yangnyeom chua ngọt cay tê đậm đà',
 'Crispy fried chicken drenched in rich Korean sweet, savory and spicy Yangnyeom glaze',
 '매콤달콤한 비법 양념 소스를 듬뿍 바른 바삭한 치킨',
 75000, 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=800&q=80', true, false, true, 710),

('prod_chk_cheese_snow', 'prd_chk_cheese_snow_pub', 'cat_chicken', 'CK06',
 'Gà Rán Lắc Phô Mai Tuyết Vàng (2 Miếng)', 'Snow Cheese Sprinkled Fried Chicken (2 Pcs)', '스노우 치즈 치킨 2조각',
 'Lớp phô mai tuyết Cheddar ngọt béo rắc đều lên từng thớ gà giòn nóng hổi',
 'Crunchy golden chicken generously dusted with sweet savory Cheddar cheese snow powder',
 '고소하고 달콤한 치즈 시즈닝이 듬뿍 뿌려진 치킨',
 72000, 'https://images.unsplash.com/photo-1527477321055-43615b62e739?auto=format&fit=crop&w=800&q=80', false, false, true, 690),

-- ------------------- [BURGER & MÌ Ý SỐT BÒ] -------------------
('prod_pasta_beef', 'prd_pasta_beef_pub', 'cat_burger_pasta', 'BP01',
 'Mì Ý Sốt Bò Bằm Jollibee Thơm Lừng', 'Classic Jolly Spaghetti with Hotdog', '시그니처 볼로네제 핫도그 스파게티',
 'Sốt bò bằm vị ngọt đặc trưng phong cách Philippines, phủ phô mai bào béo ngậy và xúc xích đỏ',
 'Signature sweet-style bolognese sauce topped with sliced hotdogs and grated cheese',
 '달콤한 볼로네제 소스, 슬라이스 핫도그와 체다 치즈 토핑',
 42000, 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80', false, false, true, 490),

('prod_burger_champ', 'prd_burger_champ_pub', 'cat_burger_pasta', 'BP02',
 'Burger Bò Phô Mai Thượng Hạng', 'Jolly Cheesy Beef Burger', '졸리 치즈 비프 버거',
 'Bánh mì mè nướng thơm, kẹp thịt bò nướng mọng nước, phô mai cheddar tan chảy và xà lách tươi',
 'Grilled beef patty, melted cheddar cheese, fresh lettuce, and savory special sauce',
 '그릴드 비프 패티, 멜팅 체다 치즈, 신선한 양상추 버거',
 48000, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80', false, false, true, 530),

('prod_burger_chicken', 'prd_burger_chicken_pub', 'cat_burger_pasta', 'BP03',
 'Burger Gà Giòn Cay Mayonnaise', 'Crispy Spicy Chicken Burger', '크리스피 스파이시 치킨 버거',
 'Phi lê gà chiên xù giòn tan, sốt mayonnaise béo bùi và tương ớt cay nồng trong bánh bun mềm mịn',
 'Crunchy fried chicken fillet coated in spicy glaze with creamy mayo in sesame bun',
 '바삭한 매콤 치킨 패티와 고소한 마요네즈 버거',
 45000, 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=800&q=80', true, false, true, 510),

-- ------------------- [CƠM GÀ GIÒN ĐẬM VỊ] -------------------
('prod_rice_chk', 'prd_rice_chk_pub', 'cat_rice', 'RC01',
 'Cơm Gà Rán Giòn & Sốt Gravy Đậm Đà', 'Crispy Chicken Rice Bowl with Gravy', '크리스피 치킨 덮밥 & 그레이비',
 '1 Miếng gà giòn ăn kèm cơm trắng dẻo thơm, rau củ chua ngọt và sốt nước thịt thơm phức',
 '1 Pc crunchy chicken served with steamed jasmine rice, pickles and signature gravy',
 '갓 지은 밥과 바삭한 치킨, 특제 그레이비 소스 세트',
 45000, 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80', false, false, true, 610),

('prod_rice_tenders', 'prd_rice_tenders_pub', 'cat_rice', 'RC02',
 'Cơm Gà Cay Không Xương Sốt Teriyaki', 'Spicy Tender Chicken Rice with Teriyaki', '스파이시 텐더 치킨 데리야끼 라이스',
 'Gà không xương cay giòn rưới đẫm sốt teriyaki Nhật Bản rắc mè rang thơm lừng',
 'Crispy tender chicken glazed with rich sweet teriyaki sauce over hot rice',
 '매콤한 순살 치킨 và 달콤 짭조름 데리야끼 소스 덮밥',
 49000, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80', true, false, true, 580),

-- ------------------- [TRÁNG MIỆNG & ĐỒ UỐNG] -------------------
('prod_fries_m', 'prd_fries_m_pub', 'cat_sides_dessert', 'SD01',
 'Khoai Tây Chiên Vàng Giòn (Cỡ Vừa)', 'Golden French Fries (Medium)', '골든 프렌치 프라이 (M)',
 'Khoai tây cắt que nhập khẩu chiên vàng giòn rụm rắc chút muối tinh khiết',
 'Classic golden crinkle/straight-cut fries lightly salted',
 '바삭하고 짭조름한 골든 감자튀김',
 22000, 'https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=800&q=80', false, false, true, 310),

('prod_pie_peach', 'prd_pie_peach_pub', 'cat_sides_dessert', 'SD02',
 'Bánh Pie Đào & Xoài Nóng Giòn', 'Peach Mango Pie', '피치 망고 파이',
 'Vỏ bánh xếp ngàn lớp chiên giòn rụm bọc nhân mứt xoài và đào thơm ngọt nghi ngút khói',
 'Crispy flaky crust pastry filled with luscious sweet real peach and mango chunks',
 '바삭한 페이스트리 속 달콤한 복숭아와 망고 과육 파이',
 25000, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80', false, false, true, 260),

('prod_drink_coke', 'prd_drink_coke_pub', 'cat_sides_dessert', 'SD03',
 'Coca-Cola Mát Lạnh Sảng Khoái', 'Coca-Cola Zero / Regular (Glass)', '시원한 코카콜라',
 'Ly Coca-Cola ướp lạnh có đá đập xua tan mọi cơn khát',
 'Chilled ice-cold Coca-Cola fountain drink',
 '갈증을 날려주는 시원한 탄산음료 코카콜라',
 18000, 'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=800&q=80', false, false, true, 140),

('prod_drink_peach_tea', 'prd_drink_peach_tea_pub', 'cat_sides_dessert', 'SD05',
 'Trà Đào Cam Sả Tươi Mát', 'Fresh Peach Orange Lemongrass Tea', '상큼한 피치 오렌지 레몬그라스 티',
 'Trà hoa vàng thanh mát kết hợp lát đào vàng giòn sần sật và hương cam sả ngát thơm',
 'Refreshing brewed tea infused with crunchy peach slices, citrus orange and fragrant lemongrass',
 '아삭한 황도 복숭아 슬라이스와 상큼한 오렌지가 어우러진 시원한 티',
 29000, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80', false, false, true, 120)
ON CONFLICT (id) DO UPDATE
SET price = EXCLUDED.price,
    in_stock = EXCLUDED.in_stock,
    image_url = EXCLUDED.image_url;
