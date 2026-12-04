import { useEffect, useState } from "react";
import "./App.css";

import { DashboardProvider } from "./context/DashboardContext";

import WasteMap from "./pages/WasteMap";
import WasteAnalytics from "./pages/WasteAnalytics";
import PublicReports from "./pages/PublicReports";
import Recycling from "./pages/Recycling";
import SettingsPage from "./pages/Settings";

import {
  LayoutDashboard,
  Map,
  Recycle,
  BarChart3,
  FileText,
  Settings,
  Search,
  Bell,
  Menu,
  Leaf,
  ArrowUpRight,
  Trash2,
  MapPin,
  Activity,
  User,
  Check,
  CheckCheck,
  X,
  LogOut,
} from "lucide-react";

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Waste Map", icon: Map },
  { label: "Waste Analytics", icon: BarChart3 },
  { label: "Public Reports", icon: FileText },
  { label: "Recycling", icon: Recycle },
];

const defaultSettings = {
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

function getSavedSettings() {
  try {
    const saved = localStorage.getItem("campusclean-settings");

    return saved
      ? { ...defaultSettings, ...JSON.parse(saved) }
      : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

const stats = [
  {
    label: "Daily Waste Generated",
    value: "500",
    unit: "TPD",
    change: "Municipal baseline",
    icon: Trash2,
  },
  {
    label: "Waste Processed",
    value: "355",
    unit: "TPD",
    change: "71% of baseline",
    icon: Recycle,
  },
  {
    label: "Processing Gap",
    value: "145",
    unit: "TPD",
    change: "Needs attention",
    icon: Activity,
  },
  {
    label: "Municipal Wards",
    value: "85",
    unit: "Wards",
    change: "City coverage",
    icon: MapPin,
  },
];

const wasteData = [
  { name: "Wet waste", value: 50, color: "#527B60" },
  { name: "Dry waste", value: 50, color: "#D4A66A" },
];

function Overview({ setActivePage }) {
  return (
    <div className="dashboard">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <span className="live-dot" />
            CITY WASTE INTELLIGENCE
          </div>

          <h1>
            Jalandhar <span>in focus.</span>
          </h1>

          <p>
            Understand waste patterns, monitor processing and explore
            cleaner possibilities for the city.
          </p>
        </div>

        <div className="date-chip">
          <MapPin size={16} />
          Jalandhar, Punjab
        </div>
      </section>

      <section className="baseline-banner">
        <div className="baseline-icon">
          <Activity size={21} />
        </div>

        <div>
          <strong>Municipal baseline data</strong>
          <p>
            Reported figures from the Municipal Corporation's NGT
            submission dated 14 March 2026. Not a live sensor feed.
          </p>
        </div>

        <span className="baseline-tag">SOURCE DATA</span>
      </section>

      <section className="stats-grid">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <article className="stat-card" key={stat.label}>
              <div className="stat-top">
                <span>{stat.label}</span>

                <div className={`stat-icon stat-icon-${index}`}>
                  <Icon size={19} />
                </div>
              </div>

              <div className="stat-value">
                {stat.value}
                <small>{stat.unit}</small>
              </div>

              <div className="stat-foot">
                <span>{stat.change}</span>
              </div>
            </article>
          );
        })}
      </section>

      <section className="content-grid">
        <article className="panel map-panel">
          <div className="panel-header">
            <div>
              <span className="section-kicker">GEOGRAPHIC OVERVIEW</span>
              <h2>City waste map</h2>
            </div>

            <button
              className="text-button"
              onClick={() => setActivePage("Waste Map")}
            >
              Explore map <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="map-placeholder">
            <div className="map-pattern" />

            <div className="map-center">
              <div className="map-pin">
                <MapPin size={22} />
              </div>

              <strong>Jalandhar</strong>
              <span>Open the interactive city map</span>
            </div>

            <div className="map-label map-label-one">MODEL TOWN</div>
            <div className="map-label map-label-two">CANTT AREA</div>
            <div className="map-label map-label-three">CITY CENTRE</div>

            <div className="map-legend">
              <span>
                <i className="legend-green" />
                Geographic layer
              </span>

              <span>
                <i className="legend-orange" />
                Report hotspots
              </span>
            </div>
          </div>

          <div className="map-footer">
            <span>
              <MapPin size={15} />
              Jalandhar municipal area
            </span>

            <span>Open interactive map</span>
          </div>
        </article>

        <article className="panel composition-panel">
          <div className="panel-header">
            <div>
              <span className="section-kicker">WASTE PROFILE</span>
              <h2>Waste composition</h2>
            </div>

            <span className="data-tag">BASELINE</span>
          </div>

          <div className="composition-total">
            <strong>500</strong>
            <span>tonnes per day</span>
          </div>

          <div className="composition-bar">
            {wasteData.map((item) => (
              <div
                key={item.name}
                style={{
                  width: `${item.value}%`,
                  background: item.color,
                }}
              />
            ))}
          </div>

          <div className="composition-list">
            {wasteData.map((item) => (
              <div className="composition-item" key={item.name}>
                <div className="composition-name">
                  <i style={{ background: item.color }} />
                  {item.name}
                </div>

                <strong>{item.value}%</strong>
              </div>
            ))}
          </div>

          <div className="panel-note">
            <Activity size={16} />
            Approximate wet/dry split from municipal reporting.
          </div>
        </article>
      </section>

      <section className="bottom-grid">
        <article className="panel insight-panel">
          <div className="panel-header">
            <div>
              <span className="section-kicker">PROCESSING PERFORMANCE</span>
              <h2>Where the gap stands</h2>
            </div>

            <span className="data-tag">CITY LEVEL</span>
          </div>

          <div className="progress-row">
            <div>
              <span>Reported processing</span>
              <strong>355 TPD</strong>
            </div>

            <div className="progress-track">
              <div className="progress-fill" />
            </div>

            <div className="progress-caption">
              <span>71% processed</span>
              <span>145 TPD gap</span>
            </div>
          </div>
        </article>

        <article className="panel report-panel">
          <div className="report-icon">
            <FileText size={20} />
          </div>

          <div>
            <span className="section-kicker">COMMUNITY PARTICIPATION</span>
            <h2>Public waste reports</h2>

            <p>
              Geotagged community observations help identify reported
              waste hotspots.
            </p>

            <button
              className="text-button"
              onClick={() => setActivePage("Public Reports")}
            >
              Explore reports <ArrowUpRight size={16} />
            </button>
          </div>
        </article>
      </section>

      <footer className="dashboard-footer">
        <span>Urbanova · Jalandhar City Waste Intelligence</span>
        <span>Hybrid data model · Spark + Scala analytics planned</span>
      </footer>
    </div>
  );
}

