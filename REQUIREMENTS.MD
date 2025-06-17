# 🏗️ Bootcamp Project

Branch out from the __main__ branch and use your __github handles__ as a branch name, example:
```
git checkout -b alexiakl-mohammedaminberjawi
```
This will be considered your __base__ branch:
- Avoid pushing directly to it, instead, branch out from it, push your changes to the new branch, create a PR against your own base branch, and then squash & merge.

- Update the README file on your branch with information about the team members and the module you are implementing.

- Create a Draft PR against `main`. That will make it easier for the instructors to review your work.

## 📦 Frontend

### Design & Responsiveness
- Follows modern UI/UX patterns
- Responsive, at least mobile & desktop
- Supports dark mode / light mode toggle

### Functionality & Robustness
- All expected features work as intended
- Handles edge cases gracefully (e.g. empty states, errors)
- Input validations (client-side and visual feedback)
- Accessible (basic a11y: labels, keyboard nav, contrast)

### Code Quality
- Follows component structure best practices
- Clean, readable code (consistent formatting, naming)
- Uses state management appropriately (local/global)
- Avoids unnecessary re-renders and props drilling

---

## 🔧 Backend

### Authentication & Authorization
- Secure user authentication (e.g. JWT, sessions)
- Role-based or permission-based access control

### API Design
- Follows REST principles (naming, HTTP methods, status codes)
- Consistent and meaningful API responses
- Robust error handling (status codes + messages)

### Database
- Proper use of constraints
- Properly structured relationships (1:1, 1:N, N:M)
- Seeding scripts for dev/test environments

### Code Quality
- Modular and maintainable structure (e.g. services, routes, controllers)
- Follows DRY principles
- Secure config management using environment variables

---

## 🗣️ Communication & Soft Skills

- Regular updates & check-ins
- Clear and respectful team communication (Slack, Git commits, PRs)
- Participates in peer code reviews with constructive feedback (doesn't apply for 1 person teams)
- Concise questions and answers

---

## 📚 Documentation

- **Swagger / OpenAPI** documentation for API endpoints
- Clear and complete **README**:
  - Project overview
  - Setup and installation
  - Usage instructions (frontend & backend)
- Inline comments for complex or non-obvious logic

---

## ✅ QA (Quality Assurance)

### Integration Testing
- API integration tests:
  - CRUD operations
  - Permission-restricted routes
- Database integration tests:
  - Verifies schema constraints and relations
  - Ensures correct behavior on inserts, updates, deletions
  - Tests for error scenarios

### Tools & Practices
- Uses tools like Jest, Supertest, or equivalent
- CI-ready test setup with clear test data isolation
- Tests run automatically before local commits

---
