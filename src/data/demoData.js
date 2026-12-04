
export const demoLocations = [
  { id: "model-town", name: "Model Town", position: [31.3165, 75.5762], dailyWaste: 9.2, composition: { organic: 4.1, plastic: 2.2, paper: 1.4, glass: 0.5, other: 1.0 }, recyclable: 4.1, recovered: 2.8 },
  { id: "urban-estate-1", name: "Urban Estate Phase I", position: [31.3025, 75.5900], dailyWaste: 7.8, composition: { organic: 3.5, plastic: 1.8, paper: 1.2, glass: 0.4, other: 0.9 }, recyclable: 3.4, recovered: 2.3 },
  { id: "urban-estate-2", name: "Urban Estate Phase II", position: [31.2920, 75.6020], dailyWaste: 6.7, composition: { organic: 3.0, plastic: 1.5, paper: 1.0, glass: 0.3, other: 0.9 }, recyclable: 2.8, recovered: 1.8 },
  { id: "adarsh-nagar", name: "Adarsh Nagar", position: [31.3360, 75.5700], dailyWaste: 8.5, composition: { organic: 3.8, plastic: 2.0, paper: 1.2, glass: 0.5, other: 1.0 }, recyclable: 3.7, recovered: 2.4 },
  { id: "lajpat-nagar", name: "Lajpat Nagar", position: [31.3220, 75.5840], dailyWaste: 6.4, composition: { organic: 2.9, plastic: 1.5, paper: 0.9, glass: 0.3, other: 0.8 }, recyclable: 2.7, recovered: 1.9 },
  { id: "new-jawahar-nagar", name: "New Jawahar Nagar", position: [31.3190, 75.5680], dailyWaste: 7.1, composition: { organic: 3.1, plastic: 1.7, paper: 1.0, glass: 0.4, other: 0.9 }, recyclable: 3.1, recovered: 2.1 },
  { id: "bmc-chowk", name: "BMC Chowk", position: [31.3260, 75.5790], dailyWaste: 10.5, composition: { organic: 4.1, plastic: 2.8, paper: 1.8, glass: 0.6, other: 1.2 }, recyclable: 5.2, recovered: 3.3 },
  { id: "jyoti-chowk", name: "Jyoti Chowk", position: [31.3250, 75.5700], dailyWaste: 11.2, composition: { organic: 4.4, plastic: 3.0, paper: 1.9, glass: 0.6, other: 1.3 }, recyclable: 5.5, recovered: 3.5 },
  { id: "kapurthala-chowk", name: "Kapurthala Chowk", position: [31.3370, 75.5650], dailyWaste: 8.9, composition: { organic: 3.5, plastic: 2.2, paper: 1.5, glass: 0.5, other: 1.2 }, recyclable: 4.2, recovered: 2.7 },
  { id: "pap-chowk", name: "PAP Chowk", position: [31.3060, 75.6250], dailyWaste: 7.5, composition: { organic: 3.0, plastic: 1.8, paper: 1.1, glass: 0.4, other: 1.2 }, recyclable: 3.3, recovered: 2.0 },
  { id: "rama-mandi", name: "Rama Mandi", position: [31.2890, 75.6420], dailyWaste: 9.8, composition: { organic: 4.0, plastic: 2.4, paper: 1.4, glass: 0.5, other: 1.5 }, recyclable: 4.3, recovered: 2.7 },
  { id: "mithapur", name: "Mithapur", position: [31.2940, 75.5750], dailyWaste: 6.2, composition: { organic: 2.8, plastic: 1.4, paper: 0.9, glass: 0.3, other: 0.8 }, recyclable: 2.6, recovered: 1.7 },
  { id: "jalandhar-cantt", name: "Jalandhar Cantt", position: [31.2795, 75.6170], dailyWaste: 8.1, composition: { organic: 3.3, plastic: 1.9, paper: 1.2, glass: 0.4, other: 1.3 }, recyclable: 3.5, recovered: 2.2 },
  { id: "ladowali-road", name: "Ladowali Road", position: [31.3280, 75.5880], dailyWaste: 7.3, composition: { organic: 2.9, plastic: 1.9, paper: 1.2, glass: 0.4, other: 0.9 }, recyclable: 3.5, recovered: 2.4 },
  { id: "sodal-chowk", name: "Sodal Chowk", position: [31.3430, 75.5900], dailyWaste: 8.7, composition: { organic: 3.5, plastic: 2.1, paper: 1.3, glass: 0.5, other: 1.3 }, recyclable: 3.9, recovered: 2.5 },
  { id: "basti-sheikh", name: "Basti Sheikh", position: [31.3160, 75.5550], dailyWaste: 9.4, composition: { organic: 4.0, plastic: 2.3, paper: 1.3, glass: 0.5, other: 1.3 }, recyclable: 4.1, recovered: 2.6 },
  { id: "maqsudan", name: "Maqsudan", position: [31.3550, 75.5700], dailyWaste: 7.6, composition: { organic: 3.0, plastic: 1.8, paper: 1.2, glass: 0.4, other: 1.2 }, recyclable: 3.4, recovered: 2.1 },
];

