import { Download, Save, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import EffortItem from "../components/EffortItem.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LoadingState from "../components/LoadingState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import api from "../utils/api.js";
import { formatLongDate } from "../utils/date.js";

const filters = ["All", "Easy", "Hard", "Extraordinary"];

export default function History() {
  const [efforts, setEfforts] = useState([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingEffort, setEditingEffort] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsLoading(true);
      setError("");
      api
        .get("/efforts", {
          params: {
            category: category === "All" ? undefined : category,
            search: search || undefined,
          },
        })
        .then(({ data }) => setEfforts(data))
        .catch(() => setError("Could not load your effort history."))
        .finally(() => setIsLoading(false));
    }, 250);

    return () => clearTimeout(timeout);
  }, [category, search, refreshKey]);

  function updateEditingField(event) {
    const { name, value } = event.target;
    setEditingEffort((current) => ({ ...current, [name]: value }));
  }

  async function saveEdit(event) {
    event.preventDefault();
    setError("");
    setIsSaving(true);

    try {
      await api.put(`/efforts/${editingEffort._id}`, {
        date: editingEffort.date,
        description: editingEffort.description,
        category: editingEffort.category,
        durationMinutes: Number(editingEffort.durationMinutes),
        notes: editingEffort.notes,
      });
      setEditingEffort(null);
      setRefreshKey((key) => key + 1);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not update this effort. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteEffort(effort) {
    const shouldDelete = window.confirm(
      `Delete "${effort.description}"? This cannot be undone.`,
    );
    if (!shouldDelete) return;

    setError("");
    try {
      await api.delete(`/efforts/${effort._id}`);
      setEfforts((current) =>
        current.filter((item) => item._id !== effort._id),
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not delete this effort. Please try again.",
      );
    }
  }

  const groupedEfforts = useMemo(
    () =>
      efforts.reduce((groups, effort) => {
        if (!groups[effort.date]) groups[effort.date] = [];
        groups[effort.date].push(effort);
        return groups;
      }, {}),
    [efforts],
  );

  return (
    <div className="page">
      <PageHeader
        eyebrow="Look back"
        title="History"
        description="Every effort deserves a place in the story."
        action={
          <a
            className="round-action"
            href="/api/efforts/export"
            aria-label="Export efforts to Excel"
            title="Export to Excel"
          >
            <Download size={19} />
          </a>
        }
      />

      <section className="history-controls">
        <label className="search-box">
          <Search size={18} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your efforts"
          />
        </label>
        <div className="filter-row" aria-label="Filter history by category">
          {filters.map((filter) => (
            <button
              type="button"
              className={`filter-chip ${category === filter ? "selected" : ""}`}
              key={filter}
              onClick={() => setCategory(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
      </section>

      {error && <p className="error-banner">{error}</p>}
      {isLoading ? (
        <LoadingState label="Loading your history..." />
      ) : efforts.length ? (
        <div className="history-groups">
          {Object.entries(groupedEfforts).map(([date, dayEfforts]) => (
            <section className="history-group" key={date}>
              <div className="history-date">
                <h2>{formatLongDate(date)}</h2>
                <span>{dayEfforts.length}</span>
              </div>
              <div className="effort-list">
                {dayEfforts.map((effort) => (
                  <EffortItem
                    effort={effort}
                    key={effort._id}
                    onEdit={setEditingEffort}
                    onDelete={deleteEffort}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No efforts found"
          description={
            search || category !== "All"
              ? "Try another search or category."
              : "Your saved efforts will collect here."
          }
          showAction={!search && category === "All"}
        />
      )}

      {editingEffort && (
        <div className="modal-backdrop" role="presentation">
          <section
            className="edit-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-effort-title"
          >
            <div className="edit-sheet-header">
              <div>
                <p className="eyebrow">Make a correction</p>
                <h2 id="edit-effort-title">Edit effort</h2>
              </div>
              <button
                type="button"
                className="round-action"
                onClick={() => setEditingEffort(null)}
                aria-label="Close edit form"
              >
                <X size={18} />
              </button>
            </div>

            <form className="edit-form" onSubmit={saveEdit}>
              <label className="field-label">
                Date
                <input
                  className="text-input"
                  type="date"
                  name="date"
                  value={editingEffort.date}
                  onChange={updateEditingField}
                  required
                />
              </label>
              <label className="field-label">
                What did I do?
                <textarea
                  className="text-area"
                  name="description"
                  value={editingEffort.description}
                  onChange={updateEditingField}
                  maxLength={300}
                  required
                />
              </label>
              <label className="field-label">
                Category
                <select
                  className="text-input"
                  name="category"
                  value={editingEffort.category}
                  onChange={updateEditingField}
                >
                  <option>Easy</option>
                  <option>Hard</option>
                  <option>Extraordinary</option>
                </select>
              </label>
              <label className="field-label">
                Time spent in minutes
                <input
                  className="text-input"
                  type="number"
                  name="durationMinutes"
                  min="0"
                  max="1440"
                  value={editingEffort.durationMinutes}
                  onChange={updateEditingField}
                />
              </label>
              <label className="field-label">
                Notes or reflection
                <textarea
                  className="text-area"
                  name="notes"
                  value={editingEffort.notes}
                  onChange={updateEditingField}
                  maxLength={1000}
                />
              </label>
              <button
                className="primary-button submit-button"
                type="submit"
                disabled={isSaving}
              >
                <Save size={17} />
                {isSaving ? "Saving..." : "Save changes"}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
