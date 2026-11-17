---
name: git-commit-work
description: >-
  Formulate crystal-clear, structured Conventional Commit recommendations (feat, fix, refactor,
  docs, test, chore) ready for human execution. Adheres strictly to the Human Git Control rule.
---

# 🌳 Git Commit Work: Conventional Commits Advisor
*Core Philosophy: "Clean Git history is documentation. Commits should be atomic, descriptive, and standardized."*

---

## ⚡ The Conventional Commit Standard

Format: `<type>(<scope>): <short imperative description>`

### 1. Types Allowed
* `feat`: A new feature for the user or API consumer (e.g. `feat(kyc): add sim upload endpoint`).
* `fix`: A bug fix in existing code (e.g. `fix(cart): prevent counter reset on refresh`).
* `refactor`: A code change that neither fixes a bug nor adds a feature (e.g. `refactor(auth): extract form request`).
* `perf`: A code change that improves performance (e.g. `perf(query): eager load vehicle relations`).
* `test`: Adding missing tests or correcting existing tests (e.g. `test(profile): add kyc rejection test`).
* `docs`: Documentation changes only (e.g. `docs(team): update sprint progress chart`).
* `chore`: Maintenance tasks, config, dependency or skill updates (e.g. `chore(skills): install agent skills stack`).

### 2. Scopes in KendaraKu
- `auth`: Registration, login, password reset, Sanctum tokens.
- `kyc`: KTP upload, SIM A/C upload, admin verification.
- `profile`: Customer profile update, license dossier.
- `catalog`: Vehicle fleet browsing, filtering, search.
- `rental`: Booking creation, reservation modal, rental lifecycle.
- `admin`: Admin dashboard, member management, fleet management.
- `skills`: Agent skills and governance configurations.

---

## 📋 Standard Output Format for User
Whenever a task is completed, always present the commit command in an easy-to-copy code block:
```bash
git add <files>
git commit -m "feat(scope): concise description of changes

- Detailed bullet point 1
- Detailed bullet point 2
"
```
