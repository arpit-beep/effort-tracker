import {
  Award,
  CalendarDays,
  Check,
  Flame,
  Leaf,
  Mic,
  MicOff,
  Timer,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../components/PageHeader.jsx";
import api from "../utils/api.js";
import { toDateInputValue } from "../utils/date.js";

const categories = [
  {
    name: "Easy",
    description: "Light lift",
    icon: Leaf,
  },
  {
    name: "Hard",
    description: "Took focus",
    icon: Flame,
  },
  {
    name: "Extraordinary",
    description: "Above & beyond",
    icon: Award,
  },
];

const timeOptions = [15, 30, 60, 90];

export default function AddEffort() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    date: toDateInputValue(),
    description: "",
    category: "Easy",
    durationMinutes: 30,
    notes: "",
  });
  const [isListening, setIsListening] = useState(false);
  const [speechMessage, setSpeechMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const SpeechRecognition = useMemo(
    () =>
      window.SpeechRecognition ||
      window.webkitSpeechRecognition ||
      undefined,
    [],
  );

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function startListening() {
    if (!SpeechRecognition) {
      setSpeechMessage("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.continuous = false;
    setSpeechMessage("Listening...");
    setIsListening(true);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setForm((current) => ({
        ...current,
        description: current.description
          ? `${current.description} ${transcript}`
          : transcript,
      }));
      setSpeechMessage("Added to your entry.");
    };

    recognition.onerror = () => {
      setSpeechMessage("I could not hear that. Please try again.");
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.description.trim()) {
      setError("Tell us what you did before saving.");
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post("/efforts", {
        ...form,
        durationMinutes: Number(form.durationMinutes),
      });
      navigate("/", { state: { added: true } });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not save your effort. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Make it count"
        title="Add an effort"
        description="Capture what you did while it is still fresh."
      />

      <form className="effort-form" onSubmit={handleSubmit}>
        <div className="form-card">
          <label className="field-label" htmlFor="date">
            <CalendarDays size={17} />
            Date
          </label>
          <input
            className="text-input"
            type="date"
            id="date"
            name="date"
            value={form.date}
            onChange={updateField}
            required
          />
        </div>

        <div className="form-card">
          <div className="field-label-row">
            <label className="field-label" htmlFor="description">
              What did I do?
            </label>
            <button
              type="button"
              className={`speech-button ${isListening ? "is-listening" : ""}`}
              onClick={startListening}
            >
              {isListening ? <MicOff size={16} /> : <Mic size={16} />}
              {isListening ? "Listening" : "Speak"}
            </button>
          </div>
          <textarea
            className="text-area description-area"
            id="description"
            name="description"
            value={form.description}
            onChange={updateField}
            maxLength={300}
            placeholder="Finished the presentation, went for a run..."
            required
          />
          <div className="field-help-row">
            <span>{speechMessage}</span>
            <span>{form.description.length}/300</span>
          </div>
        </div>

        <fieldset className="form-card">
          <legend className="field-label">How did it feel?</legend>
          <div className="category-selector">
            {categories.map(({ name, description, icon: Icon }) => (
              <button
                type="button"
                key={name}
                className={`category-option category-option-${name.toLowerCase()} ${
                  form.category === name ? "selected" : ""
                }`}
                onClick={() =>
                  setForm((current) => ({ ...current, category: name }))
                }
              >
                <span className="category-option-icon">
                  <Icon size={18} />
                </span>
                <span>
                  <strong>{name}</strong>
                  <small>{description}</small>
                </span>
                {form.category === name && <Check size={16} />}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="form-card">
          <label className="field-label" htmlFor="durationMinutes">
            <Timer size={17} />
            Time spent
          </label>
          <div className="time-options">
            {timeOptions.map((minutes) => (
              <button
                type="button"
                key={minutes}
                className={`time-chip ${
                  Number(form.durationMinutes) === minutes ? "selected" : ""
                }`}
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    durationMinutes: minutes,
                  }))
                }
              >
                {minutes < 60 ? `${minutes}m` : `${minutes / 60}h`}
              </button>
            ))}
            <div className="custom-time">
              <input
                type="number"
                id="durationMinutes"
                name="durationMinutes"
                min="0"
                max="1440"
                value={form.durationMinutes}
                onChange={updateField}
                aria-label="Custom time in minutes"
              />
              <span>min</span>
            </div>
          </div>
        </div>

        <div className="form-card">
          <label className="field-label" htmlFor="notes">
            Notes or reflection <span className="optional-label">Optional</span>
          </label>
          <textarea
            className="text-area"
            id="notes"
            name="notes"
            value={form.notes}
            onChange={updateField}
            maxLength={1000}
            placeholder="How did it feel? What would you do differently?"
          />
        </div>

        {error && <p className="error-banner">{error}</p>}

        <button
          className="primary-button submit-button"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Saving..." : "Save effort"}
        </button>
      </form>
    </div>
  );
}
