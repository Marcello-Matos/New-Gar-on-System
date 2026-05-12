package com.systemgarcom.backend.controller;

import jakarta.validation.constraints.NotBlank;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Value("${app.admin.username}")
    private String adminUsername;

    @Value("${app.admin.password}")
    private String adminPassword;

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody LoginRequest request) {
        boolean authenticated = adminUsername.equals(request.username()) && adminPassword.equals(request.password());
        return Map.of(
                "authenticated", authenticated,
                "role", authenticated ? "ADMIN" : "NONE",
                "tenantId", "default"
        );
    }

    public record LoginRequest(@NotBlank String username, @NotBlank String password) {}
}
