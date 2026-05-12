package com.systemgarcom.backend.repository;

import com.systemgarcom.backend.model.Category;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<Category, String> {
    List<Category> findByTenantIdOrderBySortOrderAsc(String tenantId);
}
