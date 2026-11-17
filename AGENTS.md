# Project Governance & Agent Instructions

This repository enforces a disciplined, agentic engineering workflow backed by **21 modular AI Agent Skills** located in [`.agents/skills/`](./.agents/skills/):

---

## 🛡️ 1. Absolute Non-Negotiables (Zero-Exception Rules)

1. **Human Git Control:**
   * Only human contributors (Goesde, Astri, Parta) have the authority to create branches, stage files (`git add`), and execute commits (`git commit` / `git push`).
   * AI Agents act strictly as advisors, architects, and code executors. AI must provide Conventional Commit recommendations for human execution (`git-commit-work`).
2. **No Work on `main` Branch:**
   * All work must occur on dedicated contributor/feature branches (e.g., `goesde`, `feat/customer-profile`). Never touch `main` directly.
3. **Database Integrity & Security:**
   * Critical multi-table operations must use `DB::transaction`.
   * Form inputs must be strictly validated with Indonesian error feedback (`api-craft`).
   * Sensitive KYC identity documents (KTP, SIM) must be protected, masked, and never logged in plain text (`pii-defense`).
4. **Zero Regression & YAGNI:**
   * Never remove, break, or alter existing working features without explicit user instruction.
   * Prefer standard libraries (PHP 8.2+ / ES6+); no unrequested packages (`ponytail`).

---

## ⚡ 2. The 21 Modular AI Skills Stack (`.agents/skills/`)

Skills are organized into **6 Functional Clusters** and activated dynamically via **Just-In-Time (JIT) Loading** to prevent context/token bloat:

### Kluster 1: Core Engineering Mindset (Selalu Aktif)
| Skill | Directory | Core Purpose & Scope |
| :--- | :--- | :--- |
| 🛡️ **`superpowers`** | [`.agents/skills/superpowers/`](./.agents/skills/superpowers/SKILL.md) | **Plan-First Engineering & QA:** RFC plans before coding, root-cause debugging, circuit breakers, and verification toolchain (`php -l` & `npm run build`). |
| 🐴 **`ponytail`** | [`.agents/skills/ponytail/`](./.agents/skills/ponytail/SKILL.md) | **Code Minimalism & YAGNI:** Stop overengineering. Prefer ES6+/PHP 8.2+ standard libraries, native HTML5/CSS, and zero unrequested packages. |

### Kluster 2: Backend & Data Architecture
| Skill | Directory | Core Purpose & Scope |
| :--- | :--- | :--- |
| 🚀 **`api-craft`** | [`.agents/skills/api-craft/`](./.agents/skills/api-craft/SKILL.md) | **Laravel REST Standards:** Unified JSON envelopes, dedicated FormRequests with Indonesian messages, and JsonResource projections. |
| 🏎️ **`query-optimizer`** | [`.agents/skills/query-optimizer/`](./.agents/skills/query-optimizer/SKILL.md) | **Eloquent & SQL Performance:** Eager loading (`with`), subquery selects, selective columns, and dev lazy-loading exception guard. |
| 🔄 **`fsm-rental`** | [`.agents/skills/fsm-rental/`](./.agents/skills/fsm-rental/SKILL.md) | **Rental Lifecycle FSM:** Finite State Machine transitions (*Pending KYC -> Booked -> Active -> Returned -> Completed*) and double-booking overlap guard. |
| 🇮🇩 **`synthetic-seeder`** | [`.agents/skills/synthetic-seeder/`](./.agents/skills/synthetic-seeder/SKILL.md) | **Indonesian Mock Seeder:** Realistic Balinese (`DK`) & Jakarta (`B`) plates, authentic car/bike specs, valid 16-digit NIK algorithms. |

### Kluster 3: Security & Data Privacy
| Skill | Directory | Core Purpose & Scope |
| :--- | :--- | :--- |
| 🛡️ **`pii-defense`** | [`.agents/skills/pii-defense/`](./.agents/skills/pii-defense/SKILL.md) | **Identity & KYC Defense:** Model `$hidden` protection, NIK masking, log sanitization, verified KTP immutability (HTTP 403), and orphaned file cleanup. |
| 🕵️ **`security-audit`** | [`.agents/skills/security-audit/`](./.agents/skills/security-audit/SKILL.md) | **[Dormant On-Demand Advisor]:** Only triggered upon explicit user request for specific modules. Outputs advisory findings to root `SECURITY-AUDIT.md`. |

