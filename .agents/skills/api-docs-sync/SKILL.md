---
name: api-docs-sync
description: >-
  Keep API documentation, Postman Collections, and OpenAPI specs in the docs/ directory
  synchronized with backend route definitions, request payloads, and response envelopes.
  Use whenever creating or modifying Laravel API routes.
---

# 📬 API Docs Sync: Postman & OpenAPI Synchronization
*Core Philosophy: "Frontend and Backend can only collaborate cleanly when the API contract is documented."*

---

## ⚡ The API Documentation Protocol

Whenever new endpoints are created or modified in `backend/routes/api.php`, verify and update the documentation contracts located in `docs/`:

### 1. Key Contract Attributes to Document
For each endpoint, record:
1. **Method & Route:** `GET|POST|PUT|DELETE /api/v1/...`
2. **Auth Header:** `Authorization: Bearer <sanctum_token>` (if protected).
3. **Content-Type:** `application/json` or `multipart/form-data` (for file uploads).
4. **Request Body / Query Params:** Field names, data types, validation constraints, and examples.
5. **Success Response (200 / 201):** Full JSON payload envelope with realistic dummy data.
6. **Error Responses (400, 401, 403, 422):** Realistic error response format.

---

## 📋 Markdown API Contract Template (Stored in `docs/api-contracts.md`)
```markdown
### POST /api/profile/license
**Headers:**
`Authorization: Bearer {token}`
`Content-Type: multipart/form-data`

**Body:**
- `license_type`: `sim_a` | `sim_c` (string, required)
- `license_photo`: File (.jpg, .jpeg, .png, max 5MB, required)

**Response 200 OK:**
```json
{
  "success": true,
  "message": "Foto SIM A berhasil diunggah.",
  "data": {
    "license_type": "sim_a",
    "photo_url": "http://127.0.0.1:8000/storage/kyc/sim/filename.jpg",
    "can_rent_car": true
  }
}
```
```