function AppContent() {
  const [settings, setSettings] = useState(getSavedSettings);
  const [activePage, setActivePage] = useState(
    getSavedSettings().defaultPage
  );

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Welcome to Urbanova",
      message: "Your city waste intelligence workspace is ready.",
      time: "Workspace message",
      read: false,
    },
    {
      id: 2,
      title: "Demonstration data loaded",
      message: "Jalandhar demonstration areas are available on the map.",
      time: "System message",
      read: false,
    },
  ]);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  useEffect(() => {
    localStorage.setItem(
      "campusclean-settings",
      JSON.stringify(settings)
    );
  }, [settings]);

  useEffect(() => {
    function handleKeyboard(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
        setNotificationOpen(false);
        setProfileOpen(false);
      }

      if (event.key === "Escape") {
        setSearchOpen(false);
        setNotificationOpen(false);
        setProfileOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyboard);

    return () => window.removeEventListener("keydown", handleKeyboard);
  }, []);

  const [systemTheme, setSystemTheme] = useState("light");

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const updateTheme = () => {
      setSystemTheme(media.matches ? "dark" : "light");
    };

    updateTheme();
    media.addEventListener("change", updateTheme);

    return () => media.removeEventListener("change", updateTheme);
  }, []);

  const resolvedTheme =
    settings.theme === "system" ? systemTheme : settings.theme;

  function handleNavigation(page) {
    setActivePage(page);
    setMenuOpen(false);
    setSearchOpen(false);
    setNotificationOpen(false);
    setProfileOpen(false);
  }

  function markAllRead() {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  }

  function markNotificationRead(id) {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );
  }

  const searchResults = navigation.filter((item) =>
    item.label.toLowerCase().includes(searchText.toLowerCase())
  );

  const appStyle = {
    "--accent": settings.accent,
  };

  return (
    <div
      className={`app-shell ${
        settings.density === "compact" ? "density-compact" : ""
      } ${
        settings.fontSize === "large"
          ? "font-large"
          : settings.fontSize === "small"
          ? "font-small"
          : ""
      } ${settings.reducedMotion ? "reduced-motion" : ""}`}
      data-theme={resolvedTheme}
      style={appStyle}
    >
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Leaf size={23} />
          </div>

          <div>
            <h2>Urbanova</h2>
            <span>JALANDHAR INTELLIGENCE</span>
          </div>
        </div>

        <div className="nav-heading">WORKSPACE</div>

        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`nav-item ${
                  activePage === item.label ? "active" : ""
                }`}
                onClick={() => handleNavigation(item.label)}
              >
                <Icon size={19} />
                <span>{item.label}</span>

                {item.label === "Public Reports" && (
                  <span className="nav-dot" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-status">
            <span className="status-dot" />

            <div>
              <strong>Analytics system</strong>
              <small>Frontend preview</small>
            </div>
          </div>

          <button
            className={`nav-item ${
              activePage === "Settings" ? "active" : ""
            }`}
            onClick={() => handleNavigation("Settings")}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <button
            className="profile sidebar-profile-button"
            onClick={() => {
              setProfileOpen(!profileOpen);
              setNotificationOpen(false);
              setSearchOpen(false);
            }}
          >
            <div className="profile-avatar">UV</div>

            <div>
              <strong>{settings.displayName || "City Dashboard"}</strong>
              <small>Jalandhar, Punjab</small>
            </div>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            <Menu size={22} />
          </button>

          <div className="breadcrumb">
            <span>Workspace</span>
            <span>/</span>
            <strong>{activePage}</strong>
          </div>

          <div className="topbar-actions">
            <div className="header-search-wrap">
              <button
                className="search-box"
                onClick={() => {
                  setSearchOpen(!searchOpen);
                  setNotificationOpen(false);
                  setProfileOpen(false);
                }}
              >
                <Search size={17} />
                <span>Search dashboard</span>
                <kbd>Ctrl K</kbd>
              </button>

              {searchOpen && (
                <div className="header-dropdown search-dropdown">
                  <div className="dropdown-search-input">
                    <Search size={17} />

                    <input
                      autoFocus
                      value={searchText}
                      onChange={(event) =>
                        setSearchText(event.target.value)
                      }
                      placeholder="Search dashboard pages..."
                    />

                    <button onClick={() => setSearchOpen(false)}>
                      <X size={16} />
                    </button>
                  </div>

                  <span className="dropdown-label">PAGES</span>

                  {searchResults.length > 0 ? (
                    searchResults.map((item) => {
                      const Icon = item.icon;

                      return (
                        <button
                          className="search-result"
                          key={item.label}
                          onClick={() => handleNavigation(item.label)}
                        >
                          <Icon size={17} />
                          <span>{item.label}</span>
                          <ArrowUpRight size={14} />
                        </button>
                      );
                    })
                  ) : (
                    <p className="dropdown-empty">
                      No matching dashboard pages found.
                    </p>
                  )}

                  <div className="search-footer">
                    Press Ctrl + K to open search
                  </div>
                </div>
              )}
            </div>

            <div className="header-action-wrap">
              <button
                className="icon-button"
                aria-label="Notifications"
                onClick={() => {
                  setNotificationOpen(!notificationOpen);
                  setSearchOpen(false);
                  setProfileOpen(false);
                }}
              >
                <Bell size={19} />
                {settings.notificationsEnabled && unreadCount > 0 && (
                  <span className="notification-dot" />
                )}
              </button>

              {notificationOpen && (
                <div className="header-dropdown notification-dropdown">
                  <div className="dropdown-heading">
                    <div>
                      <strong>Notifications</strong>
                      <small>
                        {unreadCount} unread
                      </small>
                    </div>

                    <button
                      className="dropdown-icon-button"
                      onClick={markAllRead}
                      title="Mark all as read"
                    >
                      <CheckCheck size={17} />
                    </button>
                  </div>

                  {!settings.notificationsEnabled ? (
                    <p className="dropdown-empty">
                      Notifications are disabled in Settings.
                    </p>
                  ) : notifications.length === 0 ? (
                    <p className="dropdown-empty">
                      You're all caught up.
                    </p>
                  ) : (
                    notifications.map((notification) => (
                      <button
                        key={notification.id}
                        className={`notification-item ${
                          notification.read ? "read" : ""
                        }`}
                        onClick={() =>
                          markNotificationRead(notification.id)
                        }
                      >
                        <span className="notification-item-dot" />

                        <span className="notification-item-content">
                          <strong>{notification.title}</strong>
                          <small>{notification.message}</small>
                          <em>{notification.time}</em>
                        </span>

                        {!notification.read && (
                          <span className="unread-indicator" />
                        )}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="header-action-wrap">
              <button
                className="topbar-avatar"
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setSearchOpen(false);
                  setNotificationOpen(false);
                }}
                aria-label="Open profile menu"
              >
                UV
              </button>

              {profileOpen && (
                <div className="header-dropdown profile-dropdown">
                  <div className="profile-dropdown-heading">
                    <div className="profile-avatar">UV</div>

                    <div>
                      <strong>
                        {settings.displayName || "City Dashboard"}
                      </strong>
                      <small>Jalandhar, Punjab</small>
                    </div>
                  </div>

                  <button
                    className="profile-menu-item"
                    onClick={() => handleNavigation("Settings")}
                  >
                    <User size={16} />
                    Profile & preferences
                  </button>

                  <button
                    className="profile-menu-item"
                    onClick={() => handleNavigation("Settings")}
                  >
                    <Settings size={16} />
                    Settings
                  </button>

                  <button
                    className="profile-menu-item"
                    onClick={() => {
                      setProfileOpen(false);
                      handleNavigation("Overview");
                    }}
                  >
                    <LogOut size={16} />
                    Back to overview
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {activePage === "Overview" ? (
          <Overview setActivePage={setActivePage} />
        ) : activePage === "Waste Map" ? (
          <WasteMap />
        ) : activePage === "Waste Analytics" ? (
          <WasteAnalytics />
        ) : activePage === "Public Reports" ? (
          <PublicReports />
        ) : activePage === "Recycling" ? (
          <Recycling />
        ) : activePage === "Settings" ? (
          <SettingsPage
            settings={settings}
            setSettings={setSettings}
          />
        ) : (
          <Overview setActivePage={setActivePage} />
        )}
      </main>

      {(searchOpen || notificationOpen || profileOpen) && (
        <button
          className="dropdown-dismiss"
          aria-label="Close open menu"
          onClick={() => {
            setSearchOpen(false);
            setNotificationOpen(false);
            setProfileOpen(false);
          }}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <DashboardProvider>
      <AppContent />
    </DashboardProvider>
  );
}

export default App;