---
name: docker-pro
description: >-
  Maintain and optimize multi-container Docker Compose environments for the KendaraKu
  decoupled monorepo: Nginx reverse proxy, PHP 8.2 FPM, MySQL 8, and Vite development server.
---

# 🐳 Docker Pro: Multi-Container Compose Environment
*Core Philosophy: "Consistent development environments eliminate the 'works on my machine' syndrome."*

---

## ⚡ The Container Architecture

KendaraKu operates as a decoupled monorepo with 4 primary container services:

```
[ Client Browser ]
        │
        ▼ (Port 80 / 443)
[ NGINX Reverse Proxy ]
   ├── /api/* ──► [ PHP 8.2-FPM Container ] ──► [ MySQL 8.0 Container ]
   └── /*     ──► [ React Vite Dev / Dist Container ]
```

---

## 🛠️ Docker Best Practices for KendaraKu

1. **Volume Mounts for Live Hot Reload:**
   - Mount `backend/` into `/var/www/html` for instant PHP code changes.
   - Mount `frontend/` into `/app` with node_modules preserved via anonymous volume.

2. **Persistent MySQL Storage:**
   Always use a named Docker volume for MySQL data (`db_data:/var/lib/mysql`) so database states, migrations, and seeders persist across `docker compose down` and `up`.

3. **Environment Variable Parity:**
   Use `.env.docker` containing proper hostnames:
   - `DB_HOST=mysql` (not `127.0.0.1` or `localhost`).
   - `VITE_API_BASE_URL=http://localhost/api` (or proxied port).

4. **Healthchecks Before Migration:**
   Ensure MySQL service has a healthy status check before the backend container runs `php artisan migrate`.
