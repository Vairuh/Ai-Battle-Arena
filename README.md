# ⚔️ AI Battle Arena

Send one prompt, get two independent AI answers, and let a third AI judge the fight. AI Battle Arena runs the same question through two different LLMs in parallel, then hands both answers to a judge model that scores each one out of 10 with reasoning — turning "which model is better at this?" into something you can actually see, side by side.

![TypeScript](https://img.shields.io/badge/TypeScript-Backend-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![LangGraph](https://img.shields.io/badge/LangGraph-Orchestration-1C3C3C)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)

## ✨ Features

- **Parallel multi-model battles** — Every prompt is sent simultaneously to **Mistral** and **Cohere**, so both answers come back on equal footing rather than one after another.
- **LLM-as-judge scoring** — A third model, **Gemini**, is wired up as an impartial judge through a dedicated LangChain agent with a **Zod-defined structured output schema** — it returns a 0–10 score and written reasoning for *each* solution, not just a free-text opinion.
- **Explicit graph orchestration** — The whole flow (generate two solutions → judge them) is modeled as a real **LangGraph `StateGraph`**, not a chain of manual function calls, with shared, typed state flowing between nodes.
- **Multi-conversation workspace** — A sidebar tracks multiple "Arenas," each holding its own history of battles, so you can compare models across several different prompts in one session.
- **Graceful offline fallback** — If the backend is unreachable, the frontend transparently falls back to a local mock battle generator instead of showing a broken UI — handy for demos or frontend-only work.
- **Hand-rolled markdown rendering** — Each model's markdown-formatted answer (headings, numbered points, bold text) is parsed into structured cards by a small custom parser, without pulling in a markdown library.

## 🛠️ Tech Stack

**Backend**
- Node.js & Express 5 (TypeScript)
- LangGraph (`StateGraph`) — explicit agent orchestration
- LangChain — model integrations and agent creation
- `@langchain/google`, `@langchain/mistralai`, `@langchain/cohere` — Gemini, Mistral, and Cohere providers
- Zod — structured output schema for the judge's verdict
- dotenv, cors

**Frontend**
- React 19 (Vite)
- Tailwind CSS with a custom monochrome design token system
- Axios

## ⚙️ How It Works

1. **Prompt submitted** — The user types a question into the chat input; the frontend POSTs it to the backend's `/invoke` endpoint.
2. **Solution node** — The LangGraph `solution` node fires the prompt at Mistral and Cohere **in parallel** via `Promise.all`, and stores both answers in shared graph state.
3. **Judge node** — The `judge` node builds a LangChain agent on Gemini with a Zod schema forcing structured output (`solution_1_score`, `solution_2_score`, plus reasoning for each), and asks it to evaluate both solutions against the original prompt.
4. **Graph resolves** — The compiled graph runs `START → solution → judge → END` and returns the prompt, both solutions, and the judge's verdict as one JSON payload.
5. **Rendered side by side** — The frontend parses both models' markdown output into structured sections and displays them in a three-column layout: Solution 1, Solution 2, and the judge's scored verdict.

## 📁 Project Structure

```
AI-Battle-Arena/
├── Backend/
│   ├── server.ts                       # Entry point
│   └── src/
│       ├── app.ts                       # Express app, CORS, routes
│       ├── config/config.ts             # Loads API keys from .env
│       └── services/
│           ├── models.service.ts         # Gemini, Mistral, Cohere model instances
│           └── graph.ai.service.ts       # LangGraph StateGraph — solution + judge nodes
└── Frontend/
    └── src/
        ├── app/App.jsx                   # Sidebar, arena feed, layout
        └── component/
            ├── ChatInterface.jsx          # Input box, API call, offline fallback
            ├── ArenaResponse.jsx          # Markdown parser + 3-column battle display
            └── UserMessage.jsx            # User prompt bubble
```

## 🏃 Getting Started

### Prerequisites
- Node.js v18+
- API keys for [Google Gemini](https://aistudio.google.com/), [Mistral AI](https://console.mistral.ai/), and [Cohere](https://dashboard.cohere.com/)

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/ai-battle-arena.git
cd ai-battle-arena
```

### 2. Backend setup
```bash
cd Backend
npm install
```

Create a `.env` file in `Backend/`:
```env
GOOGLE_API_KEY=your_gemini_key
MISTRAL_API_KEY=your_mistral_key
COHERE_API_KEY=your_cohere_key
```

Start the backend:
```bash
npm run dev
```
Runs on `http://localhost:3000`.

### 3. Frontend setup
```bash
cd ../Frontend
npm install
npm run dev
```

### 4. Open the app
Visit `http://localhost:5173` and submit a prompt to start a battle.

## 🚧 Known Limitations

- **No persistence** — Conversations live only in React state; refreshing the page clears all arena history. Worth adding local storage or a backend database as a next step.
- **Hardcoded backend URL** — The frontend calls `http://localhost:3000/invoke` directly rather than through an environment variable, so it currently assumes both services run locally.
- **No auth or rate limiting** — Anyone with access to the running backend can invoke it; fine for local use, would need addressing before any public deployment.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
