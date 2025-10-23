# Shop Microservices Starter

**Stack**
- Java 21 + Spring Boot 3.3
- Spring Cloud Gateway
- Keycloak (OIDC) with realm: `shop`
- Redis (cache + rate limiting)
- Kafka (Bitnami)
- Postgres (separate DB per service + Keycloak DB)
- React + Vite web app

**Services**
- `store-service` — products: id, name, price, quantity (with reservation endpoint)
- `customer-service` — customers: id, name, phone
- `order-service` — orders referencing customers and product items; reserves stock via `store-service`

**Users/Roles**
- Realm: `shop`
- Roles: `ROLE_CUSTOMER`, `ROLE_ADMIN`
- Example users will be created by Keycloak import:
  - `customer1 / customer1` (ROLE_CUSTOMER)
  - `admin1 / admin1` (ROLE_ADMIN)

**How to run (dev)**
1. `docker compose up -d --build`
2. Wait ~1–2 minutes until `keycloak`, `kafka`, `postgres` containers are healthy.
3. Access:
   - API Gateway: http://localhost:8080
   - Store API: http://localhost:8081
   - Customer API: http://localhost:8082
   - Order API: http://localhost:8083
   - Web App: http://localhost:5173
   - Keycloak: http://localhost:8085  (realm: `shop`, client: `frontend`)

**JWT**
- Gateway & services validate tokens issued by Keycloak realm `shop` using the issuer `http://keycloak:8080/realms/shop`.
- For local manual testing you may disable auth by setting `SECURITY_DISABLED=true` in service envs.

**Kafka topics**
- `order.created`

**Redis usage**
- `store-service`: cache product list
- `api-gateway`: RedisRateLimiter (per-route example)

**Build locally (optional)**
- Install JDK 21 & Maven
- `mvn -q -DskipTests -f ./pom.xml clean package`

---

See each service `README.md` for API examples.
