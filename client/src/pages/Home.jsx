import {
  ArrowRight,
  Award,
  Flame,
  Leaf,
  ListChecks,
  Plus,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EffortItem from "../components/EffortItem.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LoadingState from "../components/LoadingState.jsx";
import api from "../utils/api.js";
import {
  formatLongDate,
  toDateInputValue,
} from "../utils/date.js";

const categoryCards = [
  { key: "Easy", label: "Easy", icon: Leaf, className: "easy-card" },
  { key: "Hard", label: "Hard", icon: Flame, className: "hard-card" },
  {
    key: "Extraordinary",
    label: "Extraordinary",
    icon: Award,
    className: "extraordinary-card",
  },
];

export default function Home() {
  const today = toDateInputValue();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/efforts/today", { params: { date: today } })
      .then(({ data }) => setSummary(data))
      .catch(() => setError("Could not load today's efforts."));
  }, [today]);

  return (
    <div className="page">
      <section className="home-hero">
        <p className="hero-date">{formatLongDate(today)}</p>
        <h1>
          Small effort,
          <br />
          meaningful progress.
        </h1>
        <p className="hero-copy">
          Keep a simple record of the work you showed up for today.
        </p>
        <Link to="/add" className="primary-button hero-button">
          <Plus size={19} />
          Add today&apos;s effort
        </Link>
      </section>

      {error && <p className="error-banner">{error}</p>}
      {!summary && !error ? (
        <LoadingState />
      ) : (
        summary && (
          <>
            <section className="section-block">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">At a glance</p>
                  <h2>Today&apos;s effort</h2>
                </div>
                <div className="today-total">
                  <strong>{summary.total}</strong>
                  <span>{summary.total === 1 ? "entry" : "entries"}</span>
                </div>
              </div>

              <div className="summary-grid">
                <article className="summary-card total-card">
                  <span className="summary-icon">
                    <ListChecks size={18} />
                  </span>
                  <p>Total efforts</p>
                  <strong>{summary.total}</strong>
                </article>
                {categoryCards.map(
                  ({ key, label, icon: Icon, className }) => (
                    <article
                      className={`summary-card ${className}`}
                      key={key}
                    >
                      <span className="summary-icon">
                        <Icon size={18} />
                      </span>
                      <p>{label}</p>
                      <strong>{summary.categoryCounts[key]}</strong>
                    </article>
                  ),
                )}
              </div>
            </section>

            <section className="section-block">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Your log</p>
                  <h2>Recent today</h2>
                </div>
                {summary.efforts.length > 0 && (
                  <Link to="/history" className="icon-link" aria-label="History">
                    <ArrowRight size={20} />
                  </Link>
                )}
              </div>

              <div className="effort-list">
                {summary.efforts.length ? (
                  summary.efforts.slice(0, 3).map((effort) => (
                    <EffortItem effort={effort} key={effort._id} />
                  ))
                ) : (
                  <EmptyState
                    title="A fresh day"
                    description="Add what you worked on, even if it felt small."
                    showAction
                  />
                )}
              </div>
            </section>
          </>
        )
      )}
    </div>
  );
}
