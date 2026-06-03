import {
  Award,
  CalendarRange,
  Clock3,
  Flame,
  Leaf,
  ListChecks,
  TrendingUp,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import EmptyState from "../components/EmptyState.jsx";
import LoadingState from "../components/LoadingState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import api from "../utils/api.js";
import {
  formatDuration,
  formatMonthLabel,
  formatShortDate,
  shiftDate,
  shiftYear,
  toDateInputValue,
} from "../utils/date.js";

const categoryCards = [
  { key: "Easy", icon: Leaf, className: "easy-card" },
  { key: "Hard", icon: Flame, className: "hard-card" },
  { key: "Extraordinary", icon: Award, className: "extraordinary-card" },
];

const periodOptions = [
  { key: "day", label: "Day" },
  { key: "week", label: "Week" },
  { key: "month", label: "Month" },
  { key: "year", label: "Year" },
];

const rangeOptions = [
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
  { key: "year", label: "1 year" },
  { key: "all", label: "All time" },
];

function getPresetRange(preset) {
  const endDate = toDateInputValue();
  if (preset === "7d") return { startDate: shiftDate(endDate, -6), endDate };
  if (preset === "year") return { startDate: shiftYear(endDate, -1), endDate };
  if (preset === "all") return { startDate: "2000-01-01", endDate };
  return { startDate: shiftDate(endDate, -29), endDate };
}

function getPeriodConfig(period, insights) {
  if (period === "week") {
    return {
      title: "Weekly breakdown",
      eyebrow: "Week by week",
      data: insights.weekWise,
      label: (item) =>
        `${formatShortDate(item.weekStart)} - ${formatShortDate(item.weekEnd)}`,
    };
  }

  if (period === "month") {
    return {
      title: "Monthly breakdown",
      eyebrow: "Month by month",
      data: insights.monthWise,
      label: (item) => formatMonthLabel(item.month),
    };
  }

  if (period === "year") {
    return {
      title: "Yearly breakdown",
      eyebrow: "Year by year",
      data: insights.yearWise,
      label: (item) => item.year,
    };
  }

  return {
    title: "Daily breakdown",
    eyebrow: "Day by day",
    data: insights.dayWise,
    label: (item) => formatShortDate(item.date),
  };
}

export default function Insights() {
  const defaultRange = getPresetRange("30d");
  const [range, setRange] = useState(defaultRange);
  const [preset, setPreset] = useState("30d");
  const [period, setPeriod] = useState("day");
  const [insights, setInsights] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setIsLoading(true);
    setError("");
    api
      .get("/efforts/insights", { params: range })
      .then(({ data }) => setInsights(data))
      .catch((requestError) =>
        setError(
          requestError.response?.data?.message || "Could not load your insights.",
        ),
      )
      .finally(() => setIsLoading(false));
  }, [range]);

  const periodConfig = useMemo(
    () => (insights ? getPeriodConfig(period, insights) : null),
    [insights, period],
  );

  const chartData = useMemo(
    () =>
      periodConfig?.data.map((item) => ({
        label: periodConfig.label(item),
        efforts: item.total,
        minutes: item.totalMinutes,
      })) || [],
    [periodConfig],
  );

  function selectPreset(nextPreset) {
    setPreset(nextPreset);
    setRange(getPresetRange(nextPreset));
  }

  function updateDate(event) {
    const { name, value } = event.target;
    setPreset("custom");
    setRange((current) => ({ ...current, [name]: value }));
  }

  const activeDays = insights?.dayWise.length || 0;
  const averageMinutes = activeDays
    ? Math.round(insights.totals.totalMinutes / activeDays)
    : 0;

  return (
    <div className="page">
      <PageHeader
        eyebrow="See the pattern"
        title="Insights"
        description="Explore your effort by day, week, month, or year."
      />

      <section className="insight-filter-card">
        <div className="filter-card-title">
          <CalendarRange size={18} />
          <strong>Choose a date range</strong>
        </div>
        <div className="filter-row" aria-label="Quick insight date ranges">
          {rangeOptions.map((option) => (
            <button
              type="button"
              className={`filter-chip ${
                preset === option.key ? "selected" : ""
              }`}
              key={option.key}
              onClick={() => selectPreset(option.key)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div className="date-range-grid">
          <label>
            <span>From</span>
            <input
              type="date"
              name="startDate"
              value={range.startDate}
              max={range.endDate}
              onChange={updateDate}
            />
          </label>
          <label>
            <span>To</span>
            <input
              type="date"
              name="endDate"
              value={range.endDate}
              min={range.startDate}
              onChange={updateDate}
            />
          </label>
        </div>
      </section>

      {error && <p className="error-banner">{error}</p>}
      {isLoading ? (
        <LoadingState label="Finding your patterns..." />
      ) : (
        insights && (
          <>
            <section className="insight-overview-grid">
              <article className="overview-card">
                <span>
                  <ListChecks size={17} />
                </span>
                <p>Total efforts</p>
                <strong>{insights.totals.efforts}</strong>
              </article>
              <article className="overview-card">
                <span>
                  <Clock3 size={17} />
                </span>
                <p>Total time</p>
                <strong>{formatDuration(insights.totals.totalMinutes)}</strong>
              </article>
              <article className="overview-card">
                <span>
                  <CalendarRange size={17} />
                </span>
                <p>Active days</p>
                <strong>{activeDays}</strong>
              </article>
              <article className="overview-card">
                <span>
                  <TrendingUp size={17} />
                </span>
                <p>Avg. active day</p>
                <strong>{formatDuration(averageMinutes)}</strong>
              </article>
            </section>

            <section className="highlight-card">
              <div className="highlight-icon">
                <TrendingUp size={22} />
              </div>
              <div>
                <p className="eyebrow">Most active day</p>
                <h2>
                  {insights.bestDay
                    ? formatShortDate(insights.bestDay.date)
                    : "Still ahead"}
                </h2>
                <p>
                  {insights.bestDay
                    ? `${insights.bestDay.total} efforts · ${formatDuration(
                        insights.bestDay.totalMinutes,
                      )}`
                    : "Add a few efforts to reveal your strongest day."}
                </p>
              </div>
            </section>

            <section className="section-block">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Difficulty mix</p>
                  <h2>Category totals</h2>
                </div>
                <span className="soft-pill">
                  {insights.totals.efforts} total
                </span>
              </div>
              <div className="insight-category-grid">
                {categoryCards.map(({ key, icon: Icon, className }) => (
                  <article className={`summary-card ${className}`} key={key}>
                    <span className="summary-icon">
                      <Icon size={18} />
                    </span>
                    <p>{key}</p>
                    <strong>{insights.totals.categoryCounts[key]}</strong>
                  </article>
                ))}
              </div>
            </section>

            <section className="section-block">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">Change the view</p>
                  <h2>Effort rhythm</h2>
                </div>
              </div>
              <div className="period-selector" aria-label="Insight period">
                {periodOptions.map((option) => (
                  <button
                    type="button"
                    key={option.key}
                    className={period === option.key ? "selected" : ""}
                    onClick={() => setPeriod(option.key)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </section>

            <section className="chart-card">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">{periodConfig.eyebrow}</p>
                  <h2>{periodConfig.title}</h2>
                </div>
                <span className="chart-legend">
                  <span />
                  Efforts
                </span>
              </div>
              {chartData.length ? (
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{ top: 8, right: 4, left: -30 }}
                    >
                      <CartesianGrid
                        stroke="#e9e7df"
                        strokeDasharray="4 4"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="label"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "#77766f", fontSize: 11 }}
                      />
                      <YAxis
                        allowDecimals={false}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: "#77766f", fontSize: 11 }}
                      />
                      <Tooltip
                        cursor={{ fill: "#f3f0e8" }}
                        formatter={(value, name) => [
                          name === "minutes" ? formatDuration(value) : value,
                          name === "minutes" ? "Time" : "Efforts",
                        ]}
                        contentStyle={{
                          border: "none",
                          borderRadius: "12px",
                          boxShadow: "0 8px 24px rgba(35, 48, 42, 0.12)",
                        }}
                      />
                      <Bar
                        dataKey="efforts"
                        fill="#315a4a"
                        radius={[8, 8, 3, 3]}
                        maxBarSize={30}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyState
                  title="No insights for this range"
                  description="Choose another date range or add an effort."
                />
              )}
            </section>

            {periodConfig.data.length > 0 && (
              <section className="section-block">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">{periodConfig.eyebrow}</p>
                    <h2>Detailed summary</h2>
                  </div>
                </div>
                <div className="week-list">
                  {[...periodConfig.data].reverse().map((item) => (
                    <article className="week-card" key={item.key}>
                      <div>
                        <p>{periodConfig.label(item)}</p>
                        <strong>
                          {item.total} {item.total === 1 ? "effort" : "efforts"}
                        </strong>
                      </div>
                      <span>
                        <Clock3 size={15} />
                        {formatDuration(item.totalMinutes)}
                      </span>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </>
        )
      )}
    </div>
  );
}