const reportTemplates = [
  {
    category: "Open garbage dumping",
    description: "Mixed waste reported near an open roadside area.",
    severity: "High",
    offset: [0.0012, 0.0010],
  },
  {
    category: "Overflowing dustbin",
    description: "Community report of a bin requiring collection.",
    severity: "Medium",
    offset: [-0.0011, 0.0013],
  },
];

export const publicReports = demoLocations.flatMap((location, index) =>
  reportTemplates.map((report, reportIndex) => ({
    id: `${location.id}-report-${reportIndex + 1}`,
    areaId: location.id,
    areaName: location.name,
    category: report.category,
    description: report.description,
    severity: report.severity,
    status: (index + reportIndex) % 3 === 0 ? "Resolved" : "Pending",
    position: [
      location.position[0] + report.offset[0],
      location.position[1] + report.offset[1],
    ],
    reportedAt: "02 Dec 2026",
    simulated: true,
  }))
);

// Additional demonstration reports.
// These are separate from the original 34 reports.

export const additionalPublicReports = [
  {
    id: "extra-report-001",
    areaId: "model-town",
    areaName: "Model Town",
    category: "Illegal waste dumping",
    description: "Additional demonstration complaint about roadside waste accumulation.",
    severity: "High",
    status: "Pending",
    position: [31.3174, 75.5771],
    reportedAt: "03 Dec 2026",
    simulated: true,
  },
  {
    id: "extra-report-002",
    areaId: "bmc-chowk",
    areaName: "BMC Chowk",
    category: "Waste collection delay",
    description: "Demonstration report about delayed collection from a public waste point.",
    severity: "Medium",
    status: "Pending",
    position: [31.3268, 75.5802],
    reportedAt: "03 Dec 2026",
    simulated: true,
  },
  {
    id: "extra-report-003",
    areaId: "rama-mandi",
    areaName: "Rama Mandi",
    category: "Overflowing community bin",
    description: "Demonstration report about a community bin requiring immediate attention.",
    severity: "High",
    status: "In Progress",
    position: [31.2898, 75.6430],
    reportedAt: "03 Dec 2026",
    simulated: true,
  },
  {
    id: "extra-report-004",
    areaId: "basti-sheikh",
    areaName: "Basti Sheikh",
    category: "Street cleaning required",
    description: "Demonstration report requesting street cleaning.",
    severity: "Low",
    status: "Pending",
    position: [31.3168, 75.5560],
    reportedAt: "03 Dec 2026",
    simulated: true,
  },
  {
    id: "extra-report-005",
    areaId: "sodal-chowk",
    areaName: "Sodal Chowk",
    category: "Open garbage dumping",
    description: "Demonstration report about waste accumulating near a roadside location.",
    severity: "High",
    status: "Pending",
    position: [31.3438, 75.5910],
    reportedAt: "03 Dec 2026",
    simulated: true,
  },
  {
    id: "extra-report-006",
    areaId: "urban-estate-1",
    areaName: "Urban Estate Phase I",
    category: "Missed waste collection",
    description: "Demonstration report about a missed scheduled collection.",
    severity: "Medium",
    status: "Resolved",
    position: [31.3033, 75.5910],
    reportedAt: "03 Dec 2026",
    simulated: true,
  },
];

// Keep the original report export intact and provide one combined list
// for pages that want to display all reports.
export const allPublicReports = [
  ...publicReports,
  ...additionalPublicReports,
];

export const recyclingData = demoLocations.map((location) => ({
  areaId: location.id,
  areaName: location.name,
  totalWaste: location.dailyWaste,
  recyclableWaste: location.recyclable,
  recoveredWaste: location.recovered,
  recoveryRate: Number(
    ((location.recovered / location.recyclable) * 100).toFixed(1)
  ),
  unrecoveredRecyclables: Number(
    (location.recyclable - location.recovered).toFixed(2)
  ),
}));

// Verified or source-documented waste infrastructure.
// A null position means the exact map coordinates are not yet verified.

export const dumpingGrounds = [
  {
    id: "wariana-dump-site",
    name: "Wariana Municipal Dump Site",
    type: "Municipal waste dump site",
    position: null,
    locationName: "Wariana, Jalandhar",
    status: "Requires current operational verification",
    coordinateStatus: "Coordinates not verified",
    simulated: false,
    source: "National Green Tribunal documentation",
    sourceUrl: "https://www.greentribunal.gov.in/",
  },
];

// Reported dumping locations. These are hotspot references,
// not claims that every location is currently being used for dumping.

