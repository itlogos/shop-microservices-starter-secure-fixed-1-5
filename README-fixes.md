# Compose reliability fixes
- Added healthchecks for Postgres, Redis, Kafka, Keycloak
- Switched depends_on to service_healthy to ensure correct startup order
- Pinned Zookeeper and Kafka versions
- Added restart: unless-stopped
