---
name: peer-review
description: >-
  Conduct thorough, objective peer code reviews before staging pull requests across
  contributor branches (goesde, astri, parta): verifying architectural compliance,
  code commenting standards, zero regression, and DoD completeness.
---

# 🔍 Peer Review: Pull Request Quality Gate
*Core Philosophy: "Four eyes see more than two. Review code with kindness, rigour, and zero assumptions."*

---

## ⚡ The Pre-Merge PR Review Checklist

Before any contributor merges their branch into `main` or another contributor's branch, run through this 5-point verification checklist:

### 1. Architectural & Governance Compliance
- [ ] No direct commits to `main` branch.
- [ ] No unauthorized npm or composer packages added (`ponytail` adherence).
- [ ] Database multi-table operations use `DB::transaction`.
- [ ] Sensitive fields (passwords, KTP paths) are protected in `$hidden`.

### 2. Code Commenting Standards (Section 2.2 Compliance)
- [ ] Every new controller method, handler, or custom hook has structured comments explaining:
  - **Fungsi:** What the function does.
  - **Tujuan:** Why it exists and what problem it solves.
  - **Logika:** The step-by-step execution flow.

### 3. Syntax & Build Verification
- [ ] Backend syntax check passed: `php -l <modified_file>` has zero syntax errors.
- [ ] Frontend build check passed: `npm run build` compiles with zero JSX/Vite errors.

### 4. Zero Regression
- [ ] Existing working endpoints and views (e.g. login, cart counter, vehicle fleet catalog) still function as expected.

### 5. Documentation Synchronization
- [ ] Corresponding task checkbox marked as complete in `Panduan-Pengembangan-Tim.md`.
- [ ] API routes documented in `docs/` if endpoints were added or modified.
