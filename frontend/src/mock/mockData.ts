import { Category, Product, Order, User, Voucher, DeliveryAddress, Expense } from '../types';

export const INITIAL_ADDRESSES: DeliveryAddress[] = [
  {
    id: 1,
    publicId: 'addr_an_home_01',
    userId: 1,
    userPublicId: 'usr_an_nguyen_98',
    recipientName: 'Nguyễn Văn An',
    phoneNumber: '0912 345 678',
    addressLine: 'Tòa nhà Landmark 81, 720A Điện Biên Phủ',
    ward: 'Phường 22',
    district: 'Quận Bình Thạnh',
    city: 'TP. Hồ Chí Minh',
    label: 'HOME',
    isDefault: true,
    notes: 'Giao lên sảnh lễ tân tầng 1, gọi trước khi đến 5 phút',
    createdAt: '2026-01-15T08:30:00.000Z'
  },
  {
    id: 2,
    publicId: 'addr_an_office_02',
    userId: 1,
    userPublicId: 'usr_an_nguyen_98',
    recipientName: 'Nguyễn Văn An (Công ty)',
    phoneNumber: '0912 345 678',
    addressLine: 'Tầng 12, Bitexco Financial Tower, 2 Hải Triều',
    ward: 'Phường Bến Nghé',
    district: 'Quận 1',
    city: 'TP. Hồ Chí Minh',
    label: 'OFFICE',
    isDefault: false,
    notes: 'Giao giờ hành chính, để ở bàn bảo vệ sảnh B',
    createdAt: '2026-02-10T14:20:00.000Z'
  },
  {
    id: 3,
    publicId: 'addr_lan_home_01',
    userId: 2,
    userPublicId: 'usr_lan_tran_45',
    recipientName: 'Trần Hoàng Lan',
    phoneNumber: '0903 999 888',
    addressLine: 'Chung cư Vinhomes Central Park, Block Landmark 4',
    ward: 'Phường 22',
    district: 'Quận Bình Thạnh',
    city: 'TP. Hồ Chí Minh',
    label: 'HOME',
    isDefault: true,
    notes: 'Gọi số điện thoại phụ nếu không bắt máy',
    createdAt: '2026-02-20T10:00:00.000Z'
  }
];

export const INITIAL_USERS: User[] = [
  {
    id: 1,
    publicId: 'usr_an_nguyen_98',
    googleId: 'google_10928374829',
    name: 'Nguyễn Văn An',
    email: 'nguyen.van.an@gmail.com',
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
    points: 15000, // 15,000 points = 15,000 VND
    phone: '0912 345 678',
    address: 'Toà nhà Landmark 81, 720A Điện Biên Phủ, P.22, Bình Thạnh, TP.HCM',
    role: 'customer',
    createdAt: '2026-01-15T08:30:00.000Z'
  },
  {
    id: 2,
    publicId: 'usr_lan_tran_45',
    googleId: 'google_83920183746',
    name: 'Trần Hoàng Lan',
    email: 'jollibee.fan@gmail.com',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    points: 28000, // 28,000 points = 28,000 VND
    phone: '0903 999 888',
    address: '123 Nguyễn Huệ, P. Bến Nghé, Quận 1, TP.HCM',
    role: 'customer',
    createdAt: '2026-02-10T14:20:00.000Z'
  }
];

