import { useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import { setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";

import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Layers,
  MapPin,
  Navigation,
  Recycle,
  RefreshCw,
  Search,
  Truck,
  Users,
  X,
  Sparkles,
} from "lucide-react";

import {
  demoLocations,
  recyclingPoints,
  collectionPoints,
  dumpingGrounds,
  dumpingHotspots,
  municipalFacilities,
} from "../data/demoData";

import { useDashboard } from "../context/DashboardContext";
import { getTaskAssignmentRecommendations } from "../utils/taskAssignment";
import { wasteManagementPoints } from "../data/wasteManagementData";
import "./WasteMap.css";

setWorkerUrl(workerUrl);

const MAP_CENTER = [75.5762, 31.326];

const STATUS_COLORS = {
  Working: "#16a36a",
  "On the way": "#3985e8",
  Assigned: "#e6a23c",
  Completed: "#7b8794",
  Available: "#16a36a",
  "In Progress": "#3985e8",
  Unassigned: "#8994a3",
};

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-IN");

function createMarkerElement(type, color) {
  const element = document.createElement("div");

  element.className = `urbanova-marker urbanova-marker-${type}`;
  element.style.setProperty("--marker-color", color);

  element.innerHTML =
    type === "vehicle"
      ? '<span class="marker-symbol">↗</span>'
      : type === "worker"
        ? '<span class="marker-symbol">●</span>'
        : type === "report"
          ? '<span class="marker-symbol">!</span>'
          : '<span class="marker-symbol">◆</span>';

  return element;
}

function createVehicleElement(vehicle) {
  const wrapper = document.createElement("div");

  wrapper.style.display = "flex";
  wrapper.style.flexDirection = "column";
  wrapper.style.alignItems = "center";
  wrapper.style.gap = "4px";
  wrapper.style.cursor = "pointer";
  wrapper.style.whiteSpace = "nowrap";

  const marker = createMarkerElement(
    "vehicle",
    STATUS_COLORS[vehicle.status] || "#3985e8"
  );

  marker.style.width = "30px";
  marker.style.height = "30px";
  marker.style.borderRadius = "9px";
  marker.style.fontSize = "15px";

  const label = document.createElement("span");
  label.textContent = vehicle.name;

  label.style.background = "rgba(255,255,255,0.96)";
  label.style.color = "#26364b";
  label.style.padding = "4px 7px";
  label.style.borderRadius = "5px";
  label.style.fontSize = "10px";
  label.style.fontWeight = "800";
  label.style.boxShadow = "0 2px 7px rgba(20,35,55,0.2)";
  label.style.pointerEvents = "none";

  wrapper.append(marker, label);

  return wrapper;
}

function createAreaLabel(area) {
  const element = document.createElement("div");

  element.textContent = area.name;
  element.style.padding = "4px 7px";
  element.style.borderRadius = "5px";
  element.style.background = "rgba(255,255,255,0.88)";
  element.style.border = "1px solid rgba(49,119,216,0.25)";
  element.style.color = "#31577e";
  element.style.fontSize = "10px";
  element.style.fontWeight = "800";
  element.style.whiteSpace = "nowrap";
  element.style.boxShadow = "0 1px 5px rgba(20,35,55,0.12)";
  element.style.pointerEvents = "none";

  return element;
}

function StatCard({ icon: Icon, label, value, detail, color }) {
  return (
    <div className="urbanova-stat-card">
      <div className="urbanova-stat-top">
        <div className={`urbanova-stat-icon ${color}`}>
          <Icon size={19} />
        </div>

        <span className="urbanova-stat-trend">
          <ArrowUpRight size={13} />
          Demo
        </span>
      </div>

      <div className="urbanova-stat-value">{value}</div>
      <div className="urbanova-stat-label">{label}</div>
      <div className="urbanova-stat-detail">{detail}</div>
    </div>
  );
}

function SectionHeading({ eyebrow, title, action }) {
  return (
    <div className="urbanova-section-heading">
      <div>
        <span className="urbanova-eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>

      {action}
    </div>
  );
}

function UrbanovaMap({
  locations,
  reports,
  vehicles,
  workers,
  infrastructure,
  selectedArea,
  layers,
}) {
  const mapContainer = useRef(null);
  const mapRef = useRef(null);

  const staticMarkersRef = useRef([]);
  const vehicleMarkersRef = useRef([]);
  const workerMarkersRef = useRef([]);

  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: "https://tiles.openfreemap.org/styles/positron",
      center: MAP_CENTER,
      zoom: 11.5,
      attributionControl: true,
    });

    mapRef.current = map;

    map.addControl(
      new maplibregl.NavigationControl({
        showCompass: true,
      }),
      "top-right"
    );

    map.addControl(new maplibregl.FullscreenControl(), "top-right");

    const handleMapLoad = () => {
      const style = map.getStyle();

      style?.layers?.forEach((layer) => {
        const id = layer.id.toLowerCase();

        const unwanted =
          /poi|housenumber|transit|airport|hospital|school|restaurant|shop|medical|amenity/.test(
            id
          );

        if (unwanted && layer.type === "symbol") {
          try {
            map.setLayoutProperty(layer.id, "visibility", "none");
          } catch {
            // Ignore unsupported style layers.
          }
        }
      });

      if (!map.getSource("urbanova-vehicle-routes")) {
        map.addSource("urbanova-vehicle-routes", {
          type: "geojson",
          data: {
            type: "FeatureCollection",
            features: [],
          },
        });

        map.addLayer({
          id: "urbanova-vehicle-route-lines",
          type: "line",
          source: "urbanova-vehicle-routes",
          layout: {
            "line-cap": "round",
            "line-join": "round",
          },
          paint: {
            "line-color": "#3985e8",
            "line-width": 4,
            "line-opacity": 0.8,
            "line-dasharray": [2, 1.5],
          },
        });
      }

      setMapReady(true);
    };

    map.on("load", handleMapLoad);

    return () => {
      map.off("load", handleMapLoad);

      staticMarkersRef.current.forEach((marker) => marker.remove());
      vehicleMarkersRef.current.forEach((marker) => marker.remove());
      workerMarkersRef.current.forEach((marker) => marker.remove());

      staticMarkersRef.current = [];
      vehicleMarkersRef.current = [];
      workerMarkersRef.current = [];

      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;

    if (!map || !mapReady) return;

    staticMarkersRef.current.forEach((marker) => marker.remove());
    staticMarkersRef.current = [];

    const addMarker = (
      position,
      type,
      color,
      title,
      subtitle,
      details
    ) => {
      if (
        !Array.isArray(position) ||
        position.length !== 2 ||
        !Number.isFinite(Number(position[0])) ||
        !Number.isFinite(Number(position[1]))
      ) {
        return;
      }

      const element = createMarkerElement(type, color);

      const popupNode = document.createElement("div");
      popupNode.className = "urbanova-map-popup";

      const heading = document.createElement("strong");
      heading.textContent = title || "Municipal location";

      const subheading = document.createElement("span");
      subheading.textContent = subtitle || "";

      popupNode.append(heading, subheading);

      if (details) {
        const extra = document.createElement("small");
        extra.textContent = details;
        popupNode.appendChild(extra);
      }

      const popup = new maplibregl.Popup({
        offset: 18,
        closeButton: true,
        maxWidth: "250px",
      }).setDOMContent(popupNode);

      const marker = new maplibregl.Marker({
        element,
        anchor: "bottom",
      })
        .setLngLat([Number(position[1]), Number(position[0])])
        .setPopup(popup)
        .addTo(map);

      staticMarkersRef.current.push(marker);
    };

    if (layers.areas) {
      locations.forEach((area) => {
        if (!area.position) return;

        const label = createAreaLabel(area);

        const marker = new maplibregl.Marker({
          element: label,
          anchor: "center",
        })
          .setLngLat([
            Number(area.position[1]),
            Number(area.position[0]),
          ])
          .addTo(map);

        staticMarkersRef.current.push(marker);
      });
    }

    if (layers.infrastructure) {
      infrastructure.forEach((point) => {
        addMarker(
          point.position,
          "infrastructure",
          point.type === "recycling" ? "#16a36a" : "#8b65d5",
          point.name,
          point.type || "Municipal infrastructure",
          point.description
        );
      });
    }

    if (layers.reports) {
      reports.forEach((report) => {
        addMarker(
          report.position,
          "report",
          report.severity === "High"
            ? "#e44e55"
            : report.severity === "Medium"
              ? "#e6a23c"
              : "#3985e8",
          report.category || "Public report",
          report.status || "Reported",
          report.description
        );
      });
    }

    if (layers.wastePoints) {
      wasteManagementPoints.forEach((point) => {
        addMarker(
          point.position,
          "infrastructure",
          point.type === "dumping"
            ? "#e44e55"
            : point.type === "recycling"
              ? "#16a36a"
              : "#3985e8",
          point.name,
          point.type,
          point.description
        );
      });
    }

    return () => {
      staticMarkersRef.current.forEach((marker) => marker.remove());
      staticMarkersRef.current = [];
    };
  }, [
    mapReady,
    locations,
    reports,
    infrastructure,
    layers.areas,
    layers.infrastructure,
    layers.reports,
    layers.wastePoints,
  ]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map || !mapReady) return;

    vehicleMarkersRef.current.forEach((marker) => marker.remove());
    workerMarkersRef.current.forEach((marker) => marker.remove());

    vehicleMarkersRef.current = [];
    workerMarkersRef.current = [];

    const routeFeatures = [];

    const validPosition = (position) =>
      Array.isArray(position) &&
      position.length === 2 &&
      Number.isFinite(Number(position[0])) &&
      Number.isFinite(Number(position[1]));

    const createPopup = (title, lines) => {
      const popupNode = document.createElement("div");
      popupNode.className = "urbanova-map-popup";

      const heading = document.createElement("strong");
      heading.textContent = title;
      popupNode.appendChild(heading);

      lines.forEach((line) => {
        const item = document.createElement("span");
        item.textContent = line;
        popupNode.appendChild(item);
      });

      return new maplibregl.Popup({
        offset: 22,
        closeButton: true,
        maxWidth: "250px",
      }).setDOMContent(popupNode);
    };

    const vehicleAnimationItems = layers.vehicles
      ? vehicles
          .filter((vehicle) => validPosition(vehicle.position))
          .map((vehicle, index) => {
            const start = [
              Number(vehicle.position[1]),
              Number(vehicle.position[0]),
            ];

            let destination = null;

            if (validPosition(vehicle.destination)) {
              destination = [
                Number(vehicle.destination[1]),
                Number(vehicle.destination[0]),
              ];
            }

            let route = null;
            let movementType = "static";

            if (vehicle.status === "On the way" && destination) {
              route = [start, destination];
              movementType = "destination";
            } else if (
              vehicle.status === "Working" ||
              vehicle.status === "On the way"
            ) {
              route = [
                start,
                [start[0] + 0.0015, start[1] + 0.001],
                [start[0] + 0.0025, start[1] - 0.0005],
                [start[0] + 0.001, start[1] - 0.0015],
                [start[0] - 0.001, start[1] - 0.0005],
                start,
              ];

              movementType = "patrol";
            }

            const marker = new maplibregl.Marker({
              element: createVehicleElement(vehicle),
              anchor: "center",
            })
              .setLngLat(start)
              .setPopup(
                createPopup(vehicle.name, [
                  vehicle.registration || "",
                  `Status: ${vehicle.status}`,
                  `Area: ${vehicle.area || "Not specified"}`,
                  `Task: ${vehicle.task || "No task assigned"}`,
                  `Task progress: ${vehicle.progress || 0}%`,
                ])
              )
              .addTo(map);

            vehicleMarkersRef.current.push(marker);

            if (route) {
              routeFeatures.push({
                type: "Feature",
                properties: {
                  vehicleId: vehicle.id,
                },
                geometry: {
                  type: "LineString",
                  coordinates: route,
                },
              });
            }

            return {
              id: vehicle.id,
              marker,
              route,
              movementType,
              progress: movementType === "patrol" ? index * 0.17 : 0,
              speed: movementType === "destination" ? 0.004 : 0.012,
              finished: false,
            };
          })
      : [];

    const workerAnimationItems = layers.workers
      ? workers
          .filter((worker) => validPosition(worker.position))
          .map((worker) => {
            const start = [
              Number(worker.position[1]),
              Number(worker.position[0]),
            ];

            let destination = null;

            if (validPosition(worker.destination)) {
              destination = [
                Number(worker.destination[1]),
                Number(worker.destination[0]),
              ];
            }

            const marker = new maplibregl.Marker({
              element: createMarkerElement(
                "worker",
                STATUS_COLORS[worker.status] || "#16a36a"
              ),
              anchor: "center",
            })
              .setLngLat(start)
              .setPopup(
                createPopup(worker.name, [
                  worker.team || "Field workforce",
                  `Status: ${worker.status}`,
                  `Area: ${worker.area || "Not specified"}`,
                  `Task: ${worker.task || "No task assigned"}`,
                ])
              )
              .addTo(map);

            workerMarkersRef.current.push(marker);

            return {
              id: worker.id,
              vehicleId: worker.vehicleId,
              marker,
              start,
              destination,
              moving: worker.status === "On the way" && !!destination,
            };
          })
      : [];

    const routeSource = map.getSource("urbanova-vehicle-routes");

    if (routeSource) {
      routeSource.setData({
        type: "FeatureCollection",
        features: routeFeatures,
      });
    }

    const interval = window.setInterval(() => {
      const updatedFeatures = [];

      vehicleAnimationItems.forEach((item) => {
        if (!item.route || item.finished) return;

        const route = item.route;

        if (item.movementType === "destination") {
          item.progress = Math.min(1, item.progress + item.speed);

          const start = route[0];
          const end = route[1];

          const longitude =
            start[0] + (end[0] - start[0]) * item.progress;

          const latitude =
            start[1] + (end[1] - start[1]) * item.progress;

          item.marker.setLngLat([longitude, latitude]);

          workerAnimationItems.forEach((workerItem) => {
            if (
              workerItem.vehicleId !== item.id ||
              !workerItem.moving ||
              !workerItem.destination
            ) {
              return;
            }

            const workerStart = workerItem.start;
            const workerEnd = workerItem.destination;

            const workerLongitude =
              workerStart[0] +
              (workerEnd[0] - workerStart[0]) * item.progress;

            const workerLatitude =
              workerStart[1] +
              (workerEnd[1] - workerStart[1]) * item.progress;

            workerItem.marker.setLngLat([
              workerLongitude,
              workerLatitude,
            ]);
          });

          if (item.progress >= 1) {
            item.finished = true;
          }
        } else {
          const segmentCount = route.length - 1;

          item.progress =
            (item.progress + item.speed) % segmentCount;

          const segmentIndex = Math.floor(item.progress);
          const segmentProgress = item.progress - segmentIndex;

          const start = route[segmentIndex];
          const end = route[segmentIndex + 1];

          const longitude =
            start[0] + (end[0] - start[0]) * segmentProgress;

          const latitude =
            start[1] + (end[1] - start[1]) * segmentProgress;

          item.marker.setLngLat([longitude, latitude]);
        }

        updatedFeatures.push({
          type: "Feature",
          properties: {
            vehicleId: item.id,
          },
          geometry: {
            type: "LineString",
            coordinates: route,
          },
        });
      });

      const source = map.getSource("urbanova-vehicle-routes");

      if (source) {
        source.setData({
          type: "FeatureCollection",
          features: updatedFeatures,
        });
      }
    }, 1200);

    return () => {
      window.clearInterval(interval);

      vehicleMarkersRef.current.forEach((marker) => marker.remove());
      workerMarkersRef.current.forEach((marker) => marker.remove());

      vehicleMarkersRef.current = [];
      workerMarkersRef.current = [];

      const source = map.getSource("urbanova-vehicle-routes");

      if (source) {
        source.setData({
          type: "FeatureCollection",
          features: [],
        });
      }
    };
  }, [mapReady, vehicles, workers, layers.vehicles, layers.workers]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map || !mapReady || !selectedArea?.position) return;

    map.flyTo({
      center: [
        selectedArea.position[1],
        selectedArea.position[0],
      ],
      zoom: 14,
      duration: 1000,
    });
  }, [selectedArea, mapReady]);

  return (
    <div className="urbanova-map-container" ref={mapContainer}>
      <div className="urbanova-map-watermark">
        <span className="watermark-dot" />
        URBANOVA CITY OPERATIONS
      </div>

      <div className="urbanova-map-demo-label">
        SIMULATED GPS TRACKING
      </div>
    </div>
  );
}

