package com.systemgarcom.backend.config;

import com.systemgarcom.backend.model.Category;
import com.systemgarcom.backend.model.Product;
import com.systemgarcom.backend.repository.CategoryRepository;
import com.systemgarcom.backend.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataSeeder {
    @Bean
    CommandLineRunner seedData(CategoryRepository categoryRepository, ProductRepository productRepository) {
        return args -> {
            if (categoryRepository.count() == 0) {
                categoryRepository.save(category("almoco", "Almoço", "🍛", "#16a34a", 1));
                categoryRepository.save(category("jantar", "Jantar", "🍽️", "#7c3aed", 2));
                categoryRepository.save(category("lanches", "Lanches", "🍔", "#ff6b35", 3));
                categoryRepository.save(category("combos", "Combos", "🍟", "#f59e0b", 4));
                categoryRepository.save(category("bebidas", "Bebidas", "🥤", "#06b6d4", 5));
                categoryRepository.save(category("sobremesas", "Sobremesas", "🍰", "#ec4899", 6));
            }
            if (productRepository.count() == 0) {
                productRepository.save(product("almoco", "Prato Executivo", "Arroz, feijão, bife acebolado, batata frita e salada fresca.", "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80", "34.90", List.of("Individual", "Grande"), List.of("Ovo frito", "Feijão extra", "Batata extra")));
                productRepository.save(product("jantar", "Massa Especial", "Massa artesanal com molho da casa, queijo e manjericão.", "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=80", "44.90", List.of("Penne", "Fettuccine", "Espaguete"), List.of("Frango", "Bacon", "Queijo extra")));
                productRepository.save(product("lanches", "Smash Supremo", "Blend artesanal, cheddar duplo, cebola caramelizada e molho especial.", "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80", "32.90", List.of("Simples", "Duplo", "Triplo"), List.of("Bacon", "Cheddar", "Ovo")));
                productRepository.save(product("bebidas", "Limonada da Casa", "Limão siciliano, hortelã e gelo premium.", "https://images.unsplash.com/photo-1523371054106-bbf80586c38c?auto=format&fit=crop&w=900&q=80", "12.90", List.of("300ml", "500ml", "1L"), List.of("Sem açúcar", "Gelo extra")));
            }
        };
    }

    private Category category(String id, String name, String icon, String color, int sortOrder) {
        Category category = new Category();
        category.setId(id);
        category.setName(name);
        category.setIcon(icon);
        category.setColor(color);
        category.setSortOrder(sortOrder);
        category.setTenantId("default");
        return category;
    }

    private Product product(String category, String name, String description, String image, String price, List<String> sizes, List<String> extras) {
        Product product = new Product();
        product.setCategory(category);
        product.setName(name);
        product.setDescription(description);
        product.setImage(image);
        product.setPrice(new BigDecimal(price));
        product.setSizes(sizes);
        product.setExtras(extras);
        product.setActive(true);
        product.setTenantId("default");
        return product;
    }
}
