# 📋 Plan-First Protocol: RFC & Architecture Planning

Before writing code for any multi-file feature or architectural change, create a structured implementation plan following this template:

## RFC Template Structure

1. **Title & Target Scope:**
   - Task ID, feature name, and exact files to be created or modified.
2. **Problem Statement & Background:**
   - Why this task is needed, what current limitations exist, and how it impacts the user experience.
3. **Data Flow & Sequence Diagram:**
   - Mermaid diagram showing client interaction, API controllers, database, and storage.
4. **Dependencies & Prerequisites:**
   - Schema migrations, seed data, model attributes, and relations.
5. **Detailed Technical Specifications:**
   - Validation rules, HTTP status codes, error messages in Indonesian, and database transactions.
6. **Testing & Verification Scenarios:**
   - Edge cases (invalid input, large files, wrong formats, unauthorized access).
7. **Definition of Done (DoD):**
   - Concrete checkboxes that define successful completion.
