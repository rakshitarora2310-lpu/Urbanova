import { useState } from "react";
import {
  Settings as SettingsIcon,
  Palette,
  LayoutDashboard,
  Bell,
  User,
  Accessibility,
  Database,
  RotateCcw,
  Download,
  Check,
  Moon,
  Sun,
  Monitor,
  Map,
} from "lucide-react";
import { useDashboard } from "../context/DashboardContext";
import "./Settings.css";

const accentOptions = [
  { name: "Forest", value: "#527B60" },
  { name: "Ocean", value: "#397B91" },
  { name: "Purple", value: "#8064A2" },
  { name: "Terracotta", value: "#B66D50" },
  { name: "Slate", value: "#64748B" },
];

function Settings({ settings, setSettings }) {
  const { reports, recyclingRecords } = useDashboard();
  const [activeSection, setActiveSection] = useState("Appearance");
  const [message, setMessage] = useState("");

  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
    setMessage("Preference saved");
    window.setTimeout(() => setMessage(""), 1800);
  };

  const resetSettings = () => {
    const defaults = {
      theme: "light",
      accent: "#527B60",
      density: "comfortable",
      fontSize: "normal",
      defaultPage: "Overview",
      notificationsEnabled: true,
      reportNotifications: true,
      recyclingNotifications: true,
      systemNotifications: true,
      displayName: "City Dashboard",
      reducedMotion: false,
    };

    setSettings(defaults);
    setMessage("Settings restored to defaults");
    window.setTimeout(() => setMessage(""), 2200);
  };

  const exportWorkspace = () => {
    const workspace = {
      application: "CampusClean",
      location: "Jalandhar, Punjab",
      exportedAt: new Date().toISOString(),
      reports,
      recyclingRecords,
      preferences: settings,
      note: "This export contains current workspace data. Demonstration records are not verified municipal records.",
    };

    const blob = new Blob(
      [JSON.stringify(workspace, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "campusclean-workspace-export.json";
    link.click();

    URL.revokeObjectURL(url);
    setMessage("Workspace export downloaded");
    window.setTimeout(() => setMessage(""), 2200);
  };

  const sections = [
    { name: "Appearance", icon: Palette },
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Notifications", icon: Bell },
    { name: "Profile", icon: User },
    { name: "Accessibility", icon: Accessibility },
    { name: "Map preferences", icon: Map },
    { name: "Data & privacy", icon: Database },
  ];

  const Toggle = ({ label, description, checked, onChange }) => (
    <label className="settings-toggle-row">
      <span className="settings-toggle-copy">
        <strong>{label}</strong>
        <small>{description}</small>
      </span>

      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />

      <span className="settings-switch" />
    </label>
  );

  return (
    <div className="dashboard settings-page">
      <section className="welcome-section settings-welcome">
        <div>
          <div className="eyebrow">
            <span className="live-dot" />
            CAMPUSCLEAN WORKSPACE
          </div>

          <h1>
            Settings <span>overview.</span>
          </h1>

          <p>
            Personalise your workspace and control how CampusClean works.
          </p>
        </div>

        <div className="settings-status">
          <SettingsIcon size={17} />
          Preferences
        </div>
      </section>

      <div className="settings-layout">
        <aside className="settings-navigation">
          <span className="settings-nav-heading">PREFERENCES</span>

          {sections.map((section) => {
            const Icon = section.icon;

            return (
              <button
                key={section.name}
                className={
                  activeSection === section.name
                    ? "settings-nav-item selected"
                    : "settings-nav-item"
                }
                onClick={() => setActiveSection(section.name)}
              >
                <Icon size={18} />
                {section.name}
              </button>
            );
          })}

          <div className="settings-nav-note">
            <span className="settings-nav-note-dot" />
            Changes are saved automatically
          </div>
        </aside>

        <section className="settings-content">
          {message && (
            <div className="settings-toast">
              <Check size={16} />
              {message}
            </div>
          )}

          {activeSection === "Appearance" && (
            <>
              <div className="settings-section-heading">
                <div className="settings-heading-icon">
                  <Palette size={20} />
                </div>
                <div>
                  <h2>Appearance</h2>
                  <p>Choose how your workspace looks.</p>
                </div>
              </div>

              <div className="settings-option-block">
                <h3>Theme</h3>
                <p>Choose the visual theme for your dashboard.</p>

                <div className="theme-options">
                  {[
                    { value: "light", label: "Light", icon: Sun },
                    { value: "dark", label: "Dark", icon: Moon },
                    { value: "system", label: "System", icon: Monitor },
                  ].map((option) => {
                    const Icon = option.icon;

                    return (
                      <button
                        key={option.value}
                        className={
                          settings.theme === option.value
                            ? "theme-option active"
                            : "theme-option"
                        }
                        onClick={() =>
                          updateSetting("theme", option.value)
                        }
                      >
                        <Icon size={21} />
                        <strong>{option.label}</strong>
                        {settings.theme === option.value && (
                          <Check size={15} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="settings-divider" />

              <div className="settings-option-block">
                <h3>Accent colour</h3>
                <p>Choose the primary colour used across the workspace.</p>

                <div className="accent-options">
                  {accentOptions.map((option) => (
                    <button
                      key={option.value}
                      className={
                        settings.accent === option.value
                          ? "accent-option active"
                          : "accent-option"
                      }
                      onClick={() =>
                        updateSetting("accent", option.value)
                      }
                      title={option.name}
                      aria-label={option.name}
                    >
                      <span style={{ background: option.value }} />
                      {settings.accent === option.value && (
                        <Check size={14} />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="settings-divider" />

              <div className="settings-option-block">
                <h3>Workspace density</h3>
                <p>Control the spacing between dashboard elements.</p>

                <div className="settings-segmented">
                  <button
                    className={
                      settings.density === "comfortable" ? "active" : ""
                    }
                    onClick={() =>
                      updateSetting("density", "comfortable")
                    }
                  >
                    Comfortable
                  </button>

                  <button
                    className={
                      settings.density === "compact" ? "active" : ""
                    }
                    onClick={() => updateSetting("density", "compact")}
                  >
                    Compact
                  </button>
                </div>
              </div>
            </>
          )}

          {activeSection === "Dashboard" && (
            <>
              <div className="settings-section-heading">
                <div className="settings-heading-icon">
                  <LayoutDashboard size={20} />
                </div>
                <div>
                  <h2>Dashboard preferences</h2>
                  <p>Choose how you enter and use CampusClean.</p>
                </div>
              </div>

              <div className="settings-option-block">
                <h3>Default landing page</h3>
                <p>This page opens when you launch the dashboard.</p>

                <select
                  className="settings-select"
                  value={settings.defaultPage}
                  onChange={(event) =>
                    updateSetting("defaultPage", event.target.value)
                  }
                >
                  <option value="Overview">Overview</option>
                  <option value="Waste Map">Waste Map</option>
                  <option value="Waste Analytics">Waste Analytics</option>
                  <option value="Public Reports">Public Reports</option>
                  <option value="Recycling">Recycling</option>
                </select>
              </div>

              <div className="settings-divider" />

              <div className="settings-option-block">
                <h3>Workspace information</h3>
                <p>Your current dashboard environment.</p>

                <div className="settings-info-grid">
                  <div>
                    <span>Location</span>
                    <strong>Jalandhar, Punjab</strong>
                  </div>
                  <div>
                    <span>Application</span>
                    <strong>CampusClean</strong>
                  </div>
                  <div>
                    <span>Analytics engine</span>
                    <strong>Frontend preview</strong>
                  </div>
                  <div>
                    <span>Data mode</span>
                    <strong>Demonstration data</strong>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeSection === "Notifications" && (
            <>
              <div className="settings-section-heading">
                <div className="settings-heading-icon">
                  <Bell size={20} />
                </div>
                <div>
                  <h2>Notifications</h2>
                  <p>Control which dashboard updates you want to receive.</p>
                </div>
              </div>

              <Toggle
                label="Enable notifications"
                description="Turn dashboard notifications on or off."
                checked={settings.notificationsEnabled}
                onChange={(value) =>
                  updateSetting("notificationsEnabled", value)
                }
              />

              <div className="settings-divider" />

              <Toggle
                label="Public report updates"
                description="Updates related to submitted waste reports."
                checked={settings.reportNotifications}
                onChange={(value) =>
                  updateSetting("reportNotifications", value)
                }
              />

              <div className="settings-divider" />

              <Toggle
                label="Recycling activity"
                description="Updates related to recycling records and processing."
                checked={settings.recyclingNotifications}
                onChange={(value) =>
                  updateSetting("recyclingNotifications", value)
                }
              />

              <div className="settings-divider" />

              <Toggle
                label="System notifications"
                description="General workspace and application messages."
                checked={settings.systemNotifications}
                onChange={(value) =>
                  updateSetting("systemNotifications", value)
                }
              />
            </>
          )}

          {activeSection === "Profile" && (
            <>
              <div className="settings-section-heading">
                <div className="settings-heading-icon">
                  <User size={20} />
                </div>
                <div>
                  <h2>Profile</h2>
                  <p>Customise the name displayed in your workspace.</p>
                </div>
              </div>

              <div className="settings-profile-card">
                <div className="settings-large-avatar">CC</div>
                <div>
                  <strong>{settings.displayName || "City Dashboard"}</strong>
                  <span>CampusClean workspace</span>
                </div>
              </div>

              <div className="settings-option-block">
                <label className="settings-field-label">
                  Display name
                </label>

                <input
                  className="settings-input"
                  value={settings.displayName}
                  maxLength={35}
                  placeholder="Enter display name"
                  onChange={(event) =>
                    updateSetting("displayName", event.target.value)
                  }
                />

                <small className="settings-help">
                  This name appears in the dashboard profile menu.
                </small>
              </div>
            </>
          )}

          {activeSection === "Accessibility" && (
            <>
              <div className="settings-section-heading">
                <div className="settings-heading-icon">
                  <Accessibility size={20} />
                </div>
                <div>
                  <h2>Accessibility</h2>
                  <p>Make the dashboard easier and more comfortable to use.</p>
                </div>
              </div>

              <div className="settings-option-block">
                <h3>Text size</h3>
                <p>Adjust the overall text size of the workspace.</p>

                <div className="settings-segmented">
                  {["small", "normal", "large"].map((size) => (
                    <button
                      key={size}
                      className={
                        settings.fontSize === size ? "active" : ""
                      }
                      onClick={() => updateSetting("fontSize", size)}
                    >
                      {size.charAt(0).toUpperCase() + size.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="settings-divider" />

              <Toggle
                label="Reduce animations"
                description="Reduce animated transitions and movement."
                checked={settings.reducedMotion}
                onChange={(value) =>
                  updateSetting("reducedMotion", value)
                }
              />
            </>
          )}

          {activeSection === "Map preferences" && (
            <>
              <div className="settings-section-heading">
                <div className="settings-heading-icon">
                  <Map size={20} />
                </div>
                <div>
                  <h2>Map preferences</h2>
                  <p>Information about the current map configuration.</p>
                </div>
              </div>

              <div className="settings-info-grid">
                <div>
                  <span>Map region</span>
                  <strong>Jalandhar, Punjab</strong>
                </div>
                <div>
                  <span>Map provider</span>
                  <strong>OpenStreetMap</strong>
                </div>
                <div>
                  <span>Area dataset</span>
                  <strong>17 demonstration areas</strong>
                </div>
                <div>
                  <span>Map layers</span>
                  <strong>Controlled from Waste Map</strong>
                </div>
              </div>

              <p className="settings-note">
                Map layer visibility and area selection are currently
                controlled directly from the Waste Map page.
              </p>
            </>
          )}

          {activeSection === "Data & privacy" && (
            <>
              <div className="settings-section-heading">
                <div className="settings-heading-icon">
                  <Database size={20} />
                </div>
                <div>
                  <h2>Data & privacy</h2>
                  <p>Review and export your current workspace information.</p>
                </div>
              </div>

              <div className="settings-info-grid">
                <div>
                  <span>Public reports</span>
                  <strong>{reports.length}</strong>
                </div>
                <div>
                  <span>Recycling records</span>
                  <strong>{recyclingRecords.length}</strong>
                </div>
              </div>

              <div className="settings-divider" />

              <div className="settings-action-card">
                <div>
                  <h3>Export workspace data</h3>
                  <p>
                    Download current reports, recycling records and
                    preferences as a JSON file.
                  </p>
                </div>

                <button
                  className="settings-primary-button"
                  onClick={exportWorkspace}
                >
                  <Download size={16} />
                  Export data
                </button>
              </div>

              <div className="settings-divider" />

              <div className="settings-action-card">
                <div>
                  <h3>Reset preferences</h3>
                  <p>
                    Restore appearance, accessibility and dashboard
                    preferences to their defaults.
                  </p>
                </div>

                <button
                  className="settings-secondary-button"
                  onClick={resetSettings}
                >
                  <RotateCcw size={16} />
                  Reset settings
                </button>
              </div>

              <p className="settings-note">
                This dashboard currently uses in-memory demonstration
                records. Export your workspace data before refreshing if
                you want to keep a copy of the current records.
              </p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default Settings;