export const dumpingHotspots = [
  {
    id: "model-town-dumping-hotspot",
    name: "Model Town",
    locationName: "Model Town, Jalandhar",
    areaId: "model-town",
    position: null,
    status: "Reported hotspot - requires field verification",
    coordinateStatus: "Exact point not verified",
    simulated: false,
  },
  {
    id: "chougiti-dumping-hotspot",
    name: "Chougiti Chowk",
    locationName: "Chougiti Chowk, Jalandhar",
    areaId: null,
    position: null,
    status: "Reported hotspot - requires field verification",
    coordinateStatus: "Exact point not verified",
    simulated: false,
  },
  {
    id: "bmc-dumping-hotspot",
    name: "BMC Chowk",
    locationName: "BMC Chowk, Jalandhar",
    areaId: "bmc-chowk",
    position: null,
    status: "Reported hotspot - requires field verification",
    coordinateStatus: "Exact point not verified",
    simulated: false,
  },
  {
    id: "basti-danishmanda-dumping-hotspot",
    name: "120-foot Road near Basti Danishmanda",
    locationName: "120-foot Road near Basti Danishmanda, Jalandhar",
    areaId: null,
    position: null,
    status: "Reported hotspot - requires field verification",
    coordinateStatus: "Exact point not verified",
    simulated: false,
  },
  {
    id: "old-gt-road-dumping-hotspot",
    name: "Old GT Road",
    locationName: "Old GT Road, Jalandhar",
    areaId: null,
    position: null,
    status: "Reported hotspot - requires field verification",
    coordinateStatus: "Exact point not verified",
    simulated: false,
  },
];

// Proposed recycling points for the Urbanova demonstration.
// Their positions refer to existing area reference points, NOT confirmed
// physical recycling-centre addresses.

export const recyclingPoints = [
  {
    id: "proposed-recycling-model-town",
    name: "Model Town Recycling Point",
    type: "Proposed material collection point",
    areaId: "model-town",
    position: [31.3165, 75.5762],
    status: "Proposed demonstration location",
    coordinateStatus: "Area reference coordinate only",
    simulated: true,
  },
  {
    id: "proposed-recycling-urban-estate",
    name: "Urban Estate Recycling Point",
    type: "Proposed material collection point",
    areaId: "urban-estate-1",
    position: [31.3025, 75.5900],
    status: "Proposed demonstration location",
    coordinateStatus: "Area reference coordinate only",
    simulated: true,
  },
  {
    id: "proposed-recycling-rama-mandi",
    name: "Rama Mandi Recycling Point",
    type: "Proposed material collection point",
    areaId: "rama-mandi",
    position: [31.2890, 75.6420],
    status: "Proposed demonstration location",
    coordinateStatus: "Area reference coordinate only",
    simulated: true,
  },
];

// Proposed public collection points for demonstration.
// These are area references, not verified bin installations.

export const collectionPoints = [
  {
    id: "collection-model-town",
    name: "Model Town Collection Point",
    areaId: "model-town",
    position: [31.3165, 75.5762],
    type: "Community collection point",
    status: "Proposed",
    simulated: true,
  },
  {
    id: "collection-bmc-chowk",
    name: "BMC Chowk Collection Point",
    areaId: "bmc-chowk",
    position: [31.3260, 75.5790],
    type: "Commercial-area collection point",
    status: "Proposed",
    simulated: true,
  },
  {
    id: "collection-rama-mandi",
    name: "Rama Mandi Collection Point",
    areaId: "rama-mandi",
    position: [31.2890, 75.6420],
    type: "Community collection point",
    status: "Proposed",
    simulated: true,
  },
];

// Other municipal infrastructure references.

export const municipalFacilities = [
  {
    id: "burlton-park-compactor-area",
    name: "Burlton Park Portable Compactor Area",
    type: "Portable waste compactor deployment",
    locationName: "Burlton Park, Jalandhar",
    position: [31.3449148, 75.5607846],
    coordinateStatus: "Park-area coordinate, not exact compactor position",
    status: "Requires current operational verification",
    simulated: false,
  },
];

// City summary remains based on the original 17 area records.
// This prevents the additional demo reports from silently changing
// existing dashboard calculations.

export const cityDemoSummary = {
  locationCount: demoLocations.length,
  totalDailyWaste: Number(
    demoLocations.reduce((sum, area) => sum + area.dailyWaste, 0).toFixed(1)
  ),
  totalRecyclable: Number(
    demoLocations.reduce((sum, area) => sum + area.recyclable, 0).toFixed(1)
  ),
  totalRecovered: Number(
    demoLocations.reduce((sum, area) => sum + area.recovered, 0).toFixed(1)
  ),
  reportCount: allPublicReports.length,
  pendingReports: allPublicReports.filter(
    (report) => report.status === "Pending"
  ).length,
  resolvedReports: allPublicReports.filter(
    (report) => report.status === "Resolved"
  ).length,
};
