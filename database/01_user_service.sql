-- ==============================================================================
-- CHICKENFUN - USER SERVICE DATABASE SCHEMA & SAMPLE DATA
-- Service: user-service (Port: 8083)
-- Target Database: chickenfun_user (hoặc chickenfun nếu dùng chung 1 DB)
-- ==============================================================================

-- 1. TẠO DATABASE (Bỏ comment dòng dưới nếu bạn muốn tạo Database riêng bằng psql/admin)
-- CREATE DATABASE chickenfun_user;
-- \c chickenfun_user;

-- 2. TẠO BẢNG USERS (Hỗ trợ Google Auth, SĐT OTP, Tích điểm, Phân quyền RBAC)
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    public_id VARCHAR(50) UNIQUE NOT NULL, -- e.g. usr_an_nguyen_98
    google_id VARCHAR(100) UNIQUE,
    email VARCHAR(150) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    avatar_url TEXT,
    points INT DEFAULT 0,                  -- 1 điểm = 1 VNĐ tích lũy
    phone VARCHAR(20),
    address TEXT,
    role VARCHAR(20) DEFAULT 'CUSTOMER',   -- 'CUSTOMER', 'STAFF_POS', 'ADMIN'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_public_id ON users(public_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- ==============================================================================
-- 3. DỮ LIỆU MẪU (SAMPLE SEED DATA)
-- ==============================================================================
INSERT INTO users (public_id, google_id, email, name, avatar_url, points, phone, address, role, created_at)
VALUES
-- Quản trị viên hệ thống (Admin)
('usr_admin_master', 'google_admin_001', 'admin@chickenfun.vn', 'Quản Trị Viên ChickenFun', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80', 100000, '0909000001', 'Trụ sở chính ChickenFun, Quận 1, TP.HCM', 'ADMIN', CURRENT_TIMESTAMP - INTERVAL '6 month'),

-- Thu ngân POS tại cửa hàng (Staff POS)
('usr_staff_pos_01', 'google_staff_002', 'cashier.q1@chickenfun.vn', 'Nguyễn Mai Linh (Thu Ngân Q1)', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80', 0, '0909000002', 'Chi nhánh ChickenFun Landmark 81, Bình Thạnh', 'STAFF_POS', CURRENT_TIMESTAMP - INTERVAL '3 month'),

-- Khách hàng VIP 1: Nguyễn Văn An (15.000 điểm)
('usr_an_nguyen_98', 'google_10928374829', 'nguyen.van.an@gmail.com', 'Nguyễn Văn An', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80', 15000, '0912345678', 'Tòa nhà Landmark 81, 720A Điện Biên Phủ, P.22, Bình Thạnh, TP.HCM', 'CUSTOMER', CURRENT_TIMESTAMP - INTERVAL '2 month'),

-- Khách hàng VIP 2: Trần Hoàng Lan (28.000 điểm)
('usr_lan_tran_45', 'google_83920183746', 'jollibee.fan@gmail.com', 'Trần Hoàng Lan', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80', 28000, '0903999888', '123 Nguyễn Huệ, P. Bến Nghé, Quận 1, TP.HCM', 'CUSTOMER', CURRENT_TIMESTAMP - INTERVAL '1 month'),

-- Khách hàng 3: Lê Hoàng Minh (5.000 điểm đăng ký mới)
('usr_minh_le_09', 'google_99281726354', 'minh.le@gmail.com', 'Lê Hoàng Minh', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80', 5000, '0988776655', 'Chung cư Masteri Thảo Điền, Xa Lộ Hà Nội, TP. Thủ Đức', 'CUSTOMER', CURRENT_TIMESTAMP - INTERVAL '5 day')
ON CONFLICT (email) DO UPDATE 
SET points = EXCLUDED.points,
    phone = EXCLUDED.phone,
    role = EXCLUDED.role;
