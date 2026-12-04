
import { useMemo, useState } from "react";
import {
  Search,
  MapPin,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Plus,
  X,
  Filter,
} from "lucide-react";

import { demoLocations } from "../data/demoData";
import { useDashboard } from "../context/DashboardContext";
import "./PublicReports.css";

function PublicReports() {
  const { reports, setReports } = useDashboard();

  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);

  const [formData, setFormData] = useState({
    areaId: "",
    category: "Open garbage dumping",
    severity: "Medium",
    description: "",
  });

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const matchesFilter =
        activeFilter === "All" || report.status === activeFilter;

      const searchText = search.toLowerCase();

      const matchesSearch =
        report.areaName.toLowerCase().includes(searchText) ||
        report.category.toLowerCase().includes(searchText) ||
        report.description.toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [reports, activeFilter, search]);

  const pendingCount = reports.filter(
    (report) => report.status === "Pending"
  ).length;

  const resolvedCount = reports.filter(
    (report) => report.status === "Resolved"
  ).length;

  function updateStatus(reportId) {
    setReports((currentReports) =>
      currentReports.map((report) =>
        report.id === reportId
          ? {
              ...report,
              status:
                report.status === "Pending" ? "Resolved" : "Pending",
            }
          : report
      )
    );

    setSelectedReport(null);
  }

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

    if (!selectedArea || !formData.description.trim()) {
      return;
    }

    const newReport = {
      id: `user-report-${Date.now()}`,
      areaId: selectedArea.id,
      areaName: selectedArea.name,
      category: formData.category,
      description: formData.description.trim(),
      severity: formData.severity,
      status: "Pending",
      position: selectedArea.position,
      reportedAt: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      simulated: true,
    };

    setReports((currentReports) => [
      newReport,
      ...currentReports,
    ]);

    setFormData({
      areaId: "",
      category: "Open garbage dumping",
      severity: "Medium",
      description: "",
    });

    setShowForm(false);
    setActiveFilter("All");
    setSearch("");
  }

  return (
    <div className="dashboard public-reports-dashboard">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <span className="live-dot" />
            COMMUNITY PARTICIPATION
          </div>

          <h1>
            Public <span>reports.</span>
          </h1>

          <p>
            Monitor community waste observations, identify problem
            locations and track report resolution.
          </p>
        </div>

        <button
          className="report-create-button"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          Add new report
        </button>
      </section>

      <div className="reports-demo-notice">
        <AlertTriangle size={19} />
        <div>
          <strong>Demonstration reporting module</strong>
          <p>
            Existing reports and newly added reports are simulated.
            Changes are shared across dashboard modules while the app
            is running. They are not sent to a municipal authority or
            permanently stored in a database.
          </p>
        </div>
      </div>

      <section className="reports-stats-grid">
        <article className="reports-stat-card">
          <div className="reports-stat-icon total">
            <FileText size={20} />
          </div>
          <span>Total reports</span>
          <strong>{reports.length}</strong>
          <small>All recorded observations</small>
        </article>

        <article className="reports-stat-card">
          <div className="reports-stat-icon pending">
            <Clock size={20} />
          </div>
          <span>Pending reports</span>
          <strong>{pendingCount}</strong>
          <small>Awaiting resolution</small>
        </article>

        <article className="reports-stat-card">
          <div className="reports-stat-icon resolved">
            <CheckCircle2 size={20} />
          </div>
          <span>Resolved reports</span>
          <strong>{resolvedCount}</strong>
          <small>Marked as completed</small>
        </article>

        <article className="reports-stat-card">
          <div className="reports-stat-icon locations">
            <MapPin size={20} />
          </div>
          <span>Covered locations</span>
          <strong>{demoLocations.length}</strong>
          <small>Selected city areas</small>
        </article>
      </section>

      <section className="reports-content-panel">
        <div className="reports-heading">
          <div>
            <span className="section-kicker">REPORT MANAGEMENT</span>
            <h2>Community observations</h2>
            <p>Search, filter and review reported waste issues.</p>
          </div>

          <div className="reports-count">
            {filteredReports.length} reports shown
          </div>
        </div>

        <div className="reports-toolbar">
          <div className="reports-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search location, category or description..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="reports-filter">
            <Filter size={17} />

            {["All", "Pending", "Resolved"].map((filter) => (
              <button
                key={filter}
                className={activeFilter === filter ? "active" : ""}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <div className="reports-table-wrapper">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Report details</th>
                <th>Location</th>
                <th>Severity</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredReports.map((report) => (
                <tr key={report.id}>
                  <td>
                    <div className="report-title-cell">
                      <strong>{report.category}</strong>
                      <span>{report.description}</span>
                    </div>
                  </td>

                  <td>
                    <div className="report-location-cell">
                      <MapPin size={15} />
                      {report.areaName}
                    </div>
                  </td>

                  <td>
                    <span
                      className={`severity-badge ${report.severity.toLowerCase()}`}
                    >
                      {report.severity}
                    </span>
                  </td>

                  <td className="report-date">
                    {report.reportedAt}
                  </td>

                  <td>
                    <span
                      className={`report-status ${report.status.toLowerCase()}`}
                    >
                      {report.status === "Resolved" ? (
                        <CheckCircle2 size={14} />
                      ) : (
                        <Clock size={14} />
                      )}
                      {report.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="report-view-button"
                      onClick={() => setSelectedReport(report)}
                    >
                      View details
                    </button>
                  </td>
                </tr>
              ))}

              {filteredReports.length === 0 && (
                <tr>
                  <td colSpan="6">
                    <div className="reports-empty">
                      <Search size={24} />
                      <strong>No reports found</strong>
                      <span>Try another search or filter.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="reports-modal-overlay">
          <div className="reports-modal">
            <div className="reports-modal-heading">
              <div>
                <span className="section-kicker">COMMUNITY INPUT</span>
                <h2>Create a waste report</h2>
              </div>

              <button
                className="reports-close-button"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Location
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
                Report category
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleFormChange}
                >
                  <option>Open garbage dumping</option>
                  <option>Overflowing dustbin</option>
                  <option>Uncollected roadside waste</option>
                  <option>Plastic waste accumulation</option>
                  <option>Other waste issue</option>
                </select>
              </label>

              <label>
                Severity
                <select
                  name="severity"
                  value={formData.severity}
                  onChange={handleFormChange}
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </label>

              <label>
                Description
                <textarea
                  name="description"
                  placeholder="Describe the waste issue..."
                  value={formData.description}
                  onChange={handleFormChange}
                  rows="4"
                  required
                />
              </label>

              <div className="reports-form-actions">
                <button
                  type="button"
                  className="reports-cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="report-create-button">
                  <Plus size={17} />
                  Submit report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedReport && (
        <div className="reports-modal-overlay">
          <div className="reports-modal">
            <div className="reports-modal-heading">
              <div>
                <span className="section-kicker">REPORT INFORMATION</span>
                <h2>{selectedReport.category}</h2>
              </div>

              <button
                className="reports-close-button"
                onClick={() => setSelectedReport(null)}
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="report-detail-list">
              <div>
                <span>Location</span>
                <strong>{selectedReport.areaName}</strong>
              </div>

              <div>
                <span>Severity</span>
                <strong>{selectedReport.severity}</strong>
              </div>

              <div>
                <span>Reported date</span>
                <strong>{selectedReport.reportedAt}</strong>
              </div>

              <div>
                <span>Current status</span>
                <strong>{selectedReport.status}</strong>
              </div>

              <div>
                <span>Description</span>
                <p>{selectedReport.description}</p>
              </div>

              <div>
                <span>Coordinates</span>
                <strong>
                  {selectedReport.position[0].toFixed(5)},{" "}
                  {selectedReport.position[1].toFixed(5)}
                </strong>
              </div>
            </div>

            <div className="reports-form-actions">
              <button
                className="reports-cancel-button"
                onClick={() => setSelectedReport(null)}
              >
                Close
              </button>

              <button
                className="report-create-button"
                onClick={() => updateStatus(selectedReport.id)}
              >
                <CheckCircle2 size={17} />
                Mark as{" "}
                {selectedReport.status === "Pending"
                  ? "Resolved"
                  : "Pending"}
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="dashboard-footer">
        <span>CampusClean · Jalandhar City Waste Intelligence</span>
        <span>Shared simulated reports · Database integration planned</span>
      </footer>
    </div>
  );
}

export default PublicReports;
