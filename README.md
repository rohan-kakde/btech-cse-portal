# B.Tech CSE Portal

An interactive study and learning portal for B.Tech Computer Science and Engineering (Semester I & II) students, featuring visual simulations, structured Markdown notes, and an AI-powered study assistant.

🌐 **Live Demo:** [https://btech-cse-portal.vercel.app/](https://btech-cse-portal.vercel.app/)  
💻 **Repository:** [https://github.com/rohan-kakde/btech-cse-portal](https://github.com/rohan-kakde/btech-cse-portal)

---

## Why This Project Matters
Engineering concepts in the first year—like data structures, circuits, and core CS fundamentals—are much easier to grasp when you can visualize them interactively instead of only reading static PDFs. **B.Tech CSE Portal** brings visual simulations, clean syllabus notes, and quick AI explanations together in one free, open-source platform.

## Key Features
- **Interactive Simulations:** 12 visual simulations to explore core Semester I & II concepts hands-on.
- **Structured Notes:** Clean, readable Markdown notes organized by subject and topic.
- **Previous Year Papers (PYQ):** Upload CIE, SEE and model papers (PDF or image, up to 10 MB), then filter, search, preview and download them. They stay in your browser.
- **AI Study Assistant:** Integrated Gemini AI assistant (`/api/ai`) for quick explanations and doubt solving.
- **Responsive UI:** Fast, lightweight web interface deployed on Vercel.

## Screenshots

### Syllabus & Progress Dashboard
![Syllabus and Progress Dashboard](docs/screenshots/syllabus-home.png)

### Interactive Visual Lab
![Interactive Visual Lab](docs/screenshots/visual-lab.png)

### Notes Workspace
![Notes Workspace](docs/screenshots/notes-workspace.png)

## Tech Stack
- **Frontend:** HTML, CSS, JavaScript
- **Backend / API:** Node.js serverless function (`/api/ai`) powered by the Gemini API
- **Deployment:** Vercel

---

## Getting Started Locally

### Prerequisites
- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) (LTS recommended)

### Installation
1. Fork this repository using the **Fork** button at the top right.
2. Clone your fork locally:
   ```bash
   git clone https://github.com/<your-username>/btech-cse-portal.git
   cd btech-cse-portal
   ```

### Running Locally
Since the portal has a static frontend (`index.html`) and a Vercel serverless function (`api/ai.js`), you can run it in two ways:

1. **Frontend only (Syllabus, Visual Lab, and local Notes):**
   ```bash
   npx serve .
   ```
   Or using Python:
   ```bash
   python3 -m http.server 3000
   ```
   Then open `http://localhost:3000` in your browser.

2. **Full stack with the AI Study Assistant (`/api/ai`):**
   Create a `.env` file in the project root with your Gemini API key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```
   Then start the local Vercel dev server:
   ```bash
   npx vercel dev
   ```

## Privacy & Analytics
- **Local Storage (`localStorage`):** Syllabus progress (`btech_cse_progress_v1`) and Markdown study notes (`btech_cse_notes_v1`) are stored strictly in your browser. You can export or import a JSON backup anytime from the **Notes Workspace**.
- **Question Papers (`IndexedDB`):** Papers you upload in the **PYQ** view are stored only in your browser (`btech_cse_pyq_v1`). They are not part of the Notes backup.
- **Anonymized Web Analytics:** The live deployment uses **Vercel Web Analytics** (`cdn.vercel-insights.com/v1/script.js`) for anonymized, cookieless page views and aggregate traffic metrics to help maintainers and contributors understand usage.
- **No External Data Sharing by Default:** No personal data or saved notes are sent to external servers unless you explicitly invoke the **AI Study Assistant** (`/api/ai`, powered by the Gemini API), which receives only the prompt you submit (or the selected unit's syllabus metadata for drawer actions).

Click **Privacy Notice** in the portal footer to view this summary in the app.

## Contributing
Contributions are welcome! Please check [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

**Sharing a question paper:** open the **PYQ** view, press **Download** and **Copy JSON** on the paper's card, then open a pull request with the file attached and the JSON in the description. Check first that no name or roll number is visible on the paper.
