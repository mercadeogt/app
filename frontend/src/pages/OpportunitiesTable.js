import { useState, useMemo } from "react";
import { useOpportunities } from "@/context/OpportunityContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  Search,
  Filter,
  ChevronUp,
  ChevronDown,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Download
} from "lucide-react";
import OpportunityForm from "@/components/OpportunityForm";

const formatCurrency = (value) => {
  return new Intl.NumberFormat("es-GT", {
    style: "currency",
    currency: "GTQ",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

// Phase Badge Component
const PhaseBadge = ({ phaseId, phases }) => {
  const phase = phases.find(p => p.id === phaseId);
  return (
    <Badge
      variant="secondary"
      style={{
        backgroundColor: `${phase?.color}20`,
        color: phase?.color,
        borderColor: phase?.color
      }}
    >
      {phase?.name || `Fase ${phaseId}`}
    </Badge>
  );
};

// Main Opportunities Table Component
const OpportunitiesTable = () => {
  const {
    opportunities,
    phases,
    agents,
    origins,
    categories,
    deleteOpportunity,
    loading
  } = useOpportunities();

  const [search, setSearch] = useState("");
  const [agentFilter, setAgentFilter] = useState("all");
  const [phaseFilter, setPhaseFilter] = useState("all");
  const [originFilter, setOriginFilter] = useState("all");
  const [sortConfig, setSortConfig] = useState({ key: "created_at", direction: "desc" });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingOpportunity, setEditingOpportunity] = useState(null);
  const [viewingOpportunity, setViewingOpportunity] = useState(null);

  // Filter and sort opportunities
  const filteredOpportunities = useMemo(() => {
    let result = opportunities.filter(opp => {
      const matchesSearch = !search ||
        opp.nombre_oportunidad.toLowerCase().includes(search.toLowerCase()) ||
        opp.agente_ventas.toLowerCase().includes(search.toLowerCase()) ||
        opp.cod_pi?.toLowerCase().includes(search.toLowerCase());
      const matchesAgent = agentFilter === "all" || opp.agente_ventas === agentFilter;
      const matchesPhase = phaseFilter === "all" || opp.fase_venta === parseInt(phaseFilter);
      const matchesOrigin = originFilter === "all" || opp.origen === originFilter;
      return matchesSearch && matchesAgent && matchesPhase && matchesOrigin;
    });

    // Sort
    if (sortConfig.key) {
      result.sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];
        
        if (typeof aVal === "string") {
          aVal = aVal.toLowerCase();
          bVal = bVal?.toLowerCase() || "";
        }
        
        if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [opportunities, search, agentFilter, phaseFilter, originFilter, sortConfig]);

  // Handle sort
  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc"
    }));
  };

  // Sort indicator
  const SortIndicator = ({ columnKey }) => {
    if (sortConfig.key !== columnKey) return null;
    return sortConfig.direction === "asc" ? (
      <ChevronUp size={14} className="inline ml-1" />
    ) : (
      <ChevronDown size={14} className="inline ml-1" />
    );
  };

  // Handle edit
  const handleEdit = (opportunity) => {
    setEditingOpportunity(opportunity);
    setIsFormOpen(true);
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (window.confirm("¿Estás seguro de eliminar esta oportunidad?")) {
      await deleteOpportunity(id);
    }
  };

  // Handle form close
  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingOpportunity(null);
  };

  // Clear filters
  const clearFilters = () => {
    setSearch("");
    setAgentFilter("all");
    setPhaseFilter("all");
    setOriginFilter("all");
  };

  const hasFilters = search || agentFilter !== "all" || phaseFilter !== "all" || originFilter !== "all";

  return (
    <div className="space-y-6 animate-fade-in" data-testid="opportunities-table">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Oportunidades</h1>
          <p className="text-muted-foreground">
            {filteredOpportunities.length} de {opportunities.length} oportunidades
          </p>
        </div>
        <Button onClick={() => setIsFormOpen(true)} data-testid="new-opportunity-btn">
          <Plus size={18} className="mr-2" />
          Nueva Oportunidad
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <Input
                placeholder="Buscar por nombre, código o agente..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
                data-testid="table-search"
              />
            </div>
            <Select value={agentFilter} onValueChange={setAgentFilter}>
              <SelectTrigger data-testid="agent-filter">
                <SelectValue placeholder="Agente" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los agentes</SelectItem>
                {agents.map(agent => (
                  <SelectItem key={agent} value={agent}>{agent}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={phaseFilter} onValueChange={setPhaseFilter}>
              <SelectTrigger data-testid="phase-filter">
                <SelectValue placeholder="Fase" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las fases</SelectItem>
                {phases.map(phase => (
                  <SelectItem key={phase.id} value={String(phase.id)}>
                    {phase.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={originFilter} onValueChange={setOriginFilter}>
              <SelectTrigger data-testid="origin-filter">
                <SelectValue placeholder="Origen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los orígenes</SelectItem>
                {origins.map(origin => (
                  <SelectItem key={origin} value={origin}>{origin}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {hasFilters && (
            <div className="mt-4 flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Limpiar filtros
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort("cod_pi")}
                  >
                    Código <SortIndicator columnKey="cod_pi" />
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50 min-w-[200px]"
                    onClick={() => handleSort("nombre_oportunidad")}
                  >
                    Oportunidad <SortIndicator columnKey="nombre_oportunidad" />
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort("agente_ventas")}
                  >
                    Agente <SortIndicator columnKey="agente_ventas" />
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleSort("fase_venta")}
                  >
                    Fase <SortIndicator columnKey="fase_venta" />
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50 text-right"
                    onClick={() => handleSort("total_ingreso")}
                  >
                    Valor <SortIndicator columnKey="total_ingreso" />
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50 text-center"
                    onClick={() => handleSort("probabilidad")}
                  >
                    Prob. <SortIndicator columnKey="probabilidad" />
                  </TableHead>
                  <TableHead>Origen</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      {[...Array(8)].map((_, j) => (
                        <TableCell key={j}>
                          <div className="skeleton h-4 w-full rounded"></div>
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : filteredOpportunities.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No se encontraron oportunidades
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOpportunities.map(opp => (
                    <TableRow key={opp.id} data-testid={`table-row-${opp.id}`}>
                      <TableCell className="font-mono text-sm">
                        {opp.cod_pi || "-"}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{opp.nombre_oportunidad}</p>
                          <p className="text-xs text-muted-foreground">
                            {opp.categoria}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-medium">
                            {opp.agente_ventas?.charAt(0) || "?"}
                          </div>
                          <span className="text-sm">{opp.agente_ventas}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <PhaseBadge phaseId={opp.fase_venta} phases={phases} />
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(opp.total_ingreso)}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant={opp.probabilidad >= 70 ? "default" : "secondary"}>
                          {opp.probabilidad}%
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-muted-foreground">
                          {opp.origen}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal size={16} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setViewingOpportunity(opp)}>
                              <Eye size={14} className="mr-2" />
                              Ver detalles
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEdit(opp)}>
                              <Edit size={14} className="mr-2" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDelete(opp.id)}
                              className="text-red-600"
                            >
                              <Trash2 size={14} className="mr-2" />
                              Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Opportunity Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={handleFormClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingOpportunity ? "Editar Oportunidad" : "Nueva Oportunidad"}
            </DialogTitle>
          </DialogHeader>
          <OpportunityForm
            opportunity={editingOpportunity}
            onClose={handleFormClose}
          />
        </DialogContent>
      </Dialog>

      {/* View Details Dialog */}
      <Dialog open={!!viewingOpportunity} onOpenChange={() => setViewingOpportunity(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detalles de Oportunidad</DialogTitle>
          </DialogHeader>
          {viewingOpportunity && (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Código</p>
                <p className="font-medium">{viewingOpportunity.cod_pi || "-"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">No. Formulario</p>
                <p className="font-medium">{viewingOpportunity.no_formulario || "-"}</p>
              </div>
              <div className="col-span-2">
                <p className="text-muted-foreground">Nombre</p>
                <p className="font-medium">{viewingOpportunity.nombre_oportunidad}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Agente</p>
                <p className="font-medium">{viewingOpportunity.agente_ventas}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Fase</p>
                <PhaseBadge phaseId={viewingOpportunity.fase_venta} phases={phases} />
              </div>
              <div>
                <p className="text-muted-foreground">Probabilidad</p>
                <p className="font-medium">{viewingOpportunity.probabilidad}%</p>
              </div>
              <div>
                <p className="text-muted-foreground">Origen</p>
                <p className="font-medium">{viewingOpportunity.origen}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Categoría</p>
                <p className="font-medium">{viewingOpportunity.categoria}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Plan</p>
                <p className="font-medium">{viewingOpportunity.plan || "-"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Unidades Previstas</p>
                <p className="font-medium">{viewingOpportunity.unidades_previstas}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Precio</p>
                <p className="font-medium">{formatCurrency(viewingOpportunity.precio)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Total Equipo</p>
                <p className="font-medium">{formatCurrency(viewingOpportunity.total_equipo)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Total Ingreso</p>
                <p className="font-medium text-lg">{formatCurrency(viewingOpportunity.total_ingreso)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Forecast</p>
                <Badge variant={viewingOpportunity.forecast ? "default" : "secondary"}>
                  {viewingOpportunity.forecast ? "Sí" : "No"}
                </Badge>
              </div>
              <div>
                <p className="text-muted-foreground">Estado</p>
                <p className="font-medium">{viewingOpportunity.estado}</p>
              </div>
              {viewingOpportunity.notas && (
                <div className="col-span-2">
                  <p className="text-muted-foreground">Notas</p>
                  <p className="font-medium">{viewingOpportunity.notas}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OpportunitiesTable;
