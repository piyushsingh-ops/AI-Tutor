# 🎓 AI Tutor Platform

A comprehensive, adaptive web platform designed to help anyone learn, understand, and acquire any skill across three proficiency levels: **Beginner**, **Intermediate**, and **Advanced**.

---

## 🌟 The 4 Pillars of Every Skill

Each skill is equipped with four dedicated learning modules:

1. 🤖 **AI Tutor & Mentor** (`/skill/:id/chat`)
   - 24/7 dedicated AI chatbot tailored to the specific skill and proficiency level.
   - Clarifies conceptual doubts, troubleshoots errors, and formulates customized weekly study schedules.
   - Built to interface with the Google Gemini API (or the smart embedded tutor engine when offline).

2. 🗺️ **Sequential Roadmap with Time Counters** (`/skill/:id/roadmap`)
   - Complete step-by-step curriculum with estimated time counters for every topic (e.g., `3 hours`, `6 hours`).
   - Clear milestones: *Key Conceptual Takeaways* and hands-on *Deliberate Practice Drills*.
   - Interactive progress tracker with completion metrics.

3. 📚 **Curated Resources Hub** (`/skill/:id/resources`)
   - High-yield, vetted learning materials:
     - 🎥 **YouTube Masterclasses**
     - 📖 **Definitive Books**
     - 📄 **Academic Papers & Practical Articles**
   - Direct URLs, author credits, and duration/page annotations with type filtering.

4. 🏆 **Diagnostic Knowledge Test** (`/skill/:id/test`)
   - Scenario-based multiple-choice quizzes for testing knowledge.
   - Instant scoring, question-by-question explanations, and celebratory reward animations.

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+ (tested on Node v22)
- npm v9+

### 1. Installation
Install dependencies for both frontend and backend:
```bash
# In the project root:
npm run install:all
```

### 2. Configure Environment (Optional)
If you wish to use live Google Gemini API models:
```bash
cp server/.env.example server/.env
# Add your GEMINI_API_KEY in server/.env
```
*(Note: If no API key is provided, the platform automatically utilizes its high-performance contextual local tutor engine with zero setup required.)*

### 3. Launch Development Server
```bash
npm run dev
```
- **Frontend Application:** [http://localhost:3000](http://localhost:3000)
- **Backend API Server:** [http://localhost:8000](http://localhost:8000)
- **OpenAPI Documentation:** [http://localhost:8000/api/openapi.json](http://localhost:8000/api/openapi.json)

---

## 🛠️ API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/skills` | List all skill categories and skills |
| `GET` | `/api/skill/:id?level={level}` | Retrieve skill metadata and selected level |
| `POST` | `/api/chat` | Send a query to the AI Tutor with chat history |
| `GET` | `/api/roadmap/:skill/:level` | Get ordered roadmap topics with duration counters |
| `GET` | `/api/resources/:skill/:level` | Curated YouTube videos, books, and articles |
| `GET` | `/api/test/:skill/:level` | Diagnostic quiz questions with explanations |
| `POST` | `/api/progress` | Save topic completion and quiz results |
| `GET` | `/api/progress/:skill/:level` | Retrieve user progress |
| `GET` | `/api/health` | Service health status and uptime |

---

## 🧪 Testing

Run automated backend unit tests:
```bash
node --test server/test/api.test.js
```

---

## 🐳 Docker Deployment

Run the complete containerized stack:
```bash
docker-compose up --build -d
```
The application will be served at `http://localhost:8000`.
