
import { demoLocations } from "./demoData";

const getArea = (index) => demoLocations[index % demoLocations.length];

const createPosition = (index, latitudeOffset, longitudeOffset) => {
  const area = getArea(index);

  return [
    area.position[0] + latitudeOffset,
    area.position[1] + longitudeOffset,
  ];
};

const zoneTeams = [
  "North Zone Team",
  "Central Zone Team",
  "South Zone Team",
  "West Zone Team",
  "East Zone Team",
];

const vehicleTypes = [
  "Collection Truck",
  "Mini Tipper",
  "Compactor Truck",
  "Waste Collection Vehicle",
  "Mini Tipper",
];

export const municipalVehicles = [
  {
    id: "vehicle-01",
    name: "Collection Truck 01",
    registration: "DEMO-001",
    type: "Compactor Truck",
    status: "Working",
    area: getArea(0).name,
    areaId: getArea(0).id,
    position: createPosition(0, 0.002, 0.001),
    task: "Scheduled waste collection",
    progress: 68,
    crew: 3,
    simulated: true,
  },
  {
    id: "vehicle-02",
    name: "Collection Truck 02",
    registration: "DEMO-002",
    type: "Collection Truck",
    status: "On the way",
    area: getArea(2).name,
    areaId: getArea(2).id,
    position: createPosition(2, -0.002, 0.002),
    task: "Residential waste pickup",
    progress: 42,
    crew: 2,
    simulated: true,
  },
  {
    id: "vehicle-03",
    name: "Mini Tipper 01",
    registration: "DEMO-003",
    type: "Mini Tipper",
    status: "Assigned",
    area: getArea(4).name,
    areaId: getArea(4).id,
    position: createPosition(4, 0.001, -0.002),
    task: "Dumping hotspot clearance",
    progress: 0,
    crew: 2,
    simulated: true,
  },
  {
    id: "vehicle-04",
    name: "Collection Truck 03",
    registration: "DEMO-004",
    type: "Collection Truck",
    status: "Working",
    area: getArea(6).name,
    areaId: getArea(6).id,
    position: createPosition(6, -0.001, -0.002),
    task: "Market-area collection",
    progress: 84,
    crew: 3,
    simulated: true,
  },
  {
    id: "vehicle-05",
    name: "Compactor Truck 02",
    registration: "DEMO-005",
    type: "Compactor Truck",
    status: "Completed",
    area: getArea(8).name,
    areaId: getArea(8).id,
    position: createPosition(8, 0.002, -0.001),
    task: "Daily collection route",
    progress: 100,
    crew: 3,
    simulated: true,
  },
  {
    id: "vehicle-06",
    name: "Mini Tipper 02",
    registration: "DEMO-006",
    type: "Mini Tipper",
    status: "Available",
    area: getArea(10).name,
    areaId: getArea(10).id,
    position: createPosition(10, -0.002, 0.001),
    task: "Awaiting assignment",
    progress: 0,
    crew: 0,
    simulated: true,
  },

  ...Array.from({ length: 15 }, (_, index) => {
    const number = index + 7;
    const areaIndex = (index * 3 + 1) % demoLocations.length;
    const area = getArea(areaIndex);
    const type = vehicleTypes[index % vehicleTypes.length];

    return {
      id: `vehicle-${String(number).padStart(2, "0")}`,
      name: `${type} ${String(number).padStart(2, "0")}`,
      registration: `DEMO-${String(number).padStart(3, "0")}`,
      type,
      status: "Available",
      area: area.name,
      areaId: area.id,
      position: createPosition(
        areaIndex,
        (index % 5 - 2) * 0.001,
        (index % 4 - 2) * 0.001
      ),
      task: "Awaiting assignment",
      progress: 0,
      crew: 0,
      simulated: true,
    };
  }),
];

