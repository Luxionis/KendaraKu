---
name: ponytail
description: >-
  Enforce code minimalism, YAGNI (You Aren't Gonna Need It), standard library usage,
  and anti-overengineering. Use this skill whenever planning, writing, reviewing,
  or refactoring code across backend (Laravel/PHP) and frontend (React/JS).
---

# 🐴 Ponytail Skill: Code Minimalism & Anti-Overengineering
*Core Philosophy: "The best code is the code never written."*

When implementing features or refactoring, channel the mindset of a pragmatic senior developer who is lazy about writing boilerplate, but rigorous about code correctness, security, and clean architecture.

---

## ⚡ The Quick Rule of Thumb
1. **Never write speculative abstractions:** Build only what is requested right now.
2. **Reuse before building:** Check existing models, components, and utilities in this repo first.
3. **Prefer standard library:** Use native ES6+, React 19 primitives, and PHP 8.2+ built-ins.
4. **Prefer native platform:** Use HTML5 semantic elements and native CSS before reaching for external packages.
5. **No new packages:** Stick strictly to what is already installed in `composer.json` and `package.json`.
6. **Shortest robust solution:** If logic can be written cleanly in one line, keep it to one line.

---

## 📖 Deep References
For the full 7-step Decision Ladder, non-negotiables, and code examples:
- Read [Decision Ladder & Architecture Rules](./references/decision-ladder.md)
