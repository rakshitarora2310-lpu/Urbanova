
import { createContext, useContext, useEffect, useState } from "react";

import { publicReports, recyclingData } from "../data/demoData";

import {
  municipalVehicles,
  sanitationWorkers,
  municipalTasks,
} from "../data/operationsData";

const DashboardContext = createContext(null);

// Updated storage key to load fresh operations data
const STORAGE_KEY = "urbanova-operations-v3";

function loadOperationsState() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
      return null;
    }

    const parsedData = JSON.parse(savedData);

    return {
      vehicles: Array.isArray(parsedData.vehicles)
        ? parsedData.vehicles
        : municipalVehicles,

      workers: Array.isArray(parsedData.workers)
        ? parsedData.workers
        : sanitationWorkers,

      tasks: Array.isArray(parsedData.tasks)
        ? parsedData.tasks
        : municipalTasks,
    };
  } catch (error) {
    console.error("Could not load Urbanova operations data:", error);
    return null;
  }
}

export function DashboardProvider({ children }) {
  const [reports, setReports] = useState(publicReports);

  const [recyclingRecords, setRecyclingRecords] = useState(() =>
    recyclingData.map((item, index) => ({
      ...item,
      id: `recycling-${index + 1}`,
      material: "Mixed recyclable waste",
      centre: "Jalandhar Recycling Centre",
      status: index % 3 === 0 ? "Processing" : "Processed",
      date: "03 Dec 2026",
    }))
  );

  const [initialOperations] = useState(() => loadOperationsState());

  const [vehicles, setVehicles] = useState(
    () => initialOperations?.vehicles ?? municipalVehicles
  );

  const [workers, setWorkers] = useState(
    () => initialOperations?.workers ?? sanitationWorkers
  );

  const [tasks, setTasks] = useState(
    () => initialOperations?.tasks ?? municipalTasks
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          vehicles,
          workers,
          tasks,
        })
      );
    } catch (error) {
      console.error("Could not save Urbanova operations data:", error);
    }
  }, [vehicles, workers, tasks]);

  return (
    <DashboardContext.Provider
      value={{
        reports,
        setReports,

        recyclingRecords,
        setRecyclingRecords,

        vehicles,
        setVehicles,

        workers,
        setWorkers,

        tasks,
        setTasks,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);

  if (!context) {
    throw new Error(
      "useDashboard must be used inside DashboardProvider"
    );
  }

  return context;
}
