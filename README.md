# 📚 ScholarLens AI — Research Paper Summarizer & Gap Finder

Paste in multiple engineering research papers (abstracts or key sections) and get AI-generated **structured summaries**, a **cross-paper comparison**, **identified research gaps**, and **thesis/project ideas** that address those gaps — powered by Claude.

---

## 🚀 Features

- **Multi-Paper Input** — Add 2+ papers (title + abstract/text), add/remove dynamically
- **8 Research Field Presets** — Electrical, Mechanical, Computer Science/AI, Civil, Chemical, Robotics, and more
- **Structured Per-Paper Summaries** — Objective, Methodology, Key Findings, Limitations for each paper
- **Cross-Paper Comparison** — Common themes across papers + a comparison table of key differences (datasets, methods, architectures, etc.)
- **Research Gap Detection** — 3-5 identified gaps with explanations and which papers they relate to
- **Thesis/Project Idea Generator** — 4-6 project ideas tagged by difficulty (Beginner/Intermediate/Advanced), each tied to a specific gap
- **Example Papers** — Pre-loaded with 3 related papers on machine fault diagnosis (CNN, LSTM-Attention, IoT) for instant testing
- **Export Full Report** — Download everything as a Markdown literature review

---

## 🛠️ Tech Stack

- React 18 + Vite
- Claude claude-sonnet-4-20250514 API (structured JSON output)
- Lucide React icons
- CSS Modules — academic/scholarly visual theme

---

## ⚙️ Setup

```bash
git clone https://github.com/YOUR_USERNAME/scholarlens-ai.git
cd scholarlens-ai
npm install
npm run dev
```

Open `http://localhost:5173`

---

## 🌐 Deploy

**Vercel (recommended):**
1. Push to GitHub
2. Import at vercel.com → Deploy (no env vars needed)

**Netlify:**
```bash
npm run build
# Drop /dist folder at netlify.com/drop
```

---

## 📖 How to Use

1. Enter your Claude API key (stored in browser localStorage)
2. Select your **Research Field**
3. For each paper, enter the **title** and paste the **abstract or key sections** (objective, methodology, results, limitations work best)
4. Add more papers with **Add Another Paper** (2-6 papers recommended, same domain)
5. Click **Summarize & Find Gaps**
6. Browse the 4 result tabs:
   - **Paper Summaries** — structured breakdown of each paper
   - **Comparison** — common themes + a differences table
   - **Research Gaps** — what's missing across the literature
   - **Thesis/Project Ideas** — concrete next-step ideas by difficulty
7. **Export** the full review as Markdown

---

## How It Works

Each paper's text is sent to Claude along with a system prompt requesting structured JSON: per-paper summaries, a comparison object (common themes + differences), a list of research gaps, and a list of project ideas mapped to those gaps. The JSON is parsed and rendered into four tabs, and the whole review can be exported as a single Markdown document — useful as a starting point for a thesis proposal or project report's literature review section.

---

## 📁 Project Structure

```
scholarlens-ai/
├── index.html
├── vite.config.js
├── package.json
├── README.md
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── App.module.css
    └── index.css
```

---

## 🎓 Academic Context

Part of a 10-project AI engineering tools series demonstrating practical generative AI applications across engineering disciplines.

**Built with:** Claude API · React · Vite

## 📄 License
MIT — Free for educational use.
