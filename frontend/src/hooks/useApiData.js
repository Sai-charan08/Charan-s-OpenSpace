import { useEffect, useState } from "react";
import api from "../api/client";

const initialData = {
  "/analytics": {
    stats: { totalProjects: 0, completedTasks: 0, pendingTasks: 0, overdueTasks: 0 },
    statusCounts: [],
    productivity: [],
    activities: []
  },
  "/projects": { projects: [] },
  "/tasks": { tasks: [] },
  "/users": { users: [] }
};

export function useApiData(endpoint) {
  const [data, setData] = useState(initialData[endpoint]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get(endpoint);
      setData(response.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load data from MongoDB API");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [endpoint]);

  return { data, loading, error, setData, refetch: load };
}
