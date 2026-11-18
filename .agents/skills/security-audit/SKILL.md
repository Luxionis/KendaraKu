---
name: security-audit
description: >-
  [DORMANT / ON-DEMAND ADVISOR ONLY] Acts as an expert Cybersecurity Engineer to perform
  an on-demand security audit of specific modules or controllers in KendaraKu. Only activated
  when explicitly requested by the user. Compiles findings and mitigations into SECURITY-AUDIT.md.
---

# 🕵️ Security Audit: On-Demand Cybersecurity Advisor
*Operating Mode: Dormant by default. Activated strictly upon explicit user request.*

---

## ⚡ The Advisor Protocol

This skill does NOT run automatically during regular feature builds or bug fixes. It acts as an on-demand security audit consultation.

### 1. Trigger Condition
The agent only loads and applies this skill when the user explicitly asks for a security review, e.g.:
> *"Bre, tolong audit security untuk modul X"*  
> *"Coba periksa celah keamanan di AuthController dan Sanctum"*

### 2. Output Deliverable: `SECURITY-AUDIT.md` at Project Root
When triggered, the agent audits the specified files/endpoints and creates or updates a structured Markdown report at the root of the project:
`c:\Users\Acer\Documents\Universitas Udayana\Semester 3\Pemrograman Internet\Project UAS\SECURITY-AUDIT.md`

### 3. Required Report Structure in `SECURITY-AUDIT.md`:
```markdown
# 🛡️ Cybersecurity Audit Report: KendaraKu
**Date:** [ISO Date]  
**Auditor:** Cybersecurity Agent Advisor  
**Scope:** [Target Controller / Route / Module]

---

## 🔍 1. Executive Summary
Brief high-level overview of the security posture of the audited module.

---

## ⚠️ 2. Vulnerability Findings Matrix

| Finding ID | Vulnerability Category | Severity | File & Location | Status |
| :--- | :--- | :---: | :--- | :---: |
| VULN-01 | Insecure Direct Object Reference (IDOR) | High | `RentalController.php:45` | Open |
| VULN-02 | Mass Assignment Exposure | Medium | `User.php:22` | Open |
| VULN-03 | Unsanitized Exception Stack Trace | Low | `CustomerProfileController.php:110` | Open |

---

## 🛠️ 3. Detailed Technical Analysis & Remediation Steps

### VULN-01: [Vulnerability Title]
- **Threat Vector:** How an attacker could exploit this.
- **Impact:** What data or state could be compromised.
- **Remediation Code Snippet:** Ready-to-copy patch to neutralize the threat.
```

### 4. Core Attack Vectors Analyzed:
1. **IDOR (Insecure Direct Object Reference):** Can Customer A access/cancel Customer B's rental booking?
2. **Mass Assignment:** Does `$request->all()` allow modifying `role`, `is_admin`, or `kyc_status`?
3. **Authentication & Session Hijacking:** Are Sanctum tokens revoked on logout?
4. **File Upload Exploits:** Are MIME types checked at byte level (not just extension)?
5. **Rate Limiting:** Are login and OTP endpoints protected against brute force?
