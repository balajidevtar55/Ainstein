import React from "react";
import { RefreshCw, CheckCircle, AlertCircle, Sparkles } from "lucide-react";
import { parseStreamingText } from "../utils/parseStream";
import "./LearningCard.css";

export function LearningCard({ card, onRetry, cardNumber }) {
  const { status, rawStream, title, concept, funFact, errorMessage } = card;

  const live = status === "streaming" ? parseStreamingText(rawStream || "") : null;

  const displayTitle = status === "done" ? title : live?.title || "";
  const displayConcept = status === "done" ? concept : live?.concept || "";
  const displayFunFact = status === "done" ? funFact : live?.funFact || "";

  return (
    <div className={`card card--${status}`}>
      <div className="card__badge">
        {status === "done" && <CheckCircle size={12} />}
        {status === "error" && <AlertCircle size={12} />}
        {status === "streaming" && <Sparkles size={12} className="spin" />}
        <span>Card {cardNumber}</span>
      </div>

      {status === "pending" && (
        <div className="card__skeleton">
          <div className="skeleton-line skeleton-title" />
          <div className="skeleton-line" />
          <div className="skeleton-line skeleton-short" />
          <div className="skeleton-line skeleton-short" />
          <div className="skeleton-divider" />
          <div className="skeleton-line" />
        </div>
      )}

      {(status === "streaming" || status === "done") && (
        <div className="card__content">
          <h2 className="card__title">
            {displayTitle || <span className="placeholder">Generating title...</span>}
            {status === "streaming" && !displayTitle && <span className="cursor" />}
          </h2>

          <div className="card__section">
            <span className="card__label">Key Concept</span>
            <p className="card__text">
              {displayConcept || <span className="placeholder">Generating concept...</span>}
              {status === "streaming" && displayTitle && !displayConcept && <span className="cursor" />}
            </p>
          </div>

          {(displayFunFact || status === "done") && (
            <div className="card__section card__section--fact">
              <span className="card__label card__label--fact">⚡ Fun Fact</span>
              <p className="card__text card__text--fact">
                {displayFunFact}
                {status === "streaming" && displayConcept && !displayFunFact && <span className="cursor" />}
              </p>
            </div>
          )}
        </div>
      )}

      {status === "error" && (
        <div className="card__error">
          <div className="card__error-icon">
            <AlertCircle size={28} />
          </div>
          <h3 className="card__error-title">Generation Failed</h3>
          <p className="card__error-msg">
            {errorMessage || "Something went wrong generating this card."}
          </p>
          <button className="card__retry-btn" onClick={() => onRetry(card.index)}>
            <RefreshCw size={14} />
            Retry Card {cardNumber}
          </button>
        </div>
      )}

      {status === "done" && <div className="card__done-glow" />}
    </div>
  );
}