export const sanitationWorkers = [
  {
    id: "worker-01",
    name: "Worker 01",
    team: "North Zone Team",
    status: "Working",
    area: getArea(0).name,
    areaId: getArea(0).id,
    position: createPosition(0, 0.001, -0.001),
    task: "Roadside waste collection",
    vehicleId: "vehicle-01",
    simulated: true,
  },
  {
    id: "worker-02",
    name: "Worker 02",
    team: "North Zone Team",
    status: "Working",
    area: getArea(0).name,
    areaId: getArea(0).id,
    position: createPosition(0, -0.001, 0.001),
    task: "Roadside waste collection",
    vehicleId: "vehicle-01",
    simulated: true,
  },
  {
    id: "worker-03",
    name: "Worker 03",
    team: "Central Zone Team",
    status: "On the way",
    area: getArea(2).name,
    areaId: getArea(2).id,
    position: createPosition(2, 0.001, 0.001),
    task: "Residential waste pickup",
    vehicleId: "vehicle-02",
    simulated: true,
  },
  {
    id: "worker-04",
    name: "Worker 04",
    team: "Central Zone Team",
    status: "Assigned",
    area: getArea(4).name,
    areaId: getArea(4).id,
    position: createPosition(4, -0.001, 0.001),
    task: "Hotspot clearance",
    vehicleId: "vehicle-03",
    simulated: true,
  },
  {
    id: "worker-05",
    name: "Worker 05",
    team: "South Zone Team",
    status: "Working",
    area: getArea(6).name,
    areaId: getArea(6).id,
    position: createPosition(6, 0.001, 0.001),
    task: "Market-area collection",
    vehicleId: "vehicle-04",
    simulated: true,
  },
  {
    id: "worker-06",
    name: "Worker 06",
    team: "South Zone Team",
    status: "Available",
    area: getArea(8).name,
    areaId: getArea(8).id,
    position: createPosition(8, -0.001, -0.001),
    task: "Available for assignment",
    vehicleId: null,
    simulated: true,
  },
  {
    id: "worker-07",
    name: "Worker 07",
    team: "West Zone Team",
    status: "Completed",
    area: getArea(8).name,
    areaId: getArea(8).id,
    position: createPosition(8, 0.001, 0.001),
    task: "Daily collection route",
    vehicleId: "vehicle-05",
    simulated: true,
  },
  {
    id: "worker-08",
    name: "Worker 08",
    team: "West Zone Team",
    status: "Available",
    area: getArea(10).name,
    areaId: getArea(10).id,
    position: createPosition(10, 0.001, -0.001),
    task: "Available for assignment",
    vehicleId: null,
    simulated: true,
  },

  ...Array.from({ length: 20 }, (_, index) => {
    const number = index + 9;
    const areaIndex = (index * 2 + 3) % demoLocations.length;
    const area = getArea(areaIndex);

    return {
      id: `worker-${String(number).padStart(2, "0")}`,
      name: `Worker ${String(number).padStart(2, "0")}`,
      team: zoneTeams[index % zoneTeams.length],
      status: "Available",
      area: area.name,
      areaId: area.id,
      position: createPosition(
        areaIndex,
        (index % 5 - 2) * 0.0008,
        (index % 4 - 2) * 0.0008
      ),
      task: "Available for assignment",
      vehicleId: null,
      simulated: true,
    };
  }),
];

const taskTemplates = [
  {
    title: "Residential waste collection",
    category: "Waste Collection",
    priority: "Medium",
    duration: 3,
  },
  {
    title: "Roadside waste clearance",
    category: "Waste Collection",
    priority: "Low",
    duration: 4,
  },
  {
    title: "Illegal dumping hotspot clearance",
    category: "Hotspot Clearance",
    priority: "High",
    duration: 5,
  },
  {
    title: "Market waste collection",
    category: "Waste Collection",
    priority: "High",
    duration: 4,
  },
  {
    title: "Public area sanitation",
    category: "Sanitation",
    priority: "Medium",
    duration: 3,
  },
];

export const municipalTasks = [
  {
    id: "task-01",
    title: "Scheduled waste collection",
    category: "Waste Collection",
    area: getArea(0).name,
    areaId: getArea(0).id,
    priority: "High",
    status: "In Progress",
    assignedVehicle: "vehicle-01",
    assignedTeam: "North Zone Team",
    progress: 68,
    estimatedDurationMinutes: 4,
    simulated: true,
  },
  {
    id: "task-02",
    title: "Residential waste pickup",
    category: "Waste Collection",
    area: getArea(2).name,
    areaId: getArea(2).id,
    priority: "Medium",
    status: "In Progress",
    assignedVehicle: "vehicle-02",
    assignedTeam: "Central Zone Team",
    progress: 42,
    estimatedDurationMinutes: 5,
    simulated: true,
  },
  {
    id: "task-03",
    title: "Dumping hotspot clearance",
    category: "Hotspot Clearance",
    area: getArea(4).name,
    areaId: getArea(4).id,
    priority: "High",
    status: "Assigned",
    assignedVehicle: "vehicle-03",
    assignedTeam: "Central Zone Team",
    progress: 0,
    estimatedDurationMinutes: 5,
    simulated: true,
  },
  {
    id: "task-04",
    title: "Market-area collection",
    category: "Waste Collection",
    area: getArea(6).name,
    areaId: getArea(6).id,
    priority: "Medium",
    status: "In Progress",
    assignedVehicle: "vehicle-04",
    assignedTeam: "South Zone Team",
    progress: 84,
    estimatedDurationMinutes: 4,
    simulated: true,
  },
  {
    id: "task-05",
    title: "Daily collection route",
    category: "Waste Collection",
    area: getArea(8).name,
    areaId: getArea(8).id,
    priority: "Low",
    status: "Completed",
    assignedVehicle: "vehicle-05",
    assignedTeam: "West Zone Team",
    progress: 100,
    estimatedDurationMinutes: 3,
    simulated: true,
  },
  {
    id: "task-06",
    title: "Additional collection capacity",
    category: "Fleet Availability",
    area: getArea(10).name,
    areaId: getArea(10).id,
    priority: "Low",
    status: "Unassigned",
    assignedVehicle: null,
    assignedTeam: null,
    progress: 0,
    estimatedDurationMinutes: 3,
    simulated: true,
  },

  ...Array.from({ length: 15 }, (_, index) => {
    const number = index + 7;
    const areaIndex = (index * 3 + 2) % demoLocations.length;
    const area = getArea(areaIndex);
    const template = taskTemplates[index % taskTemplates.length];

    return {
      id: `task-${String(number).padStart(2, "0")}`,
      title: `${template.title} ${String(number).padStart(2, "0")}`,
      category: template.category,
      area: area.name,
      areaId: area.id,
      priority: template.priority,
      status: "Unassigned",
      assignedVehicle: null,
      assignedTeam: null,
      assignedWorkers: [],
      progress: 0,
      estimatedDurationMinutes: template.duration,
      simulated: true,
    };
  }),
];
