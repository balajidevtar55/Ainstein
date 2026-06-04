import React from "react";
import { Toaster } from "react-hot-toast";
import { Zap, BookOpen } from "lucide-react";
import { useCardGenerator } from "./hooks/useCardGenerator";
import { LearningCard } from "./components/LearningCard";
import { WSStatusBar } from "./components/WSStatusBar";
import "./styles/App.css";

export default function App() {
  const {
    cards,
    isGenerating,
    isComplete,
    topic,
    setTopic,
    failMode,
    setFailMode,
    wsStatus,
    generate,
    retry,
  } = useCardGenerator();

  function handleGenerate(e) {
    e.preventDefault();
    if (!topic.trim() || isGenerating) return;
    generate(topic, failMode);
  }

  const doneCount = cards.filter((c) => c.status === "done").length;
  const hasStarted = cards.some((c) => c.status !== "pending");

  return (
    <div className="app">
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />

      <header className="header">
        <div className="header__brand">
          <div className="header__logo">
            <BookOpen size={18} />
          </div>
          <span className="header__name">Ainstein</span>
        </div>
        <WSStatusBar status={wsStatus} />
      </header>

      <main className="main">
        <div className="hero">
          <div className="hero__eyebrow">
            <Zap size={13} />
            <span>AI Learning Card Generator</span>
          </div>
          <h1 className="hero__title">
            Turn any topic into
            <br />
            <span className="hero__accent">instant learning cards</span>
          </h1>
          <p className="hero__sub">
            Enter a topic below and watch 3 structured learning cards stream in
            one by one, powered by real-time WebSocket streaming.
          </p>
        </div>

        <form className="form" onSubmit={handleGenerate}>
          <div className="form__input-wrap">
            <input
              className="form__input"
              type="text"
              placeholder="e.g. Photosynthesis, Newton's Laws, Quantum Computing..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={isGenerating}
            />
            <button
              className="form__btn"
              type="submit"
              disabled={isGenerating || !topic.trim()}
            >
              {isGenerating ? (
                <>
                  <span className="btn-spinner" />
                  Generating...
                </>
              ) : (
                "Generate Cards"
              )}
            </button>
          </div>

          <div className="form__toggle-wrap">
            <label className="toggle">
              <input
                type="checkbox"
                checked={failMode}
                onChange={(e) => setFailMode(e.target.checked)}
                disabled={isGenerating}
              />
              <span className="toggle__track" />
              <span className="toggle__label">
                Simulate Card 3 failure
                <span className={`toggle__mode ${failMode ? "toggle__mode--fail" : "toggle__mode--success"}`}>
                  {failMode ? "Fail Mode" : "Success Mode"}
                </span>
              </span>
            </label>
          </div>
        </form>

        {hasStarted && (
          <div className="progress-wrap">
            <div className="progress-meta">
              <span>{doneCount} / 3 cards generated</span>
              {isComplete && <span className="progress-done">✓ Complete</span>}
            </div>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${(doneCount / 3) * 100}%` }}
              />
            </div>
          </div>
        )}

        {hasStarted && (
          <div className="cards-grid">
            {cards.map((card, i) => (
              <LearningCard
                key={card.index}
                card={card}
                cardNumber={i + 1}
                onRetry={retry}
              />
            ))}
          </div>
        )}

        {!hasStarted && (
          <div className="empty-hint">
            <div className="empty-hint__cards">
              {[0, 1, 2].map((i) => (
                <div key={i} className="empty-hint__card">
                  <div className="empty-hint__line" style={{ width: "60%" }} />
                  <div className="empty-hint__line" />
                  <div className="empty-hint__line" style={{ width: "80%" }} />
                </div>
              ))}
            </div>
            <p className="empty-hint__text">Your cards will appear here</p>
          </div>
        )}
      </main>
    </div>
  );
}
