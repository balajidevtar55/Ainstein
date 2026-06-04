# Ainstein — AI Learning Card Generator

A real-time AI-powered learning card generator that streams 3 educational cards over WebSocket, one by one, as they are generated. Powered by Google Gemini.

---

## Prerequisites

- Node.js v18+
- A Gemini API key ([get one here](https://aistudio.google.com/app/apikey))

---

## Getting Started

### 1. Clone and set up

```bash
git clone https://github.com/balajidevtar55/Ainstein.git
cd ainstein
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and paste your Gemini API key:

```
GEMINI_API_KEY=AIza...
PORT=4000
```

Start the backend:

```bash
npm run dev
```

The server starts at `http://localhost:4000` with WebSocket on `ws://localhost:4000`.

### 3. Frontend setup

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173`.

---

## Using the App

1. Type a topic — e.g. "Photosynthesis", "Newton's Laws", "Machine Learning"
2. Click **Generate Cards**
3. Watch 3 learning cards stream in one by one

### Testing error handling

Toggle **"Simulate Card 3 failure"** before clicking Generate:
- Cards 1 and 2 generate successfully
- Card 3 fails with an error state and a **Retry** button
- Retry reuses the same WebSocket connection and succeeds
- Cards 1 and 2 stay untouched throughout

---

## Project Structure

```
ainstein/
├── backend/
│   └── src/
│       ├── app.js
│       ├── controllers/cardController.js
│       ├── routes/cardRoutes.js
│       ├── services/
│       │   ├── websocketService.js
│       │   ├── cardService.js
│       │   └── aiService.js            ← Gemini streaming here
│       ├── models/cardModel.js
│       └── utils/wsMessages.js
│
└── frontend/
    └── src/
        ├── App.jsx
        ├── hooks/
        │   ├── useWebSocket.js
        │   └── useCardGenerator.js
        ├── components/
        │   ├── LearningCard.jsx
        │   └── WSStatusBar.jsx
        └── utils/parseStream.js
```

---

## WebSocket Architecture

The WebSocket server is attached to the same `http.Server` instance as Express — both run on port 4000. No separate port needed.

Each message has an `action` field the controller dispatches on:

| Action | Payload | Description |
|--------|---------|-------------|
| `generate` | `{ topic, failMode }` | Generate all 3 cards |
| `retry` | `{ topic, cardIndex }` | Re-generate one failed card |

Server → Client message types:

| Type | When |
|------|------|
| `card_start` | Card began generating |
| `card_chunk` | Text fragment from Gemini |
| `card_done` | Card finished — parsed fields included |
| `card_error` | Card failed — error message included |
| `all_done` | All cards finished |
| `fatal_error` | Connection-level error |

Gemini's `generateContentStream` yields chunks which are forwarded immediately over the socket. The frontend parses partial text live so content appears word by word.

---

## Error Handling

Failures are card-level, not connection-level. When Card 3 fails:
- Only Card 3's state changes to `"error"`
- Cards 1 and 2 are frozen after their `card_done` event — never mutated again
- The socket stays open
- `all_done` fires so the UI settles

Retry sends a `retry` action over the existing open socket. If the socket closed, the hook reconnects transparently and sends the action on `onOpen`.

---

## Tech Stack

| Layer | Choice |
|-------|--------|
| Frontend | React 18 + Vite |
| Styling | Vanilla CSS |
| Toasts | react-hot-toast |
| Backend | Node.js + Express |
| WebSocket | `ws` library |
| AI | Google Gemini 1.5 Flash |
