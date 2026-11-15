# 📋 REA Evidence Protocol & Forensic Reporting

When diagnosing non-trivial bugs, performance regressions, or undocumented behavior, document findings using this standardized forensic report:

---

## The Standard REA Forensic Report

```markdown
### 🔬 REA Forensic Report: [Investigation Target]

#### 1. The Investigation Question
- What exact anomaly, behavioral discrepancy, or opaque contract is being analyzed?

#### 2. The Observed Evidence (Strict Facts Only)
- **Source / Code Trace:** Exact file path and line numbers observed.
- **Payload / Data Evidence:** Real HTTP response body, headers, or query parameters.
- **Log / Execution Output:** Exact console output, terminal exit codes, or stack traces.

#### 3. The Working Hypothesis
- What is the most plausible explanation that fits ALL observed facts?

#### 4. Limitations & Unknowns
- What does this evidence NOT prove?
- What assumptions remain unverified?

#### 5. Proposed Minimal Verification / Fix
- The simplest, targeted action that validates or resolves the root cause.
```

---

## Anti-Patterns to Avoid

- ❌ **The "Probably" Trap:** Saying *"It's probably an issue with the auth token"* without inspecting the actual 401/403 response payload.
- ❌ **Shotgun Fixes:** Applying multiple unrelated code edits simultaneously without knowing which one addresses the true root cause.
- ❌ **Ignoring Edge Cases:** Assuming that a single successful response under ideal conditions means all boundary conditions are safe.
