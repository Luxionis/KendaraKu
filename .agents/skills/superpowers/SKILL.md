---
name: superpowers
description: >-
  Enforce structured software engineering workflows: plan-first RFCs, systematic root-cause
  debugging, zero-regression verification, and peer review checkpoints. Use this skill
  when starting complex features, refactoring critical modules, or diagnosing non-trivial bugs.
---

# 🛡️ Superpowers Skill: Disciplined Software Engineering
*Core Philosophy: "Think before coding. Verify before concluding."*

Inspired by Jesse Vincent's agentic engineering methodology (`obra/superpowers`), this skill transforms AI from a hasty code generator into a methodical senior software engineer.

---

## ⚡ The 4 Core Disciplines

### 1. Plan-First Protocol (RFC Artifacts)
- Never start writing production code for complex tasks blindly.
- Formulate an implementation RFC: define problem statement, system sequence flow, database dependencies, API contracts, edge cases, and Definition of Done (DoD).
- Present the plan to the user/team for peer review before touching application logic.

### 2. Systematic Root-Cause Debugging
- When errors or test failures occur, **never guess or apply shotgun patches**.
- Trace the exact stack trace and inputs. Formulate a hypothesis, test it, and verify the fix.
- Stop and re-evaluate architecture if two consecutive fix attempts fail (Circuit Breaker).

### 3. Continuous Verification (Zero-Regression)
- Every code modification must be verified using the project's automated toolchain:
  - Frontend: `npm --prefix frontend run lint` and `npm --prefix frontend run build`.
  - Backend: `php -l <file>` and relevant unit/feature tests.
- A task is NOT done until automated checks pass with zero errors.

### 4. Human-in-the-Loop Git Governance
- All git operations (`git branch`, `git add`, `git commit`, `git push`) belong strictly to the human contributor.
- Provide clean, professional Conventional Commit messages in Indonesian/English for human execution.

---

## 📖 Deep References
- Read [Plan-First Architecture & RFC Guidelines](./references/plan-first.md)
- Read [Systematic Debugging & Circuit Breakers](./references/systematic-debugging.md)
