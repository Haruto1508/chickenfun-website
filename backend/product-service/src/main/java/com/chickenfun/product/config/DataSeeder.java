package com.chickenfun.product.config;

import com.chickenfun.product.entity.Category;
import com.chickenfun.product.entity.Product;
import com.chickenfun.product.repository.CategoryRepository;
import com.chickenfun.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    @Value("${app.mock-data.enabled}")
    private boolean mockDataEnabled;

    @Override
    public void run(String... args) {
        if (!mockDataEnabled) {
            log.info("Mock data seeding is disabled via app.mock-data.enabled = false");
            return;
        }

        if (categoryRepository.count() > 0) {
            log.info("Categories already exist in PostgreSQL. Skipping seed.");
            return;
        }

        log.info("Seeding initial Jollibee-inspired fried chicken catalog into PostgreSQL...");

        Category cCombo = Category.builder()
                .id("cat_combo").code("COMBO")
                .nameVi("Combo Tiết Kiệm").nameEn("Value Combos").nameKo("세트 메뉴")
                .icon("Utensils").sortOrder(1).isActive(true).build();

        Category cChicken = Category.builder()
                .id("cat_chicken").code("CHICKEN")
                .nameVi("Gà Rán Giòn Vui Vẻ").nameEn("Crispy Chickenjoy").nameKo("크리스피 치킨")
                .icon("Flame").sortOrder(2).isActive(true).build();

        Category cBurgerPasta = Category.builder()
                .id("cat_burger_pasta").code("BURGER_PASTA")
                .nameVi("Burger & Mì Ý Sốt Bò").nameEn("Burgers & Jolly Spaghetti").nameKo("버거 & 스파게티")
                .icon("Sandwich").sortOrder(3).isActive(true).build();

        Category cRice = Category.builder()
                .id("cat_rice").code("RICE")
                .nameVi("Cơm Gà Giòn Đậm Vị").nameEn("Chicken Rice Meals").nameKo("치킨 라이스")
                .icon("Soup").sortOrder(4).isActive(true).build();

        Category cSides = Category.builder()
                .id("cat_sides_dessert").code("SIDES_DESSERT")
                .nameVi("Tráng Miệng & Thức Uống").nameEn("Sides & Peach Drinks").nameKo("디저트 & 음료")
                .icon("CupSoda").sortOrder(5).isActive(true).build();

        categoryRepository.saveAll(List.of(cCombo, cChicken, cBurgerPasta, cRice, cSides));

        Product p1 = Product.builder()
                .id("prod_chk_1pc").categoryId("cat_chicken").code("CK01")
                .nameVi("1 Miếng Gà Rán Giòn Cay / Không Cay").nameEn("1 Pc Crispy Chicken (Spicy/Regular)").nameKo("크리스피 치킨 1조각 (매운맛/오리지널)")
                .descriptionVi("Gà tươi ướp gia vị đậm đà bên trong, phủ lớp bột vàng giòn rụm bên ngoài chấm sốt đặc trưng")
                .descriptionEn("Fresh chicken hand-breaded and pressure-cooked to golden crispy perfection")
                .descriptionKo("속은 촉촉 겉은 바삭한 시그니처 크리스피 치킨")
                .price(BigDecimal.valueOf(36000))
                .imageUrl("https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80")
                .isSpicy(true).isCombo(false).inStock(true).calories(340).build();

        Product p2 = Product.builder()
                .id("prod_combo_2").categoryId("cat_combo").code("CB02")
                .nameVi("Combo Gà Rán & Mì Ý Sốt Bò Bằm").nameEn("Chickenjoy & Jolly Spaghetti Combo").nameKo("치킨 & 스파게티 콤보")
                .descriptionVi("1 Miếng gà rán giòn rụm kết hợp mì Ý sốt bò bằm đậm đà chuẩn vị Jollibee + 1 Nước ngọt")
                .descriptionEn("1 Pc Crispy Fried Chicken + Jolly Beef Spaghetti + 1 Soft Drink")
                .descriptionKo("치킨 1조각 + 볼로네제 스파게티 + 음료 1잔")
                .price(BigDecimal.valueOf(89000))
                .imageUrl("https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80")
                .isSpicy(false).isCombo(true).inStock(true).calories(850).build();

        Product p3 = Product.builder()
                .id("prod_chk_bucket").categoryId("cat_chicken").code("CK03")
                .nameVi("Xô Gà 6 Miếng Giòn Tan Hoan Ca").nameEn("6 Pcs Chickenjoy Bucket").nameKo("치킨 6조각 버킷")
                .descriptionVi("Xô 6 miếng gà rán thơm lừng, da giòn rụm, thịt mềm mọng nước - Thích hợp tiệc tùng bạn bè")
                .descriptionEn("Bucket of 6 pcs crispy golden chicken for sharing with friends and family")
                .descriptionKo("친구, 가족과 함께 즐기는 6조각 치킨 버킷")
                .price(BigDecimal.valueOf(199000))
                .imageUrl("https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=800&q=80")
                .isSpicy(false).isCombo(false).inStock(true).calories(1950).build();

        productRepository.saveAll(List.of(p1, p2, p3));
        log.info("Database seeding finished successfully.");
    }
}
