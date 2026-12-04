
import { useEffect, useMemo, useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";

import {
  Activity,
  Recycle,
  Trash2,
  TrendingUp,
  Leaf,
  Info,
  ArrowUpRight,
} from "lucide-react";

import { cityDemoSummary } from "../data/demoData";

import "./WasteAnalytics.css";

const COLORS = ["#527B60", "#D4A66A", "#7196A5", "#A58A78", "#9B9B83"];

function MetricCard({ title, value, unit, description, icon: Icon }) {
  return (
    <article className="analytics-metric">
      <div className="analytics-metric-top">
        <span>{title}</span>
        <div className="analytics-metric-icon">
          <Icon size={19} />
        </div>
      </div>

      <div className="analytics-metric-value">
        {value}
        <small>{unit}</small>
      </div>

      <p>{description}</p>
    </article>
  );
}

function ChartPanel({ label, title, children, note }) {
  return (
    <section className="analytics-panel">
      <div className="analytics-panel-heading">
        <div>
          <span className="section-kicker">{label}</span>
          <h2>{title}</h2>
        </div>
      </div>

      {children}

      {note && <p className="analytics-chart-note">{note}</p>}
    </section>
  );
}

function WasteAnalytics() {
  const [selectedMetric, setSelectedMetric] = useState("generated");

  const [sparkData, setSparkData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadSparkAnalytics() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/data/waste-analytics.json");

        if (!response.ok) {
          throw new Error("Could not load Spark analytics data.");
        }

        const data = await response.json();

        if (!data.summary || !Array.isArray(data.areas)) {
          throw new Error("The Spark analytics JSON has an invalid format.");
        }

        setSparkData(data);
      } catch (err) {
        setError(err.message || "Something went wrong while loading analytics.");
      } finally {
        setLoading(false);
      }
    }

    loadSparkAnalytics();
  }, []);

  const totals = useMemo(() => {
    if (!sparkData) {
      return {
        totalWaste: 0,
        totalRecyclable: 0,
        totalRecovered: 0,
        recoveryRate: 0,
      };
    }

    return {
      totalWaste: Number(sparkData.summary.totalDailyWaste || 0),
      totalRecyclable: Number(sparkData.summary.totalRecyclable || 0),
      totalRecovered: Number(sparkData.summary.totalRecovered || 0),
      recoveryRate: Number(sparkData.summary.overallRecoveryRate || 0),
    };
  }, [sparkData]);

  const compositionData = useMemo(() => {
    if (!sparkData) return [];

    const keys = [
      { key: "organic", name: "Organic waste" },
      { key: "plastic", name: "Plastic" },
      { key: "paper", name: "Paper" },
      { key: "glass", name: "Glass" },
      { key: "other", name: "Other waste" },
    ];

    return keys.map((item) => ({
      name: item.name,
      value: sparkData.areas.reduce(
        (sum, area) => sum + Number(area[item.key] || 0),
        0
      ),
    }));
  }, [sparkData]);

  const areaData = useMemo(() => {
    if (!sparkData) return [];

    return sparkData.areas.map((area) => ({
      name: area.area,
      generated: Number(area.dailyWaste || 0),
      recyclable: Number(area.recyclable || 0),
      recovered: Number(area.recovered || 0),
    }));
  }, [sparkData]);

  const selectedAreaMetric = useMemo(() => {
    const metricNames = {
      generated: "Waste generated",
      recyclable: "Recyclable waste",
      recovered: "Recovered waste",
    };

    return {
      title: metricNames[selectedMetric],
      key: selectedMetric,
    };
  }, [selectedMetric]);

  const recyclingRows = useMemo(() => {
    if (!sparkData) return [];

    return sparkData.areas
      .map((area) => ({
        areaId: area.area,
        areaName: area.area,
        recoveryRate: Number(area.recoveryRate || 0),
        recoveredWaste: Number(area.recovered || 0),
        recyclableWaste: Number(area.recyclable || 0),
      }))
      .sort((a, b) => b.recoveryRate - a.recoveryRate);
  }, [sparkData]);

  const totalComposition = compositionData.reduce(
    (sum, item) => sum + item.value,
    0
  );

  if (loading) {
    return (
      <div className="dashboard analytics-dashboard">
        <section className="welcome-section">
          <div>
            <div className="eyebrow">
              <span className="live-dot" />
              CITY WASTE INTELLIGENCE
            </div>

            <h1>
              Waste <span>analytics.</span>
            </h1>

            <p>Loading analytics processed by Apache Spark...</p>
          </div>
        </section>
      </div>
    );
  }

  if (error || !sparkData) {
    return (
      <div className="dashboard analytics-dashboard">
        <section className="welcome-section">
          <div>
            <div className="eyebrow">
              <span className="live-dot" />
              CITY WASTE INTELLIGENCE
            </div>

            <h1>
              Waste <span>analytics.</span>
            </h1>

            <p>Unable to load the Spark analytics dataset.</p>
          </div>
        </section>

        <div className="analytics-data-notice">
          <Info size={18} />

          <div>
            <strong>Data loading error</strong>
            <p>{error || "Spark analytics data is unavailable."}</p>
            <p>
              Make sure the file exists at public/data/waste-analytics.json
              and restart the Vite development server if necessary.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard analytics-dashboard">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <span className="live-dot" />
            CITY WASTE INTELLIGENCE
          </div>

          <h1>
            Waste <span>analytics.</span>
          </h1>

          <p>
            Explore waste generation, material composition and recovery
            performance across the 17 selected Jalandhar locations.
          </p>
        </div>

        <div className="date-chip">
          <Activity size={16} />
          Spark processed analytics
        </div>
      </section>

      <div className="analytics-data-notice">
        <Info size={18} />

        <div>
          <strong>Apache Spark + Scala analytics</strong>
          <p>
            These analytics are generated by a Scala application using
            Apache Spark SQL. Spark reads the CSV dataset, calculates
            city-wide statistics and area-wise recovery rates, and exports
            the processed results to JSON for this React dashboard.
            The underlying location-level data is simulated and is not
            verified municipal data or live sensor readings.
          </p>
        </div>
      </div>

      <section className="analytics-metrics-grid">
        <MetricCard
          title="Total waste generated"
          value={totals.totalWaste.toFixed(1)}
          unit="TPD"
          description="Combined across selected locations"
          icon={Trash2}
        />

        <MetricCard
          title="Recyclable waste"
          value={totals.totalRecyclable.toFixed(1)}
          unit="TPD"
          description="Estimated recyclable material"
          icon={Recycle}
        />

        <MetricCard
          title="Waste recovered"
          value={totals.totalRecovered.toFixed(1)}
          unit="TPD"
          description="Estimated material recovered"
          icon={Leaf}
        />

        <MetricCard
          title="Recovery rate"
          value={totals.recoveryRate.toFixed(1)}
          unit="%"
          description="Recovered ÷ recyclable waste"
          icon={TrendingUp}
        />
      </section>

      <section className="analytics-charts-grid">
        <ChartPanel
          label="LOCATION COMPARISON"
          title="Waste generation by area"
          note="Values are based on the hypothetical daily waste figures processed by Apache Spark."
        >
          <div className="analytics-chart-controls">
            <button
              className={selectedMetric === "generated" ? "selected" : ""}
              onClick={() => setSelectedMetric("generated")}
            >
              Generated
            </button>

            <button
              className={selectedMetric === "recyclable" ? "selected" : ""}
              onClick={() => setSelectedMetric("recyclable")}
            >
              Recyclable
            </button>

            <button
              className={selectedMetric === "recovered" ? "selected" : ""}
              onClick={() => setSelectedMetric("recovered")}
            >
              Recovered
            </button>
          </div>

          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={areaData}
                margin={{ top: 12, right: 12, left: -12, bottom: 55 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e8ece5"
                />

                <XAxis
                  dataKey="name"
                  angle={-35}
                  textAnchor="end"
                  interval={0}
                  height={75}
                  tick={{ fontSize: 10, fill: "#758278" }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{ fontSize: 11, fill: "#758278" }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  formatter={(value) => [
                    `${value} tonnes/day`,
                    selectedAreaMetric.title,
                  ]}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #e8ece5",
                  }}
                />

                <Bar
                  dataKey={selectedAreaMetric.key}
                  fill="#527B60"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={34}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel
          label="MATERIAL BREAKDOWN"
          title="Waste composition"
          note="Composition values are aggregated from the Spark-processed demonstration dataset."
        >
          <div className="composition-chart-layout">
            <div className="composition-donut">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={compositionData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={67}
                    outerRadius={96}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {compositionData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value, name) => [
                      `${Number(value).toFixed(1)} tonnes/day`,
                      name,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="donut-center">
                <strong>{totalComposition.toFixed(0)}</strong>
                <span>Total tonnes/day</span>
              </div>
            </div>

            <div className="composition-chart-legend">
              {compositionData.map((item, index) => {
                const percentage =
                  totalComposition > 0
                    ? (item.value / totalComposition) * 100
                    : 0;

                return (
                  <div className="composition-legend-item" key={item.name}>
                    <span
                      className="composition-legend-dot"
                      style={{
                        background: COLORS[index % COLORS.length],
                      }}
                    />

                    <span>{item.name}</span>

                    <strong>{percentage.toFixed(1)}%</strong>
                  </div>
                );
              })}
            </div>
          </div>
        </ChartPanel>
      </section>

      <section className="analytics-charts-grid">
        <ChartPanel
          label="RESOURCE RECOVERY"
          title="Recyclable vs recovered"
          note="Compares estimated recyclable material with the portion recovered in each selected area."
        >
          <div className="analytics-chart analytics-chart-medium">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={areaData}
                margin={{ top: 10, right: 12, left: -12, bottom: 10 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e8ece5"
                />

                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: "#758278" }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  angle={-25}
                  textAnchor="end"
                  height={55}
                />

                <YAxis
                  tick={{ fontSize: 11, fill: "#758278" }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  formatter={(value) => [`${value} tonnes/day`]}
                />

                <Area
                  type="monotone"
                  dataKey="recyclable"
                  name="Recyclable"
                  stroke="#D4A66A"
                  fill="#D4A66A"
                  fillOpacity={0.15}
                  strokeWidth={2}
                />

                <Area
                  type="monotone"
                  dataKey="recovered"
                  name="Recovered"
                  stroke="#527B60"
                  fill="#527B60"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>

        <ChartPanel
          label="AREA PERFORMANCE"
          title="Recovery performance"
          note="Recovery rate is calculated by Spark as recovered waste divided by recyclable waste."
        >
          <div className="recovery-list">
            {recyclingRows.map((item) => (
              <div className="recovery-row" key={item.areaId}>
                <div className="recovery-row-heading">
                  <strong>{item.areaName}</strong>
                  <span>{item.recoveryRate.toFixed(1)}%</span>
                </div>

                <div className="recovery-track">
                  <div
                    className="recovery-fill"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, item.recoveryRate)
                      )}%`,
                    }}
                  />
                </div>

                <div className="recovery-row-caption">
                  <span>
                    Recovered: {item.recoveredWaste.toFixed(1)} tonnes
                  </span>

                  <span>
                    Recyclable: {item.recyclableWaste.toFixed(1)} tonnes
                  </span>
                </div>
              </div>
            ))}
          </div>
        </ChartPanel>
      </section>

      <section className="analytics-summary-panel">
        <div className="analytics-summary-icon">
          <Activity size={21} />
        </div>

        <div>
          <span className="section-kicker">DATASET SUMMARY</span>

          <h2>What this dashboard currently covers</h2>

          <p>
            The dataset contains{" "}
            <strong>{sparkData.summary.totalAreas} selected locations</strong>{" "}
            and{" "}
            <strong>
              {cityDemoSummary.reportCount} simulated public reports
            </strong>
            . Apache Spark processes the waste dataset using Scala and
            exports the results consumed by the React analytics dashboard.
          </p>
        </div>

        <div className="analytics-summary-arrow">
          <ArrowUpRight size={20} />
        </div>
      </section>

      <footer className="dashboard-footer">
        <span>CampusClean · Jalandhar City Waste Intelligence</span>
        <span>Apache Spark 4.3.0 · Scala 2.13.18</span>
      </footer>
    </div>
  );
}

export default WasteAnalytics;
