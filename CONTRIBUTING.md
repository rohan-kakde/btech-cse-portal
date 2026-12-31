# Contributing to btech-cse-portal

Thank you for contributing to **btech-cse-portal** during **Winter of Code Social (WOCS) 2026**! First-time contributors are very welcome.

## Prerequisites
- Git & a GitHub account
- [Node.js](https://nodejs.org/) (recommended: LTS)
- A code editor like VS Code

## Local Setup
1. Fork this repository using the **Fork** button at the top right.
2. Clone your fork:
   ```bash
   git clone [https://github.com/](https://github.com/)<your-username>/btech-cse-portal.git
   cd btech-cse-portal
   ```

## Contributing Community Notes

Students and contributors can share concise, exam-ready unit notes that appear in the portal's read-only **Community Notes** section inside the Notes Drawer (without ever affecting users' personal `localStorage` notes).

### Folder Layout
Store each unit note as a Markdown file using its semester folder and exact unit ID from `SYLLABUS` in `index.html`:

```text
notes/
  index.json
  TEMPLATE.md
  sem1/<unit-id>.md   # e.g., notes/sem1/s1-c-u3.md
  sem2/<unit-id>.md   # e.g., notes/sem2/s2-cao-u3.md
```

- Start from [`notes/TEMPLATE.md`](notes/TEMPLATE.md) so notes follow the consistent sections: **Key Concepts**, **Formulas / Syntax**, **Common Pitfalls**, and **Quick Practice**.
- Keep all file paths in `notes/index.json` **relative with no leading slash** (for example, `notes/sem1/s1-c-u3.md`).

### `notes/index.json` Schema
Register every contributed note in `notes/index.json`:

```json
{
  "version": 1,
  "notes": [
    {
      "unitId": "s1-c-u3",
      "semester": "sem1",
      "subject": "Problem Solving using 'C'",
      "title": "UNIT III: Arrays (1D & 2D)",
      "path": "notes/sem1/s1-c-u3.md",
      "contributors": ["your-github-username"],
      "verified": false,
      "updated": "YYYY-MM-DD"
    }
  ]
}
```

### Pull Request Steps
1. Create a branch off `main` (for example, `docs/notes-s1-c-u4`).
2. Copy `notes/TEMPLATE.md` to `notes/<sem>/<unit-id>.md` using a real `unitId` from `index.html`.
3. Add the matching entry to `notes/index.json` with `"verified": false`.
4. Verify your Markdown renders cleanly by serving the repo locally (`python -m http.server 8000`) and opening the unit in the portal's Notes Drawer.
5. Open a pull request describing which unit you added or updated.

### Verification & Review Rule
- Contributors **MUST** default `"verified": false` in their pull requests.
- Only maintainers flip `"verified": true` after reviewing technical accuracy, formatting, and syllabus alignment. The portal's **Load Community Notes** button displays only entries with `"verified": true`.
