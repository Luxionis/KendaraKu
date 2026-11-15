---
name: rea
description: >-
  Evidence-driven reverse engineering and forensic audit skill. Use this skill
  when investigating obscure bugs, decoding third-party API payloads, auditing
  frontend bundle bloat, inspecting database query traces, or separating facts
  from assumptions.
---

# 🔬 REA Skill: Evidence-Driven Reverse Engineering & Forensics
*Core Philosophy: "Evidence over assumption. Facts over speculation."*

Adapted from `morluto/rea` (*Reverse Engineer Anything*) for web and fullstack systems, this skill equips the AI agent with a rigorous forensic methodology to investigate opaque codebases, decode API contracts, and diagnose complex bugs without guessing.

---

## ⚡ The 3 Golden Rules of Evidence

1. **Strict Separation of Facts and Hypotheses:**
   - Never present an unverified assumption as a proven fact.
   - Categorize findings clearly into: **Observed Data** vs **Working Theory**.
2. **Zero-Guesswork Evidence Citations:**
   - Every claim must reference concrete evidence: an exact file path and line number, a live HTTP response payload, or a specific database query trace.
3. **Explicitly Document Unknowns & Limitations:**
   - Clearly state what the observed evidence *does not* prove to prevent premature or misleading conclusions.

---

## 🛠️ The REA Action Vocabulary

Use these core actions during forensic investigations:

* **`trace`**: Follow data flow from the entry point (e.g., UI form event or HTTP route) down through controllers, middleware, and database queries.
* **`dissect`**: Break down an opaque payload, binary asset, or compiled JavaScript chunk into its component parts.
* **`deconstruct`**: Re-engineer an undocumented API contract or external service interface by observing actual request and response samples.
* **`verify`**: Validate hypotheses against runtime logs or reproduction tests before declaring a root cause solved.

---

## 📖 Deep References
- Read [Evidence Protocol & Forensic Reporting](./references/evidence-protocol.md)
- Read [Web & API Forensics (Bundles & Payloads)](./references/web-api-forensics.md)
- Read [Database & Query Trace Forensics](./references/database-trace-audit.md)
