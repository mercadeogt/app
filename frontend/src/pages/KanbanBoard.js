import { useState, useMemo } from "react";
import { useOpportunities } from "@/context/OpportunityContext";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Plus,
  Search,
  Filter,
  DollarSign,
  User,
  Building,
  Calendar,
  MoreVertical,
  Edit,
  Trash2
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import OpportunityForm from "@/components/OpportunityForm";

const formatCurrency = (value) => {
  return new Intl.NumberFormat("es-GT", {
    style: "currency",
    currency: "GTQ",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

// Kanban Card Component
const KanbanCard = ({ opportunity, index, onEdit, onDelete, phases }) => {
  const phase = phases.find(p => p.id === opportunity.fase_venta);
  
  return (
    <Draggable draggableId={opportunity.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`kanban-card ${snapshot.isDragging ? "kanban-card-dragging" : ""}`}
          data-testid={`kanban-card-${opportunity.id}`}
        >
          <div className="flex items-start justify-between mb-2">
            <h4 className="font-medium text-sm line-clamp-2">
              {opportunity.nombre_oportunidad}
            </h4>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-6 w-6 -mr-2 -mt-1">
                  <MoreVertical size={14} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(opportunity)}>
                  <Edit size={14} className="mr-2" />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(opportunity.id)}
                  className="text-red-600"
                >
                  <Trash2 size={14} className="mr-2" />
                  Eliminar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          <div className="space-y-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <User size={12} />
              <span>{opportunity.agente_ventas}</span>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign size={12} />
              <span className="font-medium text-foreground">
                {formatCurrency(opportunity.total_ingreso)}
              </span>
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-3 pt-2 border-t">
            <Badge 
              variant="secondary" 
              className="text-xs"
              style={{ 
                backgroundColor: `${phase?.color}20`,
                color: phase?.color 
              }}
            >
              {opportunity.probabilidad}%
            </Badge>
            <span className="text-xs text-muted-foreground">
              {opportunity.categoria}
            </span>
          </div>
        </div>
      )}
    </Draggable>
  );
};

// Kanban Column Component
const KanbanColumn = ({ phase, opportunities, onEdit, onDelete, phases }) => {
  const columnOpps = opportunities.filter(opp => opp.fase_venta === phase.id);
  const totalValue = columnOpps.reduce((sum, opp) => sum + (opp.total_ingreso || 0), 0);
  
  return (
    <div className="kanban-column" data-testid={`kanban-column-${phase.id}`}>
      <div className="kanban-column-header">
        <div className="flex items-center gap-2">
          <div 
            className="w-3 h-3 rounded-full" 
            style={{ backgroundColor: phase.color }}
          />
          <span className="text-sm">{phase.name}</span>
          <Badge variant="secondary" className="ml-1">
            {columnOpps.length}
          </Badge>
        </div>
        <span className="text-xs text-muted-foreground">
          {formatCurrency(totalValue)}
        </span>
      </div>
      
      <Droppable droppableId={String(phase.id)}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`kanban-column-content ${
              snapshot.isDraggingOver ? "bg-slate-100" : ""
            }`}
          >
            {columnOpps.map((opp, index) => (
              <KanbanCard
                key={opp.id}
                opportunity={opp}
                index={index}
                onEdit={onEdit}
                onDelete={onDelete}
                phases={phases}
              />
            ))}
            {provided.placeholder}
            {columnOpps.length === 0 && (
              <div className="text-center text-xs text-muted-foreground py-8">
                Sin oportunidades
              </div>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
};

// Main Kanban Board Component
const KanbanBoard = () => {
  const { 
    opportunities, 
    phases, 
    agents, 
    updatePhase, 
    deleteOpportunity,
    loading 
  } = useOpportunities();
  
  const [search, setSearch] = useState("");
  const [agentFilter, setAgentFilter] = useState("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingOpportunity, setEditingOpportunity] = useState(null);

  // Filter opportunities
  const filteredOpportunities = useMemo(() => {
    return opportunities.filter(opp => {
      const matchesSearch = !search || 
        opp.nombre_oportunidad.toLowerCase().includes(search.toLowerCase()) ||
        opp.agente_ventas.toLowerCase().includes(search.toLowerCase());
      const matchesAgent = agentFilter === "all" || opp.agente_ventas === agentFilter;
      return matchesSearch && matchesAgent;
    });
  }, [opportunities, search, agentFilter]);

  // Handle drag end
  const handleDragEnd = async (result) => {
    if (!result.destination) return;
    
    const { draggableId, destination } = result;
    const newPhase = parseInt(destination.droppableId);
    
    const opportunity = opportunities.find(opp => opp.id === draggableId);
    if (opportunity && opportunity.fase_venta !== newPhase) {
      await updatePhase(draggableId, newPhase);
    }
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

  // Active phases for kanban (exclude Aplazada and Cancelada by default view)
  const activePhases = phases.filter(p => p.id <= 11);

  return (
    <div className="space-y-6 animate-fade-in" data-testid="kanban-board">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Embudo Kanban</h1>
          <p className="text-muted-foreground">
            Arrastra las oportunidades entre las fases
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
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <Input
                placeholder="Buscar oportunidades..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
                data-testid="kanban-search"
              />
            </div>
            <Select value={agentFilter} onValueChange={setAgentFilter}>
              <SelectTrigger className="w-full sm:w-[200px]" data-testid="agent-filter">
                <SelectValue placeholder="Todos los agentes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los agentes</SelectItem>
                {agents.map(agent => (
                  <SelectItem key={agent} value={agent}>{agent}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Kanban Board */}
      {loading ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="kanban-column">
              <div className="p-4">
                <div className="skeleton h-4 w-24 mb-4 rounded"></div>
                <div className="skeleton h-24 w-full rounded mb-2"></div>
                <div className="skeleton h-24 w-full rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <ScrollArea className="w-full">
            <div className="kanban-container">
              {activePhases.map(phase => (
                <KanbanColumn
                  key={phase.id}
                  phase={phase}
                  opportunities={filteredOpportunities}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  phases={phases}
                />
              ))}
            </div>
          </ScrollArea>
        </DragDropContext>
      )}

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
    </div>
  );
};

export default KanbanBoard;
