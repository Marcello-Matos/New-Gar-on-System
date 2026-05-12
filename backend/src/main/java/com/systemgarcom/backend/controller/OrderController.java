package com.systemgarcom.backend.controller;

import com.systemgarcom.backend.model.CustomerOrder;
import com.systemgarcom.backend.model.OrderItem;
import com.systemgarcom.backend.model.OrderStatus;
import com.systemgarcom.backend.repository.CustomerOrderRepository;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final CustomerOrderRepository orderRepository;

    public OrderController(CustomerOrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @GetMapping
    public List<CustomerOrder> list() {
        return orderRepository.findByTenantIdOrderByCreatedAtDesc("default");
    }

    @GetMapping("/{id}")
    public CustomerOrder get(@PathVariable Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pedido não encontrado"));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CustomerOrder create(@Valid @RequestBody CustomerOrder order) {
        order.setId(null);
        order.setTenantId("default");
        order.setStatus(OrderStatus.NOVO);
        BigDecimal subtotal = BigDecimal.ZERO;
        for (OrderItem item : order.getItems()) {
            item.setOrder(order);
            BigDecimal quantity = BigDecimal.valueOf(Math.max(1, item.getQuantity()));
            BigDecimal itemTotal = item.getUnitPrice().multiply(quantity);
            item.setTotal(itemTotal);
            subtotal = subtotal.add(itemTotal);
        }
        order.setSubtotal(subtotal);
        BigDecimal discount = order.getDiscount() == null ? BigDecimal.ZERO : order.getDiscount();
        BigDecimal deliveryFee = order.getDeliveryFee() == null ? BigDecimal.ZERO : order.getDeliveryFee();
        order.setTotal(subtotal.subtract(discount).add(deliveryFee));
        return orderRepository.save(order);
    }

    @PutMapping("/{id}/status")
    public CustomerOrder updateStatus(@PathVariable Long id, @RequestBody StatusRequest request) {
        CustomerOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pedido não encontrado"));
        order.setStatus(request.status());
        return orderRepository.save(order);
    }

    public record StatusRequest(OrderStatus status) {}
}
