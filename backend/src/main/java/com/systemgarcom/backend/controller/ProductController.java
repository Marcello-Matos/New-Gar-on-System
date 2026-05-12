package com.systemgarcom.backend.controller;

import com.systemgarcom.backend.model.Product;
import com.systemgarcom.backend.repository.ProductRepository;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/products")
public class ProductController {
    private final ProductRepository productRepository;

    public ProductController(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @GetMapping
    public List<Product> list() {
        return productRepository.findByTenantIdOrderByIdDesc("default");
    }

    @GetMapping("/public")
    public List<Product> publicList() {
        return productRepository.findByTenantIdAndActiveTrueOrderByIdDesc("default");
    }

    @GetMapping("/public/category/{category}")
    public List<Product> publicByCategory(@PathVariable String category) {
        return productRepository.findByTenantIdAndCategoryAndActiveTrueOrderByIdDesc("default", category);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Product create(@Valid @RequestBody Product product) {
        product.setId(null);
        product.setTenantId("default");
        return productRepository.save(product);
    }

    @PutMapping("/{id}")
    public Product update(@PathVariable Long id, @Valid @RequestBody Product product) {
        if (!productRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Produto não encontrado");
        }
        product.setId(id);
        product.setTenantId("default");
        return productRepository.save(product);
    }

    @PatchMapping("/{id}/toggle-active")
    public Product toggleActive(@PathVariable Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Produto não encontrado"));
        product.setActive(!product.isActive());
        return productRepository.save(product);
    }

    @PostMapping("/{id}/duplicate")
    @ResponseStatus(HttpStatus.CREATED)
    public Product duplicate(@PathVariable Long id) {
        Product original = productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Produto não encontrado"));
        Product copy = new Product();
        copy.setTenantId(original.getTenantId());
        copy.setCategory(original.getCategory());
        copy.setName(original.getName() + " cópia");
        copy.setDescription(original.getDescription());
        copy.setImage(original.getImage());
        copy.setPrice(original.getPrice());
        copy.setOldPrice(original.getOldPrice());
        copy.setPromo(original.isPromo());
        copy.setBest(original.isBest());
        copy.setActive(original.isActive());
        copy.setSizes(original.getSizes());
        copy.setExtras(original.getExtras());
        return productRepository.save(copy);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        productRepository.deleteById(id);
    }
}