export const INITIAL_VOUCHERS: Voucher[] = [
  {
    id: 1,
    publicId: 'vch_welcome_20',
    code: 'WELCOME20',
    title: {
      vi: 'Giảm 20% Cho Khách Hàng Mới',
      en: '20% Off For New Customers',
      ko: '신규 고객 20% 할인'
    },
    description: {
      vi: 'Giảm 20% tối đa 40.000đ cho đơn từ 120.000đ (Tặng 0 điểm)',
      en: '20% off up to 40,000 VND for orders >= 120,000 VND (0 points)',
      ko: '120,000 VND 이상 주문 시 최대 40,000 VND 20% 할인'
    },
    discountType: 'PERCENT',
    discountValue: 20,
    minOrderAmount: 120000,
    maxDiscount: 40000,
    pointsCost: 0,
    isActive: true,
    expiresAt: '2026-12-31T23:59:59.000Z'
  },
  {
    id: 2,
    publicId: 'vch_chicken_50k',
    code: 'CHICKEN50K',
    title: {
      vi: 'Giảm Trực Tiếp 50.000đ Đơn Gà',
      en: '50,000 VND Off Chicken Order',
      ko: '치킨 주문 50,000 VND 즉시 할인'
    },
    description: {
      vi: 'Giảm ngay 50.000đ cho đơn từ 180.000đ (Đổi bằng 5.000 điểm)',
      en: 'Flat 50,000 VND discount for orders >= 180,000 VND (Cost: 5,000 pts)',
      ko: '180,000 VND 이상 주문 시 50,000 VND 즉시 할인 (5,000 포인트로 교환)'
    },
    discountType: 'FIXED',
    discountValue: 50000,
    minOrderAmount: 180000,
    pointsCost: 5000,
    isActive: true,
    expiresAt: '2026-12-31T23:59:59.000Z'
  },
  {
    id: 3,
    publicId: 'vch_freeship_15k',
    code: 'FREESHIP',
    title: {
      vi: 'Miễn Phí Giao Hàng Siêu Tốc',
      en: 'Free Express Delivery Fee',
      ko: '무료 특급 배달'
    },
    description: {
      vi: 'Giảm 15.000đ phí giao hàng cho đơn từ 80.000đ (Đổi bằng 1.500 điểm)',
      en: '15,000 VND delivery fee voucher for orders >= 80,000 VND (Cost: 1,500 pts)',
      ko: '80,000 VND 이상 주문 시 배달비 15,000 VND 할인 (1,500 포인트로 교환)'
    },
    discountType: 'FIXED',
    discountValue: 15000,
    minOrderAmount: 80000,
    pointsCost: 1500,
    isActive: true,
    expiresAt: '2026-12-31T23:59:59.000Z'
  },
  {
    id: 4,
    publicId: 'vch_family_joy',
    code: 'FAMILYJOY',
    title: {
      vi: 'Giảm 15% Tiệc Combo Gia Đình',
      en: '15% Off Family Bucket Feast',
      ko: '패밀리 버킷 파티 15% 할인'
    },
    description: {
      vi: 'Giảm 15% tối đa 60.000đ cho đơn từ 250.000đ (Đổi bằng 6.000 điểm)',
      en: '15% off up to 60,000 VND for orders >= 250,000 VND (Cost: 6,000 pts)',
      ko: '250,000 VND 이상 주문 시 최대 60,000 VND 15% 할인 (6,000 포인트로 교환)'
    },
    discountType: 'PERCENT',
    discountValue: 15,
    minOrderAmount: 250000,
    maxDiscount: 60000,
    pointsCost: 6000,
    isActive: true,
    expiresAt: '2026-12-31T23:59:59.000Z'
  }
];

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat_combo',
    publicId: 'cat_combo_pub',
    code: 'COMBO',
    name: {
      vi: 'Combo Tiết Kiệm',
      en: 'Value Combos',
      ko: '세트 메뉴'
    },
    icon: 'Utensils',
    sortOrder: 1,
    isActive: true
  },
  {
    id: 'cat_chicken',
    publicId: 'cat_chicken_pub',
    code: 'CHICKEN',
    name: {
      vi: 'Gà Rán Giòn Vui Vẻ',
      en: 'Crispy Chickenjoy',
      ko: '크리스피 치킨'
    },
    icon: 'Flame',
    sortOrder: 2,
    isActive: true
  },
  {
    id: 'cat_burger_pasta',
    publicId: 'cat_burger_pasta_pub',
    code: 'BURGER_PASTA',
    name: {
      vi: 'Burger & Mì Ý Sốt Bò',
      en: 'Burgers & Jolly Spaghetti',
      ko: '버거 & 스파게티'
    },
    icon: 'Sandwich',
    sortOrder: 3,
    isActive: true
  },
  {
    id: 'cat_rice',
    publicId: 'cat_rice_pub',
    code: 'RICE',
    name: {
      vi: 'Cơm Gà Giòn Đậm Vị',
      en: 'Chicken Rice Meals',
      ko: '치킨 라이스'
    },
    icon: 'Soup',
    sortOrder: 4,
    isActive: true
  },
  {
    id: 'cat_sides_dessert',
    publicId: 'cat_sides_dessert_pub',
    code: 'SIDES_DESSERT',
    name: {
      vi: 'Tráng Miệng & Thức Uống',
      en: 'Sides & Peach Drinks',
      ko: '디저트 & 음료'
    },
    icon: 'CupSoda',
    sortOrder: 5,
    isActive: true
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  // Combos
  {
    id: 'prod_combo_1',
    publicId: 'prd_combo_1_pub',
    categoryId: 'cat_combo',
    code: 'CB01',
    name: {
      vi: 'Combo Gà Giòn Vui Vẻ 1',
      en: 'Chickenjoy Solo Combo',
      ko: '치킨조이 1인 콤보'
    },
    description: {
      vi: '1 Miếng gà rán giòn tan + 1 Khoai tây chiên vừa + 1 Ly Coca-Cola tươi mát',
      en: '1 Pc Crispy Fried Chicken + 1 Medium Fries + 1 Regular Coke',
      ko: '크리스피 치킨 1조각 + 감자튀김 중 + 콜라'
    },
    price: 65000,
    imageUrl: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80',
    isSpicy: false,
    isCombo: true,
    inStock: true,
    calories: 620
  },
  {
    id: 'prod_combo_2',
    publicId: 'prd_combo_2_pub',
    categoryId: 'cat_combo',
    code: 'CB02',
    name: {
      vi: 'Combo Gà Rán & Mì Ý Sốt Bò Bằm',
      en: 'Chickenjoy & Jolly Spaghetti Combo',
      ko: '치킨 & 스파게티 콤보'
    },
    description: {
      vi: '1 Miếng gà rán giòn rụm kết hợp mì Ý sốt bò bằm đậm đà chuẩn vị Jollibee + 1 Nước ngọt',
      en: '1 Pc Crispy Fried Chicken + Jolly Beef Spaghetti + 1 Soft Drink',
      ko: '치킨 1조각 + 볼로네제 스파게티 + 음료 1잔'
    },
    price: 89000,
    imageUrl: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
    isSpicy: false,
    isCombo: true,
    inStock: true,
    calories: 850
  },
  {
    id: 'prod_combo_family',
    publicId: 'prd_combo_family_pub',
    categoryId: 'cat_combo',
    code: 'CB03',
    name: {
      vi: 'Combo Gia Đình Vui Vẻ (4-5 người)',
      en: 'Family Joy Bucket Combo',
      ko: '패밀리 조이 버킷 콤보'
    },
    description: {
      vi: '6 Miếng gà rán vàng ươm + 2 Phần mì Ý + 2 Khoai tây chiên lớn + 4 Ly nước mát lạnh',
      en: '6 Pcs Crispy Chicken Bucket + 2 Jolly Spaghetti + 2 Large Fries + 4 Drinks',
      ko: '치킨 6조각 버킷 + 스파게티 2개 + 감자튀김 2개 + 음료 4잔'
    },
    price: 289000,
    imageUrl: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=800&q=80',
    isSpicy: false,
    isCombo: true,
    inStock: true,
    calories: 2100
  },

  // Chicken
  {
    id: 'prod_chk_1pc',
    publicId: 'prd_chk_1pc_pub',
    categoryId: 'cat_chicken',
    code: 'CK01',
    name: {
      vi: '1 Miếng Gà Rán Giòn Cay / Không Cay',
      en: '1 Pc Crispy Chicken (Spicy/Regular)',
      ko: '크리스피 치킨 1조각 (매운맛/오리지널)'
    },
    description: {
      vi: 'Gà tươi ướp gia vị đậm đà bên trong, phủ lớp bột vàng giòn rụm bên ngoài chấm sốt đặc trưng',
      en: 'Fresh chicken hand-breaded and pressure-cooked to golden crispy perfection',
      ko: '속은 촉촉 겉은 바삭한 시그니처 크리스피 치킨'
    },
    price: 36000,
    imageUrl: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80',
    isSpicy: true,
    isCombo: false,
    inStock: true,
    calories: 340
  },
  {
    id: 'prod_chk_2pc',
    publicId: 'prd_chk_2pc_pub',
    categoryId: 'cat_chicken',
    code: 'CK02',
    name: {
      vi: '2 Miếng Gà Rán Giòn Rụm Kèm Sốt Gravy',
      en: '2 Pcs Crispy Chicken with Gravy',
      ko: '크리스피 치킨 2조각 & 그레이비 소스'
    },
    description: {
      vi: '2 Miếng gà nóng hổi, thơm nức mũi ăn cùng sốt nước thịt Gravy béo ngậy hảo hạng',
      en: '2 Pcs hot crispy chicken served with rich signature gravy',
      ko: '바삭한 치킨 2조각과 시그니처 그레이비 소스'
    },
    price: 70000,
    imageUrl: 'https://images.unsplash.com/photo-1527477321055-43615b62e739?auto=format&fit=crop&w=800&q=80',
    isSpicy: false,
    isCombo: false,
    inStock: true,
    calories: 680
  },
  {
    id: 'prod_chk_bucket',
    publicId: 'prd_chk_bucket_pub',
    categoryId: 'cat_chicken',
    code: 'CK03',
    name: {
      vi: 'Xô Gà 6 Miếng Giòn Tan Hoan Ca',
      en: '6 Pcs Chickenjoy Bucket',
      ko: '치킨 6조각 버킷'
    },
    description: {
      vi: 'Xô 6 miếng gà rán thơm lừng, da giòn rụm, thịt mềm mọng nước - Thích hợp tiệc tùng',
      en: 'Bucket of 6 pcs crispy golden chicken for sharing with friends and family',
      ko: '친구, 가족과 함께 즐기는 6조각 치킨 버킷'
    },
    price: 199000,
    imageUrl: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=800&q=80',
    isSpicy: false,
    isCombo: false,
    inStock: true,
    calories: 1950
  },
  {
    id: 'prod_chk_tenders',
    publicId: 'prd_chk_tenders_pub',
    categoryId: 'cat_chicken',
    code: 'CK04',
    name: {
      vi: 'Gà Không Xương Tẩm Bột Chiên Cay (4 miếng)',
      en: 'Spicy Boneless Chicken Tenders (4 pcs)',
      ko: '매콤 순살 치킨 텐더 (4개)'
    },
    description: {
      vi: 'Thịt ức gà mềm ngọt không xương phủ bột chiên xù cay tê vị ớt đỏ hấp dẫn',
      en: 'Crispy boneless chicken breast strips dusted with savory spicy kick',
      ko: '부드러운 닭가슴살 순살 치킨 텐더'
    },
    price: 45000,
    imageUrl: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80',
    isSpicy: true,
    isCombo: false,
    inStock: true,
    calories: 380
  },

  // Burger & Pasta
  {
    id: 'prod_pasta_beef',
    publicId: 'prd_pasta_beef_pub',
    categoryId: 'cat_burger_pasta',
    code: 'BP01',
    name: {
      vi: 'Mì Ý Sốt Bò Bằm Jollibee Thơm Lừng',
      en: 'Classic Jolly Spaghetti with Hotdog',
      ko: '시그니처 볼로네제 핫도그 스파게티'
    },
    description: {
      vi: 'Sốt bò bằm vị ngọt đặc trưng phong cách Philippines, phủ phô mai bào béo ngậy và xúc xích đỏ',
      en: 'Signature sweet-style bolognese sauce topped with sliced hotdogs and grated cheese',
      ko: '달콤한 볼로네제 소스, 슬라이스 핫도그와 체다 치즈 토핑'
    },
    price: 42000,
    imageUrl: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
    isSpicy: false,
    isCombo: false,
    inStock: true,
    calories: 490
  },
  {
    id: 'prod_burger_champ',
    publicId: 'prd_burger_champ_pub',
    categoryId: 'cat_burger_pasta',
    code: 'BP02',
    name: {
      vi: 'Burger Bò Phô Mai Thượng Hạng',
      en: 'Jolly Cheesy Beef Burger',
      ko: '졸리 치즈 비프 버거'
    },
    description: {
      vi: 'Bánh mì mè nướng thơm, kẹp thịt bò nướng mọng nước, phô mai cheddar tan chảy và xà lách tươi',
      en: 'Grilled beef patty, melted cheddar cheese, fresh lettuce, and savory special sauce',
      ko: '그릴드 비프 패티, 멜팅 체다 치즈, 신선한 양상추 버거'
    },
    price: 48000,
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    isSpicy: false,
    isCombo: false,
    inStock: true,
    calories: 530
  },
  {
    id: 'prod_burger_chicken',
    publicId: 'prd_burger_chicken_pub',
    categoryId: 'cat_burger_pasta',
    code: 'BP03',
    name: {
      vi: 'Burger Gà Ròn Cay Mayonnaise',
      en: 'Crispy Spicy Chicken Burger',
      ko: '크리스피 스파이시 치킨 버거'
    },
    description: {
      vi: 'Phi lê gà chiên xù giòn tan, sốt mayonnaise béo bùi và tương ớt cay nồng trong bánh bun mềm mịn',
      en: 'Crunchy fried chicken fillet coated in spicy glaze with creamy mayo in sesame bun',
      ko: '바삭한 매콤 치킨 패티와 고소한 마요네즈 버거'
    },
    price: 45000,
    imageUrl: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=800&q=80',
    isSpicy: true,
    isCombo: false,
    inStock: true,
    calories: 510
  },

  // Rice Meals
  {
    id: 'prod_rice_chk',
    publicId: 'prd_rice_chk_pub',
    categoryId: 'cat_rice',
    code: 'RC01',
    name: {
      vi: 'Cơm Gà Rán Giòn & Sốt Gravy Đậm Đà',
      en: 'Crispy Chicken Rice Bowl with Gravy',
      ko: '크리스피 치킨 덮밥 & 그레이비'
    },
    description: {
      vi: '1 Miếng gà giòn ăn kèm cơm trắng dẻo thơm, rau củ chua ngọt và sốt nước thịt thơm phức',
      en: '1 Pc crunchy chicken served with steamed jasmine rice, pickles and signature gravy',
      ko: '갓 지은 밥과 바삭한 치킨, 특제 그레이비 소스 세트'
    },
    price: 45000,
    imageUrl: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
    isSpicy: false,
    isCombo: false,
    inStock: true,
    calories: 610
  },
  {
    id: 'prod_rice_tenders',
    publicId: 'prd_rice_tenders_pub',
    categoryId: 'cat_rice',
    code: 'RC02',
    name: {
      vi: 'Cơm Gà Cay Không Xương Sốt Teriyaki',
      en: 'Spicy Tender Chicken Rice with Teriyaki',
      ko: '스파이시 텐더 치킨 데리야끼 라이스'
    },
    description: {
      vi: 'Gà không xương cay giòn rưới đẫm sốt teriyaki Nhật Bản rắc mè rang thơm lừng',
      en: 'Crispy tender chicken glazed with rich sweet teriyaki sauce over hot rice',
      ko: '매콤한 순살 치킨과 달콤 짭조름 데리야끼 소스 덮밥'
    },
    price: 49000,
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    isSpicy: true,
    isCombo: false,
    inStock: true,
    calories: 580
  },

  // Sides & Dessert
  {
    id: 'prod_fries_m',
    publicId: 'prd_fries_m_pub',
    categoryId: 'cat_sides_dessert',
    code: 'SD01',
    name: {
      vi: 'Khoai Tây Chiên Vàng Giòn (Cỡ Vừa)',
      en: 'Golden French Fries (Medium)',
      ko: '골든 프렌치 프라이 (M)'
    },
    description: {
      vi: 'Khoai tây cắt que nhập khẩu chiên vàng giòn rụm rắc chút muối tinh khiết',
      en: 'Classic golden crinkle/straight-cut fries lightly salted',
      ko: '바삭하고 짭조름한 골든 감자튀김'
    },
    price: 22000,
    imageUrl: 'https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=800&q=80',
    isSpicy: false,
    isCombo: false,
    inStock: true,
    calories: 310
  },
  {
    id: 'prod_pie_peach',
    publicId: 'prd_pie_peach_pub',
    categoryId: 'cat_sides_dessert',
    code: 'SD02',
    name: {
      vi: 'Bánh Pie Đào & Xoài Nóng Giòn',
      en: 'Peach Mango Pie',
      ko: '피치 망고 파이'
    },
    description: {
      vi: 'Vỏ bánh xếp ngàn lớp chiên giòn rụm bọc nhân mứt xoài và đào thơm ngọt nghi ngút khói',
      en: 'Crispy flaky crust pastry filled with luscious sweet real peach and mango chunks',
      ko: '바삭한 페이스트리 속 달콤한 복숭아와 망고 과육 파이'
    },
    price: 25000,
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    isSpicy: false,
    isCombo: false,
    inStock: true,
    calories: 260
  },
  {
    id: 'prod_drink_coke',
    publicId: 'prd_drink_coke_pub',
    categoryId: 'cat_sides_dessert',
    code: 'SD03',
    name: {
      vi: 'Coca-Cola Mát Lạnh Sảng Khoái',
      en: 'Coca-Cola Zero / Regular (Glass)',
      ko: '시원한 코카콜라'
    },
    description: {
      vi: 'Ly Coca-Cola ướp lạnh có đá đập xua tan mọi cơn khát',
      en: 'Chilled ice-cold Coca-Cola fountain drink',
      ko: '갈증을 날려주는 시원한 탄산음료 코카콜라'
    },
    price: 18000,
    imageUrl: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=800&q=80',
    isSpicy: false,
    isCombo: false,
    inStock: true,
    calories: 140
  },
  {
    id: 'prod_chk_yangnyeom',
    publicId: 'prd_chk_yangnyeom_pub',
    categoryId: 'cat_chicken',
    code: 'CK05',
    name: {
      vi: 'Gà Rán Sốt Cay Yangnyeom Hàn Quốc (2 Miếng)',
      en: 'Yangnyeom Korean Sweet & Spicy Chicken (2 Pcs)',
      ko: '양념 치킨 2조각'
    },
    description: {
      vi: 'Gà giòn rụm áo đẫm nước sốt tương đỏ Yangnyeom chua ngọt cay tê đậm đà',
      en: 'Crispy fried chicken drenched in rich Korean sweet, savory and spicy Yangnyeom glaze',
      ko: '매콤달콤한 비법 양념 소스를 듬뿍 바른 바삭한 치킨'
    },
    price: 75000,
    imageUrl: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=800&q=80',
    isSpicy: true,
    isCombo: false,
    inStock: true,
    calories: 710
  },
  {
    id: 'prod_chk_cheese_snow',
    publicId: 'prd_chk_cheese_snow_pub',
    categoryId: 'cat_chicken',
    code: 'CK06',
    name: {
      vi: 'Gà Rán Lắc Phô Mai Tuyết Vàng (2 Miếng)',
      en: 'Snow Cheese Sprinkled Fried Chicken (2 Pcs)',
      ko: '스노우 치즈 치킨 2조각'
    },
    description: {
      vi: 'Lớp phô mai tuyết Cheddar ngọt béo rắc đều lên từng thớ gà giòn nóng hổi',
      en: 'Crunchy golden chicken generously dusted with sweet savory Cheddar cheese snow powder',
      ko: '고소하고 달콤한 치즈 시즈닝이 듬뿍 뿌려진 치킨'
    },
    price: 72000,
    imageUrl: 'https://images.unsplash.com/photo-1527477321055-43615b62e739?auto=format&fit=crop&w=800&q=80',
    isSpicy: false,
    isCombo: false,
    inStock: true,
    calories: 690
  },
  {
    id: 'prod_combo_duo',
    publicId: 'prd_combo_duo_pub',
    categoryId: 'cat_combo',
    code: 'CB04',
    name: {
      vi: 'Combo Đôi Bạn Cùng Vui (2 Người)',
      en: 'Joyful Duo Feast Combo',
      ko: '조이풀 듀오 세트 (2인)'
    },
    description: {
      vi: '2 Miếng gà giòn tan + 1 Đĩa mì Ý bò bằm lớn + 1 Khoai tây lắc + 2 Ly nước ngọt mát lạnh',
      en: '2 Pcs Crispy Chicken + 1 Large Jolly Spaghetti + 1 Shake Fries + 2 Cold Drinks',
      ko: '치킨 2조각 + 라지 스파게티 + 쉐이킹 감자튀김 + 음료 2잔'
    },
    price: 149000,
    imageUrl: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80',
    isSpicy: false,
    isCombo: true,
    inStock: true,
    calories: 1350
  },
  {
    id: 'prod_combo_party',
    publicId: 'prd_combo_party_pub',
    categoryId: 'cat_combo',
    code: 'CB05',
    name: {
      vi: 'Combo Đại Tiệc Giòn Tan (5-6 Người)',
      en: 'Mega Party Crispy Feast Combo',
      ko: '메가 파티 바삭 세트 (5-6인)'
    },
    description: {
      vi: '8 Miếng gà rán nóng hổi + 3 Mì Ý sốt bò + 3 Khoai tây vừa + 6 Bánh Pie Đào + 6 Nước ngọt',
      en: '8 Pcs Crispy Chicken Bucket + 3 Jolly Spaghetti + 3 Medium Fries + 6 Peach Pies + 6 Drinks',
      ko: '치킨 8조각 버킷 + 스파게티 3개 + 감자튀김 3개 + 파이 6개 + 음료 6잔'
    },
    price: 389000,
    imageUrl: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80',
    isSpicy: false,
    isCombo: true,
    inStock: true,
    calories: 3200
  },
  {
    id: 'prod_burger_double',
    publicId: 'prd_burger_double_pub',
    categoryId: 'cat_burger',
    code: 'BG03',
    name: {
      vi: 'Burger Gà Giòn Đôi Phô Mai Lõi',
      en: 'Double Crispy Chicken Melt Burger',
      ko: '더블 크리스피 치킨 멜트 버거'
    },
    description: {
      vi: '2 Miếng phi-lê gà giòn kẹp sốt phô mai tan chảy, rau xà lách tươi và sốt tiêu đen',
      en: 'Double crispy chicken patties with gooey cheddar cheese melt, lettuce & black pepper mayo',
      ko: '더블 치킨 패티와 멜팅 치즈, 신선한 양상추의 환상적인 조화'
    },
    price: 69000,
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
    isSpicy: false,
    isCombo: false,
    inStock: true,
    calories: 680
  },
  {
    id: 'prod_side_cheese_balls',
    publicId: 'prd_side_cheese_balls_pub',
    categoryId: 'cat_sides_dessert',
    code: 'SD04',
    name: {
      vi: 'Phô Mai Que Chiên Giòn Kéo Sợi (4 Que)',
      en: 'Golden Mozzarella Cheese Sticks (4 Pcs)',
      ko: '모짜렐라 치즈스틱 4조각'
    },
    description: {
      vi: 'Phô mai Mozzarella nguyên khối bọc bột xù chiên vàng, kéo sợi béo ngậy',
      en: 'Crispy breaded mozzarella cheese sticks with stringy melted cheese center',
      ko: '바삭한 튀김옷 속에 쭉 늘어나는 100% 모짜렐라 자연치즈'
    },
    price: 39000,
    imageUrl: 'https://images.unsplash.com/photo-1548340748-6d2b7d7da280?auto=format&fit=crop&w=800&q=80',
    isSpicy: false,
    isCombo: false,
    inStock: true,
    calories: 380
  },
  {
    id: 'prod_drink_peach_tea',
    publicId: 'prd_drink_peach_tea_pub',
    categoryId: 'cat_sides_dessert',
    code: 'SD05',
    name: {
      vi: 'Trà Đào Cam Sả Tươi Mát',
      en: 'Fresh Peach Orange Lemongrass Tea',
      ko: '상큼한 피치 오렌지 레몬그라스 티'
    },
    description: {
      vi: 'Trà hoa vàng thanh mát kết hợp lát đào vàng giòn sần sật và hương cam sả ngát thơm',
      en: 'Refreshing brewed tea infused with crunchy peach slices, citrus orange and fragrant lemongrass',
      ko: '아삭한 황도 복숭아 슬라이스와 상큼한 오렌지가 어우러진 시원한 티'
    },
    price: 29000,
    imageUrl: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80',
    isSpicy: false,
    isCombo: false,
    inStock: true,
    calories: 120
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord_1001',
    publicId: 'ord_pub_20261121_001',
    orderNumber: 'JB-20261121-001',
    orderType: 'DELIVERY',
    userId: 1,
    userPublicId: 'usr_an_nguyen_98',
    customerName: 'Nguyễn Văn An',
    customerPhone: '0912 345 678',
    deliveryAddress: 'Toà nhà Landmark 81, 720A Điện Biên Phủ, P.22, Bình Thạnh, TP.HCM',
    customerNote: 'Giao lên sảnh lễ tân tầng 1 giúp mình nhé, lấy nhiều tương ớt',
    items: [
      {
        id: 'item_1',
        productId: 'prod_combo_family',
        productPublicId: 'prd_combo_family_pub',
        productName: {
          vi: 'Combo Gia Đình Vui Vẻ (4-5 người)',
          en: 'Family Joy Bucket Combo',
          ko: '패밀리 조이 버킷 콤보'
        },
        unitPrice: 289000,
        quantity: 1,
        customizationNote: 'Gà cay 3 miếng + 3 miếng không cay',
        totalPrice: 289000
      },
      {
        id: 'item_2',
        productId: 'prod_pie_peach',
        productPublicId: 'prd_pie_peach_pub',
        productName: {
          vi: 'Bánh Pie Đào & Xoài Nóng Giòn',
          en: 'Peach Mango Pie',
          ko: '피치 망고 파이'
        },
        unitPrice: 25000,
        quantity: 2,
        customizationNote: 'Bánh nóng hổi',
        totalPrice: 50000
      }
    ],
    subtotal: 339000,
    tax: 27120,
    deliveryFee: 15000,
    discount: 40000,
    voucherCode: 'WELCOME20',
    voucherDiscount: 40000,
    pointsUsed: 0,
    pointsDiscount: 0,
    pointsEarned: 16950,
    totalAmount: 341120,
    status: 'DELIVERING',
    paymentMethod: 'QR_TRANSFER',
    paymentStatus: 'PAID',
    cashierName: 'Hệ thống Online',
    createdAt: '2026-11-21T21:40:00.000Z',
    updatedAt: '2026-11-21T22:10:00.000Z'
  },
  {
    id: 'ord_1002',
    publicId: 'ord_pub_20261121_002',
    orderNumber: 'POS-20261121-002',
    orderType: 'DINE_IN',
    customerName: 'Bàn số 04 (Khách lẻ)',
    customerPhone: '',
    items: [
      {
        id: 'item_3',
        productId: 'prod_combo_2',
        productPublicId: 'prd_combo_2_pub',
        productName: {
          vi: 'Combo Gà Rán & Mì Ý Sốt Bò Bằm',
          en: 'Chickenjoy & Jolly Spaghetti Combo',
          ko: '치킨 & 스파게티 콤보'
        },
        unitPrice: 89000,
        quantity: 2,
        customizationNote: '1 Gà cay, 1 Gà không cay, Coke ít đá',
        totalPrice: 178000
      }
    ],
    subtotal: 178000,
    tax: 14240,
    deliveryFee: 0,
    discount: 0,
    voucherDiscount: 0,
    pointsUsed: 0,
    pointsDiscount: 0,
    pointsEarned: 8900,
    totalAmount: 192240,
    status: 'COMPLETED',
    paymentMethod: 'CASH',
    paymentStatus: 'PAID',
    cashierName: 'Nguyễn Mai Linh (Quầy 01)',
    createdAt: '2026-11-21T22:15:00.000Z',
    updatedAt: '2026-11-21T22:25:00.000Z'
  }
];

