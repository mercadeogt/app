import { createContext, useContext, useState, useEffect, useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const OpportunityContext = createContext();

export const useOpportunities = () => {
  const context = useContext(OpportunityContext);
  if (!context) {
    throw new Error("useOpportunities must be used within OpportunityProvider");
  }
  return context;
};

export const OpportunityProvider = ({ children }) => {
  const [opportunities, setOpportunities] = useState([]);
  const [stats, setStats] = useState(null);
  const [phases, setPhases] = useState([]);
  const [agents, setAgents] = useState([]);
  const [origins, setOrigins] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    agente: "",
    fase: "",
    origen: "",
    categoria: "",
    ano: "",
    mes: ""
  });

  // Fetch opportunities with filters
  const fetchOpportunities = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      
      const response = await axios.get(`${API}/opportunities?${params.toString()}`);
      setOpportunities(response.data);
    } catch (error) {
      console.error("Error fetching opportunities:", error);
      toast.error("Error al cargar oportunidades");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Fetch dashboard stats
  const fetchStats = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/stats/dashboard`);
      setStats(response.data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  }, []);

  // Fetch reference data
  const fetchReferenceData = useCallback(async () => {
    try {
      const [phasesRes, agentsRes, originsRes, categoriesRes] = await Promise.all([
        axios.get(`${API}/phases`),
        axios.get(`${API}/agents`),
        axios.get(`${API}/origins`),
        axios.get(`${API}/categories`)
      ]);
      setPhases(phasesRes.data);
      setAgents(agentsRes.data);
      setOrigins(originsRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      console.error("Error fetching reference data:", error);
    }
  }, []);

  // Create opportunity
  const createOpportunity = async (data) => {
    try {
      const response = await axios.post(`${API}/opportunities`, data);
      setOpportunities(prev => [...prev, response.data]);
      toast.success("Oportunidad creada exitosamente");
      fetchStats();
      return response.data;
    } catch (error) {
      console.error("Error creating opportunity:", error);
      toast.error("Error al crear oportunidad");
      throw error;
    }
  };

  // Update opportunity
  const updateOpportunity = async (id, data) => {
    try {
      const response = await axios.put(`${API}/opportunities/${id}`, data);
      setOpportunities(prev =>
        prev.map(opp => (opp.id === id ? response.data : opp))
      );
      toast.success("Oportunidad actualizada exitosamente");
      fetchStats();
      return response.data;
    } catch (error) {
      console.error("Error updating opportunity:", error);
      toast.error("Error al actualizar oportunidad");
      throw error;
    }
  };

  // Update opportunity phase (for Kanban drag & drop)
  const updatePhase = async (id, newPhase) => {
    try {
      const response = await axios.patch(`${API}/opportunities/${id}/phase`, {
        fase_venta: newPhase
      });
      setOpportunities(prev =>
        prev.map(opp => (opp.id === id ? response.data : opp))
      );
      fetchStats();
      return response.data;
    } catch (error) {
      console.error("Error updating phase:", error);
      toast.error("Error al actualizar fase");
      throw error;
    }
  };

  // Delete opportunity
  const deleteOpportunity = async (id) => {
    try {
      await axios.delete(`${API}/opportunities/${id}`);
      setOpportunities(prev => prev.filter(opp => opp.id !== id));
      toast.success("Oportunidad eliminada");
      fetchStats();
    } catch (error) {
      console.error("Error deleting opportunity:", error);
      toast.error("Error al eliminar oportunidad");
      throw error;
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchReferenceData();
    fetchStats();
  }, [fetchReferenceData, fetchStats]);

  // Fetch opportunities when filters change
  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  const value = {
    opportunities,
    stats,
    phases,
    agents,
    origins,
    categories,
    loading,
    filters,
    setFilters,
    fetchOpportunities,
    fetchStats,
    createOpportunity,
    updateOpportunity,
    updatePhase,
    deleteOpportunity,
    refetch: () => {
      fetchOpportunities();
      fetchStats();
    }
  };

  return (
    <OpportunityContext.Provider value={value}>
      {children}
    </OpportunityContext.Provider>
  );
};
