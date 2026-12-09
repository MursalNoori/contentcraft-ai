# ContentCraft AI

**An AI-powered content writing application built with React, TypeScript, FastAPI, and Ollama.**

ContentCraft AI is an open-source AI writing project designed to help users generate articles and written content using a locally hosted language model.

The application uses Ollama and Qwen 3.5 4B for local AI generation, avoiding paid AI API dependencies.

## Features

### Implemented
- React and TypeScript frontend.
- Material UI dashboard and responsive layout.
- FastAPI backend.
- Local AI integration using Ollama.
- Article generation from user-provided topics.
- Loading and error states.
- Copy generated articles to clipboard.

### Planned
- Multiple content types (blogs, essays, social media posts, etc.).
- Writing tone and language selection.
- Article length and formatting controls.
- Document management and generation history.
- SEO optimization tools.
- User authentication and personal workspaces.
- Online deployment.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend framework |
| TypeScript | Frontend programming language |
| Vite | Frontend development and build tool |
| Material UI | UI component library |
| Python | Backend programming language |
| FastAPI | Backend API framework |
| Ollama | Local AI model runtime |
| Qwen 3.5 4B | Language model |

## Project Structure

```text
contentcraft-ai/
│
├── agents/
│
├── backend/
│   ├── app/
│   │   ├── agents/
│   │   ├── routes/
│   │   ├── services/
│   │   └── main.py
│   │
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.tsx
│   │
│   ├── package.json
│   ├── package-lock.json
│   ├── .env.example
│   └── index.html
│
├── memory/
├── tools/
├── .gitignore
├── README.md
├── main.py
└── requirements.txt
```

## Prerequisites

Install the following before starting:

- Python 3.12 or later
- Node.js 22 or later
- npm
- Git
- Ollama
- Qwen 3.5 4B model

Download Ollama: https://ollama.com/

Download Node.js: https://nodejs.org/

Download Python: https://www.python.org/downloads/

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/MursalNoori/contentcraft-ai.git

cd contentcraft-ai
```

### 2. Set up the Python environment

**Windows CMD:**

```cmd
python -m venv .venv
.venv\Scripts\activate
```

**Windows PowerShell:**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

### 3. Install backend dependencies

From the project root:

```bash
pip install -r backend/requirements.txt
```

If the backend requirements file is not available, install the dependencies listed in it:

```bash
pip install fastapi "uvicorn[standard]" ollama
```

### 4. Install and configure Ollama

Install Ollama and download the model:

```bash
ollama pull qwen3.5:4b
```

Make sure Ollama is running.

Check the installed model:

```bash
ollama list
```

### 5. Start the backend

From the project root:

```bash
python -m uvicorn backend.app.main:app --reload
```

Backend URL:

http://localhost:8000

API documentation:

http://localhost:8000/docs

Health check:

http://localhost:8000/health

### 6. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:8000
```

You can use `.env.example` as a template.

### 7. Start the frontend

```bash
npm run dev
```

Open the application:

http://localhost:5173

## Development Workflow

Three services are needed for local AI generation:

1. Ollama runs the local language model.
2. FastAPI handles API requests and communicates with Ollama.
3. React provides the user interface.

### Build the frontend

```bash
cd frontend
npm run build
```

### Run frontend lint checks

```bash
cd frontend
npm run lint
```

## API

### Generate Article

**Endpoint:**

```http
POST /api/generate
```

**Request:**

```json
{
  "topic": "How artificial intelligence is transforming education"
}
```

**Response:**

```json
{
  "topic": "How artificial intelligence is transforming education",
  "content": "Generated article content..."
}
```

## Configuration and Security

- Keep `.env` files containing local configuration out of Git.
- Never commit API keys, passwords, or private credentials.
- Keep `.env.example` updated with required environment variable names.
- Do not expose the Ollama service directly to the public internet.
- The local AI model requires Ollama to be running.

## Deployment

The frontend and backend are separate applications.

The frontend can be deployed to a hosting provider such as Vercel.

The backend initially runs locally and requires access to the Ollama model. Online AI generation will require a securely accessible backend and an available machine running the model.

## Contribution

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Test your changes.
5. Submit a pull request.

## Author

**Mursal Noori**

GitHub: https://github.com/MursalNoori

Repository: https://github.com/MursalNoori/contentcraft-ai

## License

No license has been selected yet. All rights are reserved unless a license is added to this repository.