export const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'exp_mock_001',
    title: 'Nhập thịt gà tươi CP (35kg) & bột chiên giòn',
    category: 'INGREDIENTS',
    expenseType: 'PURCHASE',
    amount: 2450000,
    vendor: 'CP Foods Việt Nam',
    paymentMethod: 'BANK_TRANSFER',
    referenceCode: 'HD-CP-261201',
    expenseDate: '2026-11-20',
    note: 'Đơn nhập nguyên liệu định kỳ tuần',
    createdBy: 'Kế toán trưởng'
  },
  {
    id: 'exp_mock_002',
    title: 'Nhập dầu ăn công nghiệp & tương ớt gói',
    category: 'INGREDIENTS',
    expenseType: 'PURCHASE',
    amount: 980000,
    vendor: 'Tường An Distributor',
    paymentMethod: 'QR_TRANSFER',
    referenceCode: 'HD-TA-261204',
    expenseDate: '2026-11-21',
    note: 'Dầu chiên bếp chính + 10 thùng tương',
    createdBy: 'Kế toán trưởng'
  },
  {
    id: 'exp_mock_003',
    title: 'Hộp giấy đựng gà rán & túi kraft in logo',
    category: 'PACKAGING',
    expenseType: 'PURCHASE',
    amount: 620000,
    vendor: 'Bao Bì Xanh Sài Gòn',
    paymentMethod: 'CASH',
    referenceCode: 'HD-BB-261205',
    expenseDate: '2026-11-21',
    note: '2.000 hộp + túi mang về',
    createdBy: 'Thu ngân Q1'
  },
  {
    id: 'exp_mock_004',
    title: 'Tiền điện & gas hệ thống bếp chiên',
    category: 'UTILITIES',
    expenseType: 'OPERATING',
    amount: 1350000,
    vendor: 'EVN HCMC & PetroGas',
    paymentMethod: 'BANK_TRANSFER',
    referenceCode: 'EVN-112026',
    expenseDate: '2026-11-21',
    note: 'Thanh toán định kỳ',
    createdBy: 'Kế toán trưởng'
  }
];
