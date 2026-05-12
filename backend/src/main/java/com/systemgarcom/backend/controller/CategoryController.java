package com.systemgarcom.backend.controller;

import com.systemgarcom.backend.model.Category;
import com.systemgarcom.backend.repository.CategoryRepository;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {
    private final CategoryRepository categoryRepository;

    public CategoryController(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @GetMapping
    public List<Category> list() {
        return categoryRepository.findByTenantIdOrderBySortOrderAsc("default");
    }

    @PostMapping
    public Category create(@Valid @RequestBody Category category) {
        category.setTenantId("default");
        return categoryRepository.save(category);
    }

    @PutMapping("/{id}")
    public Category update(@PathVariable String id, @Valid @RequestBody Category category) {
        category.setId(id);
        category.setTenantId("default");
        return categoryRepository.save(category);
    }
}
