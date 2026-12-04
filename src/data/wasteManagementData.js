
import { demoLocations } from "./demoData";

const createPoint = (
  area,
  suffix,
  name,
  type,
  offset,
  description
) => ({
  id: `${area.id}-${suffix}`,
  name,
  type,
  areaId: area.id,
  areaName: area.name,
  position: [
    area.position[0] + offset[0],
    area.position[1] + offset[1],
  ],
  description,
  simulated: true,
});

export const wasteManagementPoints = [
  ...demoLocations.map((area, index) =>
    createPoint(
      area,
      "collection",
      `${area.name} Collection Point`,
      "collection",
      [0.0020, -0.0018],
      `Demonstration waste collection point serving ${area.name}.`
    )
  ),

  ...demoLocations.filter((area, index) => index % 2 === 0).map((area) =>
    createPoint(
      area,
      "dumping",
      `${area.name} Dumping Hotspot`,
      "dumping",
      [-0.0015, 0.0020],
      `Simulated garbage dumping hotspot near ${area.name}.`
    )
  ),

  ...demoLocations.filter((area, index) => index % 3 === 0).map((area) =>
    createPoint(
      area,
      "recycling",
      `${area.name} Recycling Centre`,
      "recycling",
      [0.0010, 0.0025],
      `Proposed demonstration recycling and material recovery centre serving ${area.name}.`
    )
  ),
];

export const wasteManagementSummary = {
  collectionPoints: wasteManagementPoints.filter(
    (point) => point.type === "collection"
  ).length,

  dumpingHotspots: wasteManagementPoints.filter(
    (point) => point.type === "dumping"
  ).length,

  recyclingCentres: wasteManagementPoints.filter(
    (point) => point.type === "recycling"
  ).length,

  totalPoints: wasteManagementPoints.length,
};
