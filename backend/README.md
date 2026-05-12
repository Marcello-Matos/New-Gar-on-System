# Backend Java - System Garcom

Backend Spring Boot para o frontend do restaurante SaaS.

## Porta

```text
8088
```

## Rodar

```bash
mvn spring-boot:run
```

## Login admin

```text
Usuário: admin
Senha: admin123
```

Endpoint:

```http
POST http://localhost:8088/api/auth/login
```

Body:

```json
{
  "username": "admin",
  "password": "admin123"
}
```

## Principais endpoints

### Categorias

```http
GET  /api/categories
POST /api/categories
PUT  /api/categories/{id}
```

### Produtos

```http
GET    /api/products
GET    /api/products/public
GET    /api/products/public/category/{category}
POST   /api/products
PUT    /api/products/{id}
PATCH  /api/products/{id}/toggle-active
POST   /api/products/{id}/duplicate
DELETE /api/products/{id}
```

### Pedidos

```http
GET  /api/orders
GET  /api/orders/{id}
POST /api/orders
PUT  /api/orders/{id}/status
```

## Banco de dados

Usa H2 em arquivo local:

```text
backend/data/system-garcom
```

Console H2:

```text
http://localhost:8088/h2-console
```

JDBC URL:

```text
jdbc:h2:file:./data/system-garcom
```

## Próximos passos

- Conectar o frontend React ao backend.
- Trocar H2 por PostgreSQL.
- Implementar JWT real.
- Implementar multi-tenant com `tenantId` por restaurante.
- Integrar WhatsApp, pagamentos e Google Maps.
