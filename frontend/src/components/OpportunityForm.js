import { useState, useEffect } from "react";
import { useOpportunities } from "@/context/OpportunityContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Loader2 } from "lucide-react";

const OpportunityForm = ({ opportunity, onClose }) => {
  const { phases, agents, origins, categories, createOpportunity, updateOpportunity } = useOpportunities();
  const [loading, setLoading] = useState(false);
  
  // Get default agent - first available or empty for placeholder
  const defaultAgent = opportunity?.agente_ventas || (agents.length > 0 ? agents[0] : "");
  
  const [formData, setFormData] = useState({
    cod_pi: opportunity?.cod_pi || "",
    no_formulario: opportunity?.no_formulario || "",
    cl_rp: opportunity?.cl_rp || "",
    nombre_oportunidad: opportunity?.nombre_oportunidad || "",
    agente_ventas: defaultAgent,
    fase_venta: opportunity?.fase_venta || 1,
    probabilidad: opportunity?.probabilidad || 10,
    origen: opportunity?.origen || "OTRO",
    categoria: opportunity?.categoria || "Nueva",
    ano: opportunity?.ano || new Date().getFullYear(),
    mes: opportunity?.mes || new Date().getMonth() + 1,
    unidades_previstas: opportunity?.unidades_previstas || 0,
    forecast: opportunity?.forecast ?? true,
    precio: opportunity?.precio || 0,
    total_equipo: opportunity?.total_equipo || 0,
    total_ingreso: opportunity?.total_ingreso || 0,
    estado: opportunity?.estado || "NUEVO",
    plan: opportunity?.plan || "",
    fecha_cierre: opportunity?.fecha_cierre || "",
    fecha_seguimiento: opportunity?.fecha_seguimiento || "",
    notas: opportunity?.notas || ""
  });

  // Update agent when agents list loads
  useEffect(() => {
    if (!formData.agente_ventas && agents.length > 0) {
      setFormData(prev => ({ ...prev, agente_ventas: agents[0] }));
    }
  }, [agents, formData.agente_ventas]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const data = {
        ...formData,
        fase_venta: parseInt(formData.fase_venta),
        probabilidad: parseInt(formData.probabilidad),
        ano: parseInt(formData.ano),
        mes: parseInt(formData.mes),
        unidades_previstas: parseInt(formData.unidades_previstas),
        precio: parseFloat(formData.precio),
        total_equipo: parseFloat(formData.total_equipo),
        total_ingreso: parseFloat(formData.total_ingreso)
      };
      
      if (opportunity?.id) {
        await updateOpportunity(opportunity.id, data);
      } else {
        await createOpportunity(data);
      }
      onClose();
    } catch (error) {
      console.error("Error saving opportunity:", error);
    } finally {
      setLoading(false);
    }
  };

  const currentYear = new Date().getFullYear();
  const years = [currentYear - 1, currentYear, currentYear + 1, currentYear + 2];
  const months = [
    { value: 1, label: "Enero" },
    { value: 2, label: "Febrero" },
    { value: 3, label: "Marzo" },
    { value: 4, label: "Abril" },
    { value: 5, label: "Mayo" },
    { value: 6, label: "Junio" },
    { value: 7, label: "Julio" },
    { value: 8, label: "Agosto" },
    { value: 9, label: "Septiembre" },
    { value: 10, label: "Octubre" },
    { value: 11, label: "Noviembre" },
    { value: 12, label: "Diciembre" }
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6" data-testid="opportunity-form">
      {/* Basic Info */}
      <div className="space-y-4">
        <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
          Información Básica
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="cod_pi">Código PI</Label>
            <Input
              id="cod_pi"
              value={formData.cod_pi}
              onChange={(e) => handleChange("cod_pi", e.target.value)}
              placeholder="CL000001"
              data-testid="input-cod-pi"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="no_formulario">No. Formulario</Label>
            <Input
              id="no_formulario"
              value={formData.no_formulario}
              onChange={(e) => handleChange("no_formulario", e.target.value)}
              placeholder="1"
              data-testid="input-no-formulario"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cl_rp">CL-RP</Label>
            <Input
              id="cl_rp"
              value={formData.cl_rp}
              onChange={(e) => handleChange("cl_rp", e.target.value)}
              placeholder="CL000001-1"
              data-testid="input-cl-rp"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="nombre_oportunidad">Nombre de la Oportunidad *</Label>
          <Input
            id="nombre_oportunidad"
            value={formData.nombre_oportunidad}
            onChange={(e) => handleChange("nombre_oportunidad", e.target.value)}
            placeholder="Nombre de la empresa u oportunidad"
            required
            data-testid="input-nombre"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Agente de Ventas *</Label>
            <Select
              value={formData.agente_ventas}
              onValueChange={(value) => handleChange("agente_ventas", value)}
              required
            >
              <SelectTrigger data-testid="select-agente">
                <SelectValue placeholder="Seleccionar agente" />
              </SelectTrigger>
              <SelectContent>
                {agents.map(agent => (
                  <SelectItem key={agent} value={agent}>{agent}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Fase de Venta</Label>
            <Select
              value={String(formData.fase_venta)}
              onValueChange={(value) => handleChange("fase_venta", value)}
            >
              <SelectTrigger data-testid="select-fase">
                <SelectValue placeholder="Seleccionar fase" />
              </SelectTrigger>
              <SelectContent>
                {phases.map(phase => (
                  <SelectItem key={phase.id} value={String(phase.id)}>
                    {phase.id}. {phase.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Classification */}
      <div className="space-y-4">
        <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
          Clasificación
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Origen</Label>
            <Select
              value={formData.origen}
              onValueChange={(value) => handleChange("origen", value)}
            >
              <SelectTrigger data-testid="select-origen">
                <SelectValue placeholder="Seleccionar origen" />
              </SelectTrigger>
              <SelectContent>
                {origins.map(origin => (
                  <SelectItem key={origin} value={origin}>{origin}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Categoría</Label>
            <Select
              value={formData.categoria}
              onValueChange={(value) => handleChange("categoria", value)}
            >
              <SelectTrigger data-testid="select-categoria">
                <SelectValue placeholder="Seleccionar categoría" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="plan">Plan</Label>
            <Input
              id="plan"
              value={formData.plan}
              onChange={(e) => handleChange("plan", e.target.value)}
              placeholder="PLAN-1, VOZ + GPS, etc."
              data-testid="input-plan"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Año</Label>
            <Select
              value={String(formData.ano)}
              onValueChange={(value) => handleChange("ano", value)}
            >
              <SelectTrigger data-testid="select-ano">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years.map(year => (
                  <SelectItem key={year} value={String(year)}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Mes</Label>
            <Select
              value={String(formData.mes)}
              onValueChange={(value) => handleChange("mes", value)}
            >
              <SelectTrigger data-testid="select-mes">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map(month => (
                  <SelectItem key={month.value} value={String(month.value)}>
                    {month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="probabilidad">Probabilidad (%)</Label>
            <Input
              id="probabilidad"
              type="number"
              min="0"
              max="100"
              value={formData.probabilidad}
              onChange={(e) => handleChange("probabilidad", e.target.value)}
              data-testid="input-probabilidad"
            />
          </div>
        </div>
      </div>

      {/* Financial */}
      <div className="space-y-4">
        <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
          Información Financiera
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-2">
            <Label htmlFor="unidades_previstas">Unidades Previstas</Label>
            <Input
              id="unidades_previstas"
              type="number"
              min="0"
              value={formData.unidades_previstas}
              onChange={(e) => handleChange("unidades_previstas", e.target.value)}
              data-testid="input-unidades"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="precio">Precio (Q)</Label>
            <Input
              id="precio"
              type="number"
              min="0"
              step="0.01"
              value={formData.precio}
              onChange={(e) => handleChange("precio", e.target.value)}
              data-testid="input-precio"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="total_equipo">Total Equipo (Q)</Label>
            <Input
              id="total_equipo"
              type="number"
              min="0"
              step="0.01"
              value={formData.total_equipo}
              onChange={(e) => handleChange("total_equipo", e.target.value)}
              data-testid="input-total-equipo"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="total_ingreso">Total Ingreso (Q)</Label>
            <Input
              id="total_ingreso"
              type="number"
              min="0"
              step="0.01"
              value={formData.total_ingreso}
              onChange={(e) => handleChange("total_ingreso", e.target.value)}
              data-testid="input-total-ingreso"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Switch
              id="forecast"
              checked={formData.forecast}
              onCheckedChange={(checked) => handleChange("forecast", checked)}
              data-testid="switch-forecast"
            />
            <Label htmlFor="forecast">Incluir en Forecast</Label>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className="space-y-4">
        <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
          Notas
        </h3>
        
        <Textarea
          value={formData.notas}
          onChange={(e) => handleChange("notas", e.target.value)}
          placeholder="Notas adicionales sobre la oportunidad..."
          rows={3}
          data-testid="textarea-notas"
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onClose} data-testid="btn-cancel">
          Cancelar
        </Button>
        <Button type="submit" disabled={loading} data-testid="btn-submit">
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {opportunity?.id ? "Actualizar" : "Crear"} Oportunidad
        </Button>
      </div>
    </form>
  );
};

export default OpportunityForm;
