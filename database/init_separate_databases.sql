-- ==============================================================================
-- CHICKENFUN - CREATE SEPARATE DATABASES FOR EACH SERVICE (POSTGRESQL)
-- Chạy file này với tài khoản postgres admin (super-user) để tạo 4 database riêng biệt
-- ==============================================================================

-- 1. TẠO 4 DATABASE RIÊNG BIỆT CHO 4 MICROSERVICES
SELECT 'CREATE DATABASE chickenfun_user'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'chickenfun_user')\gexec

SELECT 'CREATE DATABASE chickenfun_product'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'chickenfun_product')\gexec

SELECT 'CREATE DATABASE chickenfun_voucher'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'chickenfun_voucher')\gexec

SELECT 'CREATE DATABASE chickenfun_order'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'chickenfun_order')\gexec

-- Sau khi chạy xong script này, bạn có thể chạy lần lượt 4 file:
-- 1. psql -U postgres -d chickenfun_user -f 01_user_service.sql
-- 2. psql -U postgres -d chickenfun_product -f 02_product_service.sql
-- 3. psql -U postgres -d chickenfun_voucher -f 03_voucher_service.sql
-- 4. psql -U postgres -d chickenfun_order -f 04_order_service.sql