function WasteMap() {
  const {
    reports,
    vehicles,
    setVehicles,
    workers,
    setWorkers,
    tasks,
    setTasks,
  } = useDashboard();

  const [selectedAreaId, setSelectedAreaId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("vehicles");

  const [layers, setLayers] = useState({
    areas: true,
    vehicles: true,
    workers: true,
    infrastructure: true,
    reports: true,
    wastePoints: false,
  });

  const [showLayerMenu, setShowLayerMenu] = useState(false);

  const [selectedVehicleId, setSelectedVehicleId] = useState("");
  const [selectedWorkerIds, setSelectedWorkerIds] = useState([]);
  const [assignmentMessage, setAssignmentMessage] = useState("");

  const selectedArea = useMemo(
    () =>
      demoLocations.find((area) => area.id === selectedAreaId) || null,
    [selectedAreaId]
  );

  const totalWaste = demoLocations.reduce(
    (sum, area) => sum + Number(area.dailyWaste || 0),
    0
  );

  const totalRecyclable = demoLocations.reduce(
    (sum, area) => sum + Number(area.recyclable || 0),
    0
  );

  const totalRecovered = demoLocations.reduce(
    (sum, area) => sum + Number(area.recovered || 0),
    0
  );

  const activeVehicles = vehicles.filter((vehicle) =>
    ["Working", "On the way"].includes(vehicle.status)
  ).length;

  const activeWorkers = workers.filter((worker) =>
    ["Working", "On the way"].includes(worker.status)
  ).length;

  const pendingReports = reports.filter(
    (report) => report.status !== "Resolved"
  ).length;

  const resolvedReports = reports.filter(
    (report) => report.status === "Resolved"
  ).length;

  const availableVehicles = vehicles.filter(
    (vehicle) => vehicle.status === "Available"
  );

  const availableWorkers = workers.filter(
    (worker) => worker.status === "Available"
  );

  const infrastructure = [
    ...collectionPoints.map((point) => ({
      ...point,
      type: "collection",
      description: "Demonstration collection facility",
    })),

    ...recyclingPoints.map((point) => ({
      ...point,
      type: "recycling",
      description: "Proposed demonstration recycling facility",
    })),

    ...municipalFacilities.map((point) => ({
      ...point,
      type: "facility",
      description: "Municipal facility reference",
    })),
  ].filter((point) => point.position);

  const filteredVehicles = vehicles.filter((vehicle) =>
    `${vehicle.name} ${vehicle.registration} ${vehicle.area}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const filteredWorkers = workers.filter((worker) =>
    `${worker.name} ${worker.team} ${worker.area}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const filteredTasks = tasks.filter((task) =>
    `${task.title} ${task.area} ${task.category}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const toggleLayer = (key) => {
    setLayers((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const toggleWorkerSelection = (workerId) => {
    setSelectedWorkerIds((previous) =>
      previous.includes(workerId)
        ? previous.filter((id) => id !== workerId)
        : [...previous, workerId]
    );

    setAssignmentMessage("");
  };

  const useRecommendedResources = (recommendations) => {
    if (!recommendations.bestVehicle) {
      setAssignmentMessage("No available vehicle recommendation found.");
      return;
    }

    if (recommendations.recommendedWorkers.length === 0) {
      setAssignmentMessage("No available workers found.");
      return;
    }

    setSelectedVehicleId(recommendations.bestVehicle.id);

    setSelectedWorkerIds(
      recommendations.recommendedWorkers.map((worker) => worker.id)
    );

    setAssignmentMessage("Recommended resources selected. Review and assign.");
  };

  const releaseTaskResources = (task, markCompleted = false) => {
    const assignedWorkerIds = Array.isArray(task.assignedWorkers)
      ? task.assignedWorkers
      : [];

    setVehicles((previous) =>
      previous.map((vehicle) => {
        if (vehicle.id !== task.assignedVehicle) return vehicle;

        const updated = {
          ...vehicle,
          status: "Available",
          task: null,
          progress: 0,
          crew: 0,
        };

        delete updated.destination;
        return updated;
      })
    );

    setWorkers((previous) =>
      previous.map((worker) => {
        const belongsToTask =
          assignedWorkerIds.includes(worker.id) ||
          (task.assignedVehicle &&
            worker.vehicleId === task.assignedVehicle);

        if (!belongsToTask) return worker;

        const updated = {
          ...worker,
          status: "Available",
          task: null,
          vehicleId: null,
        };

        delete updated.destination;
        return updated;
      })
    );

    setTasks((previous) =>
      previous.map((item) =>
        item.id === task.id
          ? {
              ...item,
              status: markCompleted ? "Completed" : "Unassigned",
              assignedVehicle: null,
              assignedTeam: null,
              assignedWorkers: [],
              progress: markCompleted ? 100 : 0,
            }
          : item
      )
    );

    setSelectedVehicleId("");
    setSelectedWorkerIds([]);

    setAssignmentMessage(
      markCompleted
        ? `Task "${task.title}" completed and its resources released.`
        : `Task "${task.title}" unassigned and its resources released.`
    );
  };

  const assignResources = (task) => {
    if (!selectedVehicleId) {
      setAssignmentMessage("Please select an available vehicle.");
      return;
    }

    if (selectedWorkerIds.length === 0) {
      setAssignmentMessage("Please select at least one available worker.");
      return;
    }

    const currentTaskWorkerIds = Array.isArray(task.assignedWorkers)
      ? task.assignedWorkers
      : [];

    const vehicle = vehicles.find(
      (item) =>
        item.id === selectedVehicleId &&
        (item.status === "Available" || item.id === task.assignedVehicle)
    );

    const selectedWorkers = workers.filter(
      (worker) =>
        selectedWorkerIds.includes(worker.id) &&
        (worker.status === "Available" ||
          currentTaskWorkerIds.includes(worker.id))
    );

    if (!vehicle) {
      setAssignmentMessage(
        "That vehicle is no longer available. Please select another."
      );
      return;
    }

    if (selectedWorkers.length !== selectedWorkerIds.length) {
      setAssignmentMessage(
        "One or more selected workers are no longer available. Please refresh your selection."
      );
      return;
    }

    const targetArea =
      demoLocations.find((area) => area.id === task.areaId) ||
      demoLocations.find(
        (area) =>
          area.name?.toLowerCase() === task.area?.toLowerCase()
      );

    if (!targetArea?.position) {
      setAssignmentMessage(
        "The task location could not be found on the map."
      );
      return;
    }

    const destination = [
      Number(targetArea.position[0]),
      Number(targetArea.position[1]),
    ];

    const vehicleStartPosition = vehicle.position;

    if (
      !Array.isArray(vehicleStartPosition) ||
      vehicleStartPosition.length !== 2
    ) {
      setAssignmentMessage(
        "The selected vehicle does not have a valid starting location."
      );
      return;
    }

    const teamNames = [
      ...new Set(selectedWorkers.map((worker) => worker.team)),
    ];

    setVehicles((previous) =>
      previous.map((item) => {
        if (item.id === task.assignedVehicle && item.id !== vehicle.id) {
          const released = {
            ...item,
            status: "Available",
            task: null,
            progress: 0,
            crew: 0,
          };

          delete released.destination;
          return released;
        }

        if (item.id !== vehicle.id) return item;

        return {
          ...item,
          status: "On the way",
          area: task.area,
          areaId: targetArea.id,
          task: task.title,
          progress: 0,
          crew: selectedWorkers.length,
          destination,
        };
      })
    );

    setWorkers((previous) =>
      previous.map((worker) => {
        const wasAssignedToTask = currentTaskWorkerIds.includes(worker.id);
        const remainsOnTask = selectedWorkerIds.includes(worker.id);

        if (wasAssignedToTask && !remainsOnTask) {
          const released = {
            ...worker,
            status: "Available",
            task: null,
            vehicleId: null,
          };

          delete released.destination;
          return released;
        }

        if (!remainsOnTask) return worker;

        return {
          ...worker,
          status: "On the way",
          area: task.area,
          areaId: targetArea.id,
          task: task.title,
          vehicleId: vehicle.id,
          position: worker.position || vehicleStartPosition,
          destination,
        };
      })
    );

    setTasks((previous) =>
      previous.map((item) =>
        item.id === task.id
          ? {
              ...item,
              status: "Assigned",
              assignedVehicle: vehicle.id,
              assignedTeam: teamNames.join(", "),
              assignedWorkers: [...selectedWorkerIds],
              progress: 0,
            }
          : item
      )
    );

    setSelectedVehicleId("");
    setSelectedWorkerIds([]);

    setAssignmentMessage(
      `Resources successfully assigned to "${task.title}".`
    );
  };

  const resetMap = () => {
    setSelectedAreaId("");

    setLayers({
      areas: true,
      vehicles: true,
      workers: true,
      infrastructure: true,
      reports: true,
      wastePoints: false,
    });
  };

  return (
    <div className="urbanova-page">
      <header className="urbanova-page-header">
        <div>
          <div className="urbanova-brand-line">
            <span className="urbanova-brand-mark">
              <Activity size={17} />
            </span>

            <span>URBANOVA / CITY INTELLIGENCE</span>
          </div>

          <h1>Municipal Operations Centre</h1>

          <p>
            A unified operational view of waste management,
            municipal resources, and field activity across Jalandhar.
          </p>
        </div>

        <div className="urbanova-header-actions">
          <div className="urbanova-system-status">
            <span />
            DEMO ENVIRONMENT
          </div>

          <button className="urbanova-reset-button" onClick={resetMap}>
            <RefreshCw size={15} />
            Reset map
          </button>
        </div>
      </header>

      <div className="urbanova-demo-notice">
        <AlertTriangle size={17} />

        <div>
          <strong>Demonstration data</strong>

          <span>
            Vehicle movement, worker positions, tasks and operational
            activity are simulated. They are not live municipal GPS feeds.
          </span>
        </div>
      </div>

      <section className="urbanova-stats-grid">
        <StatCard
          icon={Truck}
          label="Active municipal vehicles"
          value={`${activeVehicles}/${vehicles.length}`}
          detail="Working or travelling"
          color="blue"
        />

        <StatCard
          icon={Users}
          label="Active field workforce"
          value={`${activeWorkers}/${workers.length}`}
          detail="Working or travelling"
          color="purple"
        />

        <StatCard
          icon={AlertTriangle}
          label="Pending public reports"
          value={formatNumber(pendingReports)}
          detail={`${resolvedReports} resolved reports`}
          color="orange"
        />

        <StatCard
          icon={Recycle}
          label="Daily waste generation"
          value={`${totalWaste.toFixed(1)} t`}
          detail={`${totalRecyclable.toFixed(1)} t recyclable`}
          color="green"
        />

        <StatCard
          icon={CheckCircle2}
          label="Waste recovered"
          value={`${totalRecovered.toFixed(1)} t`}
          detail={
            totalRecyclable
              ? `${((totalRecovered / totalRecyclable) * 100).toFixed(1)}% of recyclable waste`
              : "No data available"
          }
          color="teal"
        />
      </section>

      <section className="urbanova-main-grid">
        <div className="urbanova-map-panel">
          <div className="urbanova-panel-header">
            <div>
              <span className="urbanova-eyebrow">
                GEOSPATIAL COMMAND
              </span>

              <h2>City Operations Map</h2>

              <p>
                Track municipal vehicles, field teams and service locations
              </p>
            </div>

            <div className="urbanova-map-actions">
              <button
                className={`urbanova-layer-button ${
                  showLayerMenu ? "active" : ""
                }`}
                onClick={() => setShowLayerMenu((value) => !value)}
              >
                <Layers size={16} />
                Layers
                <ChevronDown size={14} />
              </button>

              {showLayerMenu && (
                <div className="urbanova-layer-menu">
                  <strong>Map layers</strong>

                  {[
                    ["areas", "Service areas and names"],
                    ["vehicles", "Municipal vehicles"],
                    ["workers", "Field workforce"],
                    ["infrastructure", "Infrastructure"],
                    ["reports", "Public reports"],
                    ["wastePoints", "Waste management points"],
                  ].map(([key, label]) => (
                    <label key={key}>
                      <input
                        type="checkbox"
                        checked={layers[key]}
                        onChange={() => toggleLayer(key)}
                      />

                      {label}
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="urbanova-map-legend">
            <span>
              <i className="legend-blue" />
              Service areas
            </span>

            <span>
              <i className="legend-vehicle" />
              Moving vehicles
            </span>

            <span>
              <i className="legend-worker" />
              Workers
            </span>

            <span>
              <i className="legend-purple" />
              Infrastructure
            </span>

            <span>
              <i className="legend-red" />
              Public reports
            </span>
          </div>

          <UrbanovaMap
            locations={demoLocations}
            reports={reports}
            vehicles={vehicles}
            workers={workers}
            infrastructure={infrastructure}
            selectedArea={selectedArea}
            layers={layers}
          />

          <div className="urbanova-map-footer">
            <div>
              <MapPin size={15} />
              Jalandhar, Punjab
            </div>

            <span>
              Map data © OpenStreetMap contributors · OpenFreeMap
            </span>
          </div>
        </div>

        <aside className="urbanova-operations-panel">
          <div className="urbanova-operations-heading">
            <div>
              <span className="urbanova-eyebrow">
                FIELD OPERATIONS
              </span>

              <h2>Resource Monitor</h2>
            </div>

            <span className="urbanova-demo-pill">
              SIMULATED
            </span>
          </div>

          <div className="urbanova-tab-bar">
            <button
              className={activeTab === "vehicles" ? "active" : ""}
              onClick={() => setActiveTab("vehicles")}
            >
              <Truck size={15} />
              Fleet
            </button>

            <button
              className={activeTab === "workers" ? "active" : ""}
              onClick={() => setActiveTab("workers")}
            >
              <Users size={15} />
              Workforce
            </button>

            <button
              className={activeTab === "tasks" ? "active" : ""}
              onClick={() => setActiveTab("tasks")}
            >
              <CheckCircle2 size={15} />
              Tasks
            </button>
          </div>

          <div className="urbanova-search-box">
            <Search size={16} />

            <input
              type="text"
              placeholder="Search resources..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            {searchTerm && (
              <button onClick={() => setSearchTerm("")}>
                <X size={14} />
              </button>
            )}
          </div>

          {activeTab === "vehicles" && (
            <div className="urbanova-resource-list">
              {filteredVehicles.map((vehicle) => (
                <div
                  className="urbanova-resource-card"
                  key={vehicle.id}
                >
                  <div className="resource-card-top">
                    <div className="resource-icon vehicle-icon">
                      <Truck size={17} />
                    </div>

                    <div className="resource-main">
                      <strong>{vehicle.name}</strong>

                      <span>
                        {vehicle.registration} · {vehicle.type}
                      </span>
                    </div>

                    <span
                      className="urbanova-status-dot"
                      style={{
                        "--status-color":
                          STATUS_COLORS[vehicle.status] || "#8994a3",
                      }}
                    />
                  </div>

                  <div className="resource-card-detail">
                    <span>
                      <MapPin size={13} />
                      {vehicle.area}
                    </span>

                    <span>{vehicle.status}</span>
                  </div>

                  <p>{vehicle.task}</p>

                  <div className="resource-progress">
                    <div>
                      <span>Task progress</span>
                      <strong>{vehicle.progress}%</strong>
                    </div>

                    <div className="progress-track">
                      <span
                        style={{
                          width: `${vehicle.progress}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}

              {filteredVehicles.length === 0 && (
                <div className="urbanova-empty-state">
                  No vehicles match your search.
                </div>
              )}
            </div>
          )}

          {activeTab === "workers" && (
            <div className="urbanova-resource-list">
              {filteredWorkers.map((worker) => (
                <div
                  className="urbanova-resource-card"
                  key={worker.id}
                >
                  <div className="resource-card-top">
                    <div className="resource-icon worker-icon">
                      <Users size={17} />
                    </div>

                    <div className="resource-main">
                      <strong>{worker.name}</strong>
                      <span>{worker.team}</span>
                    </div>

                    <span
                      className="urbanova-status-dot"
                      style={{
                        "--status-color":
                          STATUS_COLORS[worker.status] || "#8994a3",
                      }}
                    />
                  </div>

                  <div className="resource-card-detail">
                    <span>
                      <MapPin size={13} />
                      {worker.area}
                    </span>

                    <span>{worker.status}</span>
                  </div>

                  <p>{worker.task}</p>
                </div>
              ))}

              {filteredWorkers.length === 0 && (
                <div className="urbanova-empty-state">
                  No workers match your search.
                </div>
              )}
            </div>
          )}

          {activeTab === "tasks" && (
            <div className="urbanova-resource-list">
              {filteredTasks.map((task) => {
                const isCompleted =
                  String(task.status || "").toLowerCase() === "completed";

                const canManageTask = !isCompleted;

                const currentTaskWorkerIds = Array.isArray(task.assignedWorkers)
                  ? task.assignedWorkers
                  : [];

                const taskAvailableVehicles = vehicles.filter(
                  (vehicle) =>
                    vehicle.status === "Available" ||
                    vehicle.id === task.assignedVehicle
                );

                const taskAvailableWorkers = workers.filter(
                  (worker) =>
                    worker.status === "Available" ||
                    currentTaskWorkerIds.includes(worker.id)
                );

                const recommendationVehicles = taskAvailableVehicles.map(
                  (vehicle) => ({
                    ...vehicle,
                    status: "Available",
                  })
                );

                const recommendationWorkers = taskAvailableWorkers.map(
                  (worker) => ({
                    ...worker,
                    status: "Available",
                    vehicleId: null,
                  })
                );

                const recommendations = canManageTask
                  ? getTaskAssignmentRecommendations(
                      task,
                      recommendationVehicles,
                      recommendationWorkers
                    )
                  : null;

                return (
                  <div
                    className="urbanova-resource-card"
                    key={task.id}
                  >
                    <div className="resource-card-top">
                      <div className="resource-icon task-icon">
                        <CheckCircle2 size={17} />
                      </div>

                      <div className="resource-main">
                        <strong>{task.title}</strong>
                        <span>{task.category}</span>
                      </div>
                    </div>

                    <div className="resource-card-detail">
                      <span>
                        <MapPin size={13} />
                        {task.area}
                      </span>

                      <span>{task.status}</span>
                    </div>

                    <div className="resource-progress">
                      <div>
                        <span>Completion</span>
                        <strong>{task.progress}%</strong>
                      </div>

                      <div className="progress-track">
                        <span
                          style={{
                            width: `${task.progress}%`,
                          }}
                        />
                      </div>
                    </div>

                    <p>
                      Priority: {task.priority} ·{" "}
                      {task.assignedTeam || "No team assigned"}
                    </p>

                    {!isCompleted &&
                      (task.assignedVehicle ||
                        currentTaskWorkerIds.length > 0) && (
                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            marginTop: "12px",
                            flexWrap: "wrap",
                          }}
                        >
                          <button
                            onClick={() =>
                              releaseTaskResources(task, false)
                            }
                            style={{
                              flex: "1 1 130px",
                              padding: "9px",
                              border: "1px solid #d7e0eb",
                              borderRadius: "6px",
                              background: "#fff",
                              color: "#53657a",
                              fontSize: "11px",
                              fontWeight: "700",
                              cursor: "pointer",
                            }}
                          >
                            Release & unassign
                          </button>

                          <button
                            onClick={() =>
                              releaseTaskResources(task, true)
                            }
                            style={{
                              flex: "1 1 130px",
                              padding: "9px",
                              border: "none",
                              borderRadius: "6px",
                              background: "#168653",
                              color: "#fff",
                              fontSize: "11px",
                              fontWeight: "700",
                              cursor: "pointer",
                            }}
                          >
                            Mark completed & release
                          </button>
                        </div>
                      )}

                    {canManageTask && (
                      <div
                        style={{
                          marginTop: "14px",
                          padding: "13px",
                          background: "#f7f9fc",
                          border: "1px solid #e3e9f1",
                          borderRadius: "9px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "7px",
                            marginBottom: "12px",
                          }}
                        >
                          <Sparkles size={16} color="#2469c8" />

                          <strong
                            style={{
                              fontSize: "12px",
                              color: "#26364b",
                            }}
                          >
                            Smart assignment recommendations
                          </strong>
                        </div>

                        {recommendations.bestVehicle ? (
                          <div
                            style={{
                              padding: "10px",
                              background: "#fff",
                              border: "1px solid #dce7f5",
                              borderRadius: "7px",
                              marginBottom: "10px",
                            }}
                          >
                            <span
                              style={{
                                display: "block",
                                fontSize: "10px",
                                color: "#718096",
                                fontWeight: "700",
                                marginBottom: "5px",
                              }}
                            >
                              RECOMMENDED VEHICLE
                            </span>

                            <strong
                              style={{
                                display: "block",
                                fontSize: "12px",
                                color: "#26364b",
                              }}
                            >
                              {recommendations.bestVehicle.name}
                            </strong>

                            <span
                              style={{
                                display: "block",
                                fontSize: "11px",
                                color: "#168653",
                                marginTop: "4px",
                              }}
                            >
                              {recommendations.bestVehicle.distanceKm} km
                              away · Best vehicle match
                            </span>
                          </div>
                        ) : (
                          <p
                            style={{
                              fontSize: "11px",
                              color: "#bd5656",
                            }}
                          >
                            No available vehicles for recommendation.
                          </p>
                        )}

                        <span
                          style={{
                            display: "block",
                            fontSize: "10px",
                            color: "#718096",
                            fontWeight: "700",
                            marginBottom: "7px",
                          }}
                        >
                          NEAREST AVAILABLE WORKERS
                        </span>

                        {recommendations.recommendedWorkers.length > 0 ? (
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "7px",
                              marginBottom: "12px",
                            }}
                          >
                            {recommendations.recommendedWorkers.map(
                              (worker, index) => (
                                <div
                                  key={worker.id}
                                  style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    fontSize: "11px",
                                    color: "#35475c",
                                    background: "#fff",
                                    padding: "8px",
                                    borderRadius: "6px",
                                  }}
                                >
                                  <span>
                                    {index + 1}. {worker.name}
                                  </span>

                                  <strong>
                                    {worker.distanceKm} km
                                  </strong>
                                </div>
                              )
                            )}
                          </div>
                        ) : (
                          <p
                            style={{
                              fontSize: "11px",
                              color: "#bd5656",
                            }}
                          >
                            No available workers found.
                          </p>
                        )}

                        <button
                          onClick={() =>
                            useRecommendedResources(recommendations)
                          }
                          disabled={
                            !recommendations.bestVehicle ||
                            recommendations.recommendedWorkers.length === 0
                          }
                          style={{
                            width: "100%",
                            padding: "10px",
                            border: "1px solid #2469c8",
                            borderRadius: "6px",
                            background: "#edf4ff",
                            color: "#2469c8",
                            fontWeight: "700",
                            fontSize: "11px",
                            cursor: "pointer",
                            marginBottom: "13px",
                          }}
                        >
                          <Sparkles
                            size={13}
                            style={{
                              display: "inline",
                              verticalAlign: "middle",
                              marginRight: "5px",
                            }}
                          />
                          Use recommended resources
                        </button>

                        <strong
                          style={{
                            display: "block",
                            fontSize: "12px",
                            marginBottom: "10px",
                            color: "#26364b",
                          }}
                        >
                          Review or manually assign resources
                        </strong>

                        <label
                          style={{
                            display: "block",
                            fontSize: "11px",
                            fontWeight: "700",
                            marginBottom: "6px",
                            color: "#53657a",
                          }}
                        >
                          SELECT VEHICLE
                        </label>

                        <select
                          value={selectedVehicleId}
                          onChange={(event) => {
                            setSelectedVehicleId(event.target.value);
                            setAssignmentMessage("");
                          }}
                          style={{
                            width: "100%",
                            padding: "10px",
                            border: "1px solid #d7e0eb",
                            borderRadius: "6px",
                            background: "#fff",
                            fontSize: "12px",
                            marginBottom: "12px",
                          }}
                        >
                          <option value="">
                            Choose an available vehicle
                          </option>

                          {taskAvailableVehicles.map((vehicle) => (
                            <option
                              key={vehicle.id}
                              value={vehicle.id}
                            >
                              {vehicle.name} — {vehicle.registration}
                            </option>
                          ))}
                        </select>

                        <label
                          style={{
                            display: "block",
                            fontSize: "11px",
                            fontWeight: "700",
                            marginBottom: "7px",
                            color: "#53657a",
                          }}
                        >
                          SELECT WORKERS
                        </label>

                        {taskAvailableWorkers.length > 0 ? (
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "8px",
                              marginBottom: "13px",
                            }}
                          >
                            {taskAvailableWorkers.map((worker) => (
                              <label
                                key={worker.id}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "8px",
                                  fontSize: "12px",
                                  color: "#35475c",
                                  cursor: "pointer",
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={selectedWorkerIds.includes(
                                    worker.id
                                  )}
                                  onChange={() =>
                                    toggleWorkerSelection(worker.id)
                                  }
                                />

                                <span>
                                  {worker.name} · {worker.team}
                                </span>
                              </label>
                            ))}
                          </div>
                        ) : (
                          <p
                            style={{
                              color: "#bd5656",
                              fontSize: "12px",
                            }}
                          >
                            No available workers right now.
                          </p>
                        )}

                        <button
                          onClick={() => assignResources(task)}
                          disabled={
                            !taskAvailableVehicles.length ||
                            !taskAvailableWorkers.length
                          }
                          style={{
                            width: "100%",
                            padding: "11px",
                            border: "none",
                            borderRadius: "6px",
                            background:
                              taskAvailableVehicles.length &&
                              taskAvailableWorkers.length
                                ? "#2469c8"
                                : "#9aa8b8",
                            color: "#fff",
                            fontWeight: "700",
                            fontSize: "12px",
                            cursor:
                              taskAvailableVehicles.length &&
                              taskAvailableWorkers.length
                                ? "pointer"
                                : "not-allowed",
                          }}
                        >
                          <Truck
                            size={14}
                            style={{
                              display: "inline",
                              verticalAlign: "middle",
                              marginRight: "6px",
                            }}
                          />
                          Assign resources
                        </button>

                        {assignmentMessage && (
                          <p
                            style={{
                              marginTop: "9px",
                              fontSize: "11px",
                              lineHeight: "1.5",
                              color: assignmentMessage.startsWith(
                                "Resources successfully"
                              )
                                ? "#168653"
                                : "#bd5656",
                            }}
                          >
                            {assignmentMessage}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {filteredTasks.length === 0 && (
                <div className="urbanova-empty-state">
                  No tasks match your search.
                </div>
              )}
            </div>
          )}
        </aside>
      </section>

      <section className="urbanova-lower-grid">
        <div className="urbanova-content-panel">
          <SectionHeading
            eyebrow="CITY-WIDE COVERAGE"
            title="Service Area Explorer"
            action={
              <span className="urbanova-count-label">
                {demoLocations.length} areas
              </span>
            }
          />

          <div className="urbanova-area-grid">
            {demoLocations.map((area) => (
              <button
                key={area.id}
                className={`urbanova-area-card ${
                  selectedAreaId === area.id ? "selected" : ""
                }`}
                onClick={() => setSelectedAreaId(area.id)}
              >
                <div className="area-card-heading">
                  <span>{area.name}</span>
                  <Navigation size={14} />
                </div>

                <strong>
                  {Number(area.dailyWaste || 0).toFixed(1)} t
                </strong>

                <small>Daily waste generation</small>

                <div className="area-card-bar">
                  <span
                    style={{
                      width: `${
                        totalWaste
                          ? (Number(area.dailyWaste || 0) / totalWaste) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="urbanova-content-panel">
          <SectionHeading
            eyebrow="MUNICIPAL INFRASTRUCTURE"
            title="Infrastructure Overview"
          />

          <div className="urbanova-infrastructure-list">
            <div>
              <span className="infrastructure-icon collection">
                <Truck size={17} />
              </span>

              <div>
                <strong>Collection points</strong>
                <small>Waste collection locations</small>
              </div>

              <b>{collectionPoints.length}</b>
            </div>

            <div>
              <span className="infrastructure-icon recycling">
                <Recycle size={17} />
              </span>

              <div>
                <strong>Recycling centres</strong>
                <small>Proposed demonstration locations</small>
              </div>

              <b>{recyclingPoints.length}</b>
            </div>

            <div>
              <span className="infrastructure-icon dumping">
                <AlertTriangle size={17} />
              </span>

              <div>
                <strong>Dumping locations</strong>
                <small>
                  Reference locations requiring verification
                </small>
              </div>

              <b>
                {dumpingGrounds.length + dumpingHotspots.length}
              </b>
            </div>

            <div>
              <span className="infrastructure-icon facility">
                <Layers size={17} />
              </span>

              <div>
                <strong>Municipal facilities</strong>
                <small>Facility reference records</small>
              </div>

              <b>{municipalFacilities.length}</b>
            </div>
          </div>

          <div className="urbanova-infrastructure-note">
            <AlertTriangle size={15} />

            Some infrastructure records are proposed or approximate
            and require field verification.
          </div>
        </div>
      </section>

      <footer className="urbanova-page-footer">
        <div>
          <span className="footer-brand-dot" />
          URBANOVA CITY INTELLIGENCE PLATFORM
        </div>

        <span>
          Powered by React · MapLibre · Apache Spark / Scala
        </span>
      </footer>
    </div>
  );
}

export default WasteMap;