---
name: git-flow-conflict
description: >-
  Guide the human team (Goesde, Astri, Parta) through non-destructive Git branch synchronization,
  3-way merge conflict resolution in shared files (routes/api.php, App.jsx, database migrations),
  and rebase hygiene. Complies strictly with the Human Git Control non-negotiable rule.
---

# 🔀 Git Flow Conflict: Multi-Developer Sync & Conflict Resolution
*Core Philosophy: "Never lose a teammate's code. Resolve 3-way conflicts systematically without force pushes."*

---

## 🛡️ Absolute Rule: Human Git Control
The AI Agent **NEVER** runs `git commit`, `git push`, `git rebase`, or `git merge` directly. The agent acts as an advisor, inspecting conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`) and providing step-by-step commands for the human developer.

---

## ⚡ Conflict Hotspots in KendaraKu & Resolution Protocols

### 1. Conflict in `backend/routes/api.php`
- **Why it happens:** Goesde adds Customer Profile routes, while Parta adds Admin Member routes at the end of the file.
- **Resolution:** Combine both route groups! Never delete routes written by a teammate. Group routes under their appropriate middleware (`auth:sanctum`) and prefix.

### 2. Conflict in `frontend/src/App.jsx`
- **Why it happens:** Astri adds routes for Customer Profile, while Goesde adds routes for Admin KYC.
- **Resolution:** Keep both `<Route>` definitions. Group customer routes together and admin routes together under their respective protected route guards.

### 3. Collision in Laravel Migration Timestamps:
- **Why it happens:** Two developers create a new migration on the same day with similar timestamps (e.g. `2026_11_16_000001_...`).
- **Resolution:**
  1. Inspect both migration files.
  2. If they alter the same table (`users`), coordinate column order.
  3. Rename one migration timestamp forward by 1 minute so migrations run sequentially:
     `2026_11_16_000002_add_kyc_approval_fields.php`

---

## 🛠️ Step-by-Step Conflict Resolution Workflow
```bash
# 1. Fetch latest changes from remote
git fetch origin

# 2. Rebase or merge team branch into your working branch
git merge origin/main

# 3. If CONFLICT occurs, agent inspects diff and proposes clean code.
# 4. Human developer verifies and stages resolved files:
git add backend/routes/api.php

# 5. Complete merge:
git commit -m "merge: resolve routing conflict between goesde and parta"
```
