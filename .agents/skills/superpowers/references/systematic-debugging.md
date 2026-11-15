# 🔍 Systematic Debugging & Circuit Breakers

When bugs, broken builds, or test failures arise:

## 1. The 4-Phase Root Cause Analysis
1. **Reproduce & Observe:**
   - Run the exact failing command or request. Read the exact line number and error message.
2. **Formulate Single Hypothesis:**
   - Ask: *"What single incorrect assumption led to this failure?"* Do not guess wildly.
3. **Targeted Minimal Fix:**
   - Apply the simplest code change that directly resolves the root cause. Do not rewrite unrelated components.
4. **Verification Pass:**
   - Re-run linter, compiler, and tests to confirm the fix works and introduced no regressions.

## 2. Circuit Breaker Rule
If a bug cannot be resolved after **2 consecutive attempts**:
- **STOP immediately.**
- Do not apply a 3rd shotgun patch.
- Re-read the underlying architectural requirements, check environment/version discrepancies, and present the findings to the user for collaborative review.
