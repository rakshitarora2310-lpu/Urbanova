
import { demoLocations } from "../data/demoData";

const getDistance = (positionA, positionB) => {
  if (!positionA || !positionB) return Infinity;

  const toRadians = (value) => (value * Math.PI) / 180;

  const [lat1, lon1] = positionA;
  const [lat2, lon2] = positionB;

  const earthRadius = 6371;

  const latDifference = toRadians(lat2 - lat1);
  const lonDifference = toRadians(lon2 - lon1);

  const a =
    Math.sin(latDifference / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(lonDifference / 2) ** 2;

  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const getTaskPosition = (task) => {
  const area = demoLocations.find(
    (location) => location.id === task.areaId
  );

  return area?.position ?? null;
};

const getVehicleSuitability = (vehicle, task) => {
  const type = vehicle.type?.toLowerCase() ?? "";
  const category = task.category?.toLowerCase() ?? "";

  if (category.includes("hotspot")) {
    if (type.includes("mini tipper")) return 1;
    if (type.includes("collection")) return 2;
    if (type.includes("compactor")) return 3;
  }

  if (category.includes("waste collection")) {
    if (type.includes("collection")) return 1;
    if (type.includes("compactor")) return 2;
    if (type.includes("mini tipper")) return 3;
  }

  return 2;
};

export const getTaskAssignmentRecommendations = (
  task,
  vehicles,
  workers
) => {
  if (!task) {
    return {
      vehicleRecommendations: [],
      workerRecommendations: [],
      bestVehicle: null,
      recommendedWorkers: [],
    };
  }

  const taskPosition = getTaskPosition(task);

  const vehicleRecommendations = vehicles
    .filter((vehicle) => vehicle.status === "Available")
    .map((vehicle) => ({
      ...vehicle,
      distanceKm: Number(
        getDistance(vehicle.position, taskPosition).toFixed(2)
      ),
      suitability: getVehicleSuitability(vehicle, task),
    }))
    .sort((a, b) => {
      if (a.suitability !== b.suitability) {
        return a.suitability - b.suitability;
      }

      return a.distanceKm - b.distanceKm;
    });

  const workerRecommendations = workers
    .filter(
      (worker) =>
        worker.status === "Available" && !worker.vehicleId
    )
    .map((worker) => ({
      ...worker,
      distanceKm: Number(
        getDistance(worker.position, taskPosition).toFixed(2)
      ),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm);

  return {
    vehicleRecommendations,
    workerRecommendations,
    bestVehicle: vehicleRecommendations[0] ?? null,
    recommendedWorkers: workerRecommendations.slice(0, 2),
  };
};