### Kluster 4: Frontend UI/UX Craft
| Skill | Directory | Core Purpose & Scope |
| :--- | :--- | :--- |
| 💎 **`impeccable`** | [`.agents/skills/impeccable/`](./.agents/skills/impeccable/SKILL.md) | **Visual Craft & Anti-AI-Slop:** Kill generic clichés. Enforce Dark Luxury Obsidian (`#0B0C0E`), Syne typography, and WCAG AA contrast. |
| 🎨 **`ui-ux-pro-max`** | [`.agents/skills/ui-ux-pro-max/`](./.agents/skills/ui-ux-pro-max/SKILL.md) | **Design Intelligence Database:** Curated UI styles (Obsidian, Swiss, Bento), typographic pairings, and 8px spacing rhythm. |
| ♿ **`a11y-standards`** | [`.agents/skills/a11y-standards/`](./.agents/skills/a11y-standards/SKILL.md) | **WCAG 2.2 AA in React:** Keyboard focus trapping, accessible dialog roles (`role="dialog"`), visible focus rings, multi-sensory badges. |
| 🌐 **`i18n-locale`** | [`.agents/skills/i18n-locale/`](./.agents/skills/i18n-locale/SKILL.md) | **Bilingual Tourism (ID/EN):** Centralized translation dictionary, standard currency formatting (`Intl.NumberFormat`), locale-aware dates. |

### Kluster 5: QA, Forensics & Audit
| Skill | Directory | Core Purpose & Scope |
| :--- | :--- | :--- |
| 🔬 **`rea`** | [`.agents/skills/rea/`](./.agents/skills/rea/SKILL.md) | **Evidence-Driven Forensics:** Reverse-engineer opaque APIs, inspect frontend bundle chunks, audit database query traces, separate facts from hypotheses. |
| ⚡ **`web-quality`** | [`.agents/skills/web-quality/`](./.agents/skills/web-quality/SKILL.md) | **Frontend Performance & Vitals:** Image lazy-loading, CLS prevention, code-splitting with `React.lazy()`, chunk size optimization. |
| 🧪 **`laravel-testing`** | [`.agents/skills/laravel-testing/`](./.agents/skills/laravel-testing/SKILL.md) | **Pest / PHPUnit API Tests:** Feature tests for controllers, Sanctum auth assertions, multipart file upload tests with `Storage::fake()`. |
| 🎭 **`e2e-playwright`** | [`.agents/skills/e2e-playwright/`](./.agents/skills/e2e-playwright/SKILL.md) | **End-to-End User Journeys:** Automated browser testing for registration, KYC upload, and direct vehicle booking flows. |

### Kluster 6: Team Sync, Git & DevOps
| Skill | Directory | Core Purpose & Scope |
| :--- | :--- | :--- |
| 🔀 **`git-flow-conflict`** | [`.agents/skills/git-flow-conflict/`](./.agents/skills/git-flow-conflict/SKILL.md) | **3-Way Merge Conflict Resolver:** Conflict triage in `routes/api.php`, `App.jsx`, and migration timestamps across 3 contributors. |
| 🌳 **`git-commit-work`** | [`.agents/skills/git-commit-work/`](./.agents/skills/git-commit-work/SKILL.md) | **Conventional Commits Advisor:** Generate structured, copy-pasteable commit recommendations for human execution. |
| 📬 **`api-docs-sync`** | [`.agents/skills/api-docs-sync/`](./.agents/skills/api-docs-sync/SKILL.md) | **API Contract Synchronization:** Keep Postman collections and markdown specs in `docs/` in sync with Laravel routes. |
| 🐳 **`docker-pro`** | [`.agents/skills/docker-pro/`](./.agents/skills/docker-pro/SKILL.md) | **Multi-Container Compose:** Nginx, PHP 8.2-FPM, MySQL 8, and Vite dev container configurations. |
| 🔍 **`peer-review`** | [`.agents/skills/peer-review/`](./.agents/skills/peer-review/SKILL.md) | **Pull Request Quality Gate:** 5-point verification checklist before merging branches into `main`. |

---

## 📋 3. Team Collaboration Standard
All contributors and AI agents must keep [`Panduan-Pengembangan-Tim.md`](./Panduan-Pengembangan-Tim.md) synchronized upon completing every task (DoD checkboxes & sprint charts).
