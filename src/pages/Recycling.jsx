
import { useMemo, useState } from "react";
import {
  Recycle,
  Leaf,
  PackageCheck,
  TrendingUp,
  Plus,
  X,
  Search,
  MapPin,
  CheckCircle2,
  Clock,
  AlertTriangle,
} from "lucide-react";

import { demoLocations } from "../data/demoData";
import { useDashboard } from "../context/DashboardContext";
import "./Recycling.css";

function Recycling() {
  const { recyclingRecords: records, setRecyclingRecords: setRecords } =
    useDashboard();

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    areaId: "",
    material: "Plastic",
    quantity: "",
    centre: "",
    status: "Collected",
  });

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const matchesSearch =
        record.areaName.toLowerCase().includes(search.toLowerCase()) ||
        record.material.toLowerCase().includes(search.toLowerCase()) ||
        record.centre.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All" || record.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [records, search, activeFilter]);

  const totalRecyclable = records.reduce(
    (sum, record) => sum + Number(record.recyclableWaste || 0),
    0
  );

  const totalRecovered = records.reduce(
    (sum, record) => sum + Number(record.recoveredWaste || 0),
    0
  );

  const totalUnrecovered = Math.max(
    totalRecyclable - totalRecovered,
    0
  );

  const recoveryRate =
    totalRecyclable > 0
      ? ((totalRecovered / totalRecyclable) * 100).toFixed(1)
      : "0.0";

  const processedCount = records.filter(
    (record) => record.status === "Processed"
  ).length;

  const pendingCount = records.filter(
    (record) => record.status !== "Processed"
  ).length;

  function handleFormChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const selectedArea = demoLocations.find(
      (area) => area.id === formData.areaId
    );

    const quantity = Number(formData.quantity);

    if (
      !selectedArea ||
      !quantity ||
      quantity <= 0 ||
      !formData.centre.trim()
    ) {
      return;
    }

    const isProcessed = formData.status === "Processed";

    const newRecord = {
      id: `new-record-${Date.now()}`,
      areaId: selectedArea.id,
      areaName: selectedArea.name,
      totalWaste: quantity,
      recyclableWaste: quantity,
      recoveredWaste: isProcessed ? quantity : 0,
      recoveryRate: isProcessed ? 100 : 0,
      unrecoveredRecyclables: isProcessed ? 0 : quantity,
      material: formData.material,
      centre: formData.centre.trim(),
      status: formData.status,
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    setRecords((current) => [newRecord, ...current]);

    setFormData({
      areaId: "",
      material: "Plastic",
      quantity: "",
      centre: "",
      status: "Collected",
    });

    setShowForm(false);
    setSearch("");
    setActiveFilter("All");
  }

  function updateStatus(recordId) {
    setRecords((current) =>
      current.map((record) => {
        if (record.id !== recordId) return record;

        return {
          ...record,
          status: "Processed",
          recoveredWaste: record.recyclableWaste,
          recoveryRate: 100,
          unrecoveredRecyclables: 0,
        };
      })
    );
  }

  return (
    <div className="dashboard recycling-dashboard">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <span className="live-dot" />
            RESOURCE RECOVERY MANAGEMENT
          </div>

          <h1>
            Recycling <span>management.</span>
          </h1>

          <p>
            Monitor recyclable materials, track recovery performance
            and manage recycling activity across selected city areas.
          </p>
        </div>

        <button
          className="recycling-add-button"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          Add recycling record
        </button>
      </section>

      <div className="recycling-demo-notice">
        <AlertTriangle size={19} />
        <div>
          <strong>Simulated recycling data</strong>
          <p>
            These figures are demonstration values for the CampusClean
            project, not verified municipal recycling records.
          </p>
        </div>
      </div>

      <section className="recycling-stats-grid">
        <article className="recycling-stat-card">
          <div className="recycling-stat-icon green">
            <Recycle size={21} />
          </div>
          <span>Recyclable material</span>
          <strong>{totalRecyclable.toFixed(1)} T</strong>
          <small>Estimated recyclable quantity</small>
        </article>

        <article className="recycling-stat-card">
          <div className="recycling-stat-icon blue">
            <PackageCheck size={21} />
          </div>
          <span>Material recovered</span>
          <strong>{totalRecovered.toFixed(1)} T</strong>
          <small>Estimated recovered quantity</small>
        </article>

        <article className="recycling-stat-card">
          <div className="recycling-stat-icon orange">
            <TrendingUp size={21} />
          </div>
          <span>Recovery rate</span>
          <strong>{recoveryRate}%</strong>
          <small>Recovered / recyclable material</small>
        </article>

        <article className="recycling-stat-card">
          <div className="recycling-stat-icon purple">
            <Leaf size={21} />
          </div>
          <span>Yet to be recovered</span>
          <strong>{totalUnrecovered.toFixed(1)} T</strong>
          <small>Estimated remaining material</small>
        </article>
      </section>

      <section className="recycling-performance-panel">
        <div className="recycling-panel-heading">
          <div>
            <span className="section-kicker">RECOVERY OVERVIEW</span>
            <h2>Material recovery performance</h2>
            <p>Comparison of recyclable and recovered quantities.</p>
          </div>

          <div className="recycling-rate-circle">
            <strong>{recoveryRate}%</strong>
            <span>Recovered</span>
          </div>
        </div>

        <div className="recycling-progress-track">
          <div
            className="recycling-progress-fill"
            style={{
              width: `${Math.min(Number(recoveryRate), 100)}%`,
            }}
          />
        </div>

        <div className="recycling-progress-labels">
          <span>
            <i className="recycling-dot recovered-dot" />
            Recovered: {totalRecovered.toFixed(1)} T
          </span>

          <span>
            <i className="recycling-dot remaining-dot" />
            Remaining: {totalUnrecovered.toFixed(1)} T
          </span>
        </div>
      </section>

      <section className="recycling-status-grid">
        <div className="recycling-status-card">
          <div className="recycling-status-icon">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span>Processed records</span>
            <strong>{processedCount}</strong>
          </div>
        </div>

        <div className="recycling-status-card">
          <div className="recycling-status-icon pending-icon">
            <Clock size={20} />
          </div>
          <div>
            <span>Awaiting processing</span>
            <strong>{pendingCount}</strong>
          </div>
        </div>
      </section>

      <section className="recycling-records-panel">
        <div className="recycling-records-heading">
          <div>
            <span className="section-kicker">RECYCLING OPERATIONS</span>
            <h2>Recycling records</h2>
            <p>Review material collection and processing records.</p>
          </div>

          <span className="recycling-record-count">
            {filteredRecords.length} records
          </span>
        </div>

        <div className="recycling-toolbar">
          <div className="recycling-search">
            <Search size={18} />
            <input
              placeholder="Search area, material or centre..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="recycling-filters">
            {["All", "Collected", "Processing", "Processed"].map(
              (filter) => (
                <button
                  key={filter}
                  className={activeFilter === filter ? "active" : ""}
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                </button>
              )
            )}
          </div>
        </div>

        <div className="recycling-table-wrapper">
          <table className="recycling-table">
            <thead>
              <tr>
                <th>Area</th>
                <th>Material</th>
                <th>Recyclable</th>
                <th>Recovered</th>
                <th>Recovery</th>
                <th>Centre</th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredRecords.map((record) => (
                <tr key={record.id}>
                  <td>
                    <div className="recycling-area-cell">
                      <MapPin size={14} />
                      {record.areaName}
                    </div>
                  </td>

                  <td>
                    <strong className="recycling-material">
                      {record.material}
                    </strong>
                  </td>

                  <td>
                    {Number(record.recyclableWaste).toFixed(1)} T
                  </td>

                  <td>
                    {Number(record.recoveredWaste).toFixed(1)} T
                  </td>

                  <td>
                    <span className="recycling-table-rate">
                      {Number(record.recoveryRate).toFixed(1)}%
                    </span>
                  </td>

                  <td>{record.centre}</td>

                  <td>
                    <span
                      className={`recycling-status-badge ${record.status.toLowerCase()}`}
                    >
                      {record.status}
                    </span>
                  </td>

                  <td className="recycling-date">{record.date}</td>

                  <td>
                    {record.status !== "Processed" ? (
                      <button
                        className="recycling-process-button"
                        onClick={() => updateStatus(record.id)}
                      >
                        Process
                      </button>
                    ) : (
                      <span className="recycling-completed">
                        <CheckCircle2 size={14} />
                        Done
                      </span>
                    )}
                  </td>
                </tr>
              ))}

              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan="9">
                    <div className="recycling-empty">
                      No recycling records found.
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="recycling-modal-overlay">
          <div className="recycling-modal">
            <div className="recycling-modal-heading">
              <div>
                <span className="section-kicker">NEW OPERATION</span>
                <h2>Add recycling record</h2>
              </div>

              <button
                className="recycling-close-button"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Collection area
                <select
                  name="areaId"
                  value={formData.areaId}
                  onChange={handleFormChange}
                  required
                >
                  <option value="">Select an area</option>
                  {demoLocations.map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Material type
                <select
                  name="material"
                  value={formData.material}
                  onChange={handleFormChange}
                >
                  <option>Plastic</option>
                  <option>Paper and cardboard</option>
                  <option>Glass</option>
                  <option>Metal</option>
                  <option>Organic waste</option>
                  <option>Mixed recyclable waste</option>
                </select>
              </label>

              <label>
                Quantity (tonnes)
                <input
                  type="number"
                  name="quantity"
                  min="0.1"
                  step="0.1"
                  placeholder="Enter quantity"
                  value={formData.quantity}
                  onChange={handleFormChange}
                  required
                />
              </label>

              <label>
                Recycling centre
                <input
                  type="text"
                  name="centre"
                  placeholder="Enter centre name"
                  value={formData.centre}
                  onChange={handleFormChange}
                  required
                />
              </label>

              <label>
                Processing status
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleFormChange}
                >
                  <option>Collected</option>
                  <option>Processing</option>
                  <option>Processed</option>
                </select>
              </label>

              <div className="recycling-form-actions">
                <button
                  type="button"
                  className="recycling-cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="recycling-add-button"
                >
                  <Plus size={17} />
                  Save record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="dashboard-footer">
        <span>CampusClean · Jalandhar City Waste Intelligence</span>
        <span>
          Simulated recycling operations · Shared dashboard state
        </span>
      </footer>
    </div>
  );
}

export default Recycling;
