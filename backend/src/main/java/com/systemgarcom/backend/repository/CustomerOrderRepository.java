package com.systemgarcom.backend.repository;

import com.systemgarcom.backend.model.CustomerOrder;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrder, Long> {
    List<CustomerOrder> findByTenantIdOrderByCreatedAtDesc(String tenantId);
}
