package com.systemgarcom.backend.repository;

import com.systemgarcom.backend.model.Product;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByTenantIdOrderByIdDesc(String tenantId);
    List<Product> findByTenantIdAndActiveTrueOrderByIdDesc(String tenantId);
    List<Product> findByTenantIdAndCategoryAndActiveTrueOrderByIdDesc(String tenantId, String category);
}
