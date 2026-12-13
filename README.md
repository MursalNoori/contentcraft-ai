# 🚀 ContentCraft AI

**AI-powered content creation platform built with React, TypeScript, Python, FastAPI, and Google Gemini.**

ContentCraft AI helps users create written content using Generative AI. It provides customizable content generation with options for content type, writing tone, length, and target audience.

🌐 **Live Demo:** https://contentcraft-ai-rho.vercel.app/

💻 **GitHub Repository:** https://github.com/MursalNoori/contentcraft-ai

## ✨ Current Features

- AI-powered content generation
- Multiple content types:
  - Blog Posts
  - Essays
  - Social Media Posts
  - Product Descriptions
- Customizable writing tones
- Short, medium, and long content lengths
- Audience-specific generation
- Responsive React user interface
- Google Gemini cloud AI integration
- Local AI development support with Ollama and Qwen

## 🛠️ Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| UI | Material UI |
| Backend | Python, FastAPI |
| Cloud AI | Google Gemini |
| Local AI | Ollama, Qwen |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## 🏗️ Architecture

The production application uses this architecture:

```text
User
  |
  v
React + TypeScript Frontend
  |
  v
FastAPI Backend (Render)
  |
  v
Google Gemini API
  |
  v
Generated Content
```

The frontend is deployed on Vercel, while the backend is hosted on Render.

## 🚀 Run Locally

### Prerequisites

- Python 3.12+
- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/MursalNoori/contentcraft-ai.git
cd contentcraft-ai
```

### 2. Set up the backend

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r backend/requirements.txt
```

Configure your backend environment variables in `backend/.env`.

Example:

```env
AI_PROVIDER=gemini
GEMINI_API_KEY=your_api_key
GEMINI_MODEL=your_configured_model
```

Never commit your actual API key.

Start the backend from the project root:

```bash
python -m uvicorn backend.app.main:app --reload
```

Backend API documentation:

http://127.0.0.1:8000/docs

### 3. Set up the frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Create a `.env` file in the frontend folder:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open:

http://localhost:5173

## 🔮 Roadmap

The next development phase focuses on expanding ContentCraft AI into an AI marketing and SEO platform.

Planned features:

- Professional marketing dashboard
- AI marketing workflows
- SEO-focused content generation
- Keyword research and optimization
- Reusable content templates
- Content history and document management
- Advanced content optimization

Design and product inspiration: Copy.ai and Writesonic.

## 🎯 Project Goal

This project is part of my journey toward becoming an AI Engineer. It is an opportunity to develop practical skills in full-stack development, Generative AI, API integration, and cloud deployment.

## 📌 Project Status

**Actively developing.**

Feedback, suggestions, and contributions are welcome!

---

Made with ❤️ using React, Python, and Generative AI.