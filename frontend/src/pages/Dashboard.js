import { useOpportunities } from "@/context/OpportunityContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import {
  TrendingUp,
  Users,
  DollarSign,
  Target,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";

const formatCurrency = (value) => {
  return new Intl.NumberFormat("es-GT", {
    style: "currency",
    currency: "GTQ",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

const formatNumber = (value) => {
  return new Intl.NumberFormat("es-GT").format(value);
};

// KPI Card Component
const KPICard = ({ title, value, subtitle, icon: Icon, trend, trendValue, color }) => (
  <Card className="kpi-card" data-testid={`kpi-${title.toLowerCase().replace(/\s/g, "-")}`}>
    <CardContent className="p-6">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold tracking-tight">{value}</p>
          {subtitle && (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <div
          className="p-3 rounded-lg"
          style={{ backgroundColor: `${color}15` }}
        >
          <Icon size={24} style={{ color }} />
        </div>
      </div>
      {trend && (
        <div className="mt-4 flex items-center gap-1">
          {trend === "up" ? (
            <ArrowUpRight size={16} className="text-emerald-500" />
          ) : (
            <ArrowDownRight size={16} className="text-rose-500" />
          )}
          <span
            className={`text-sm font-medium ${
              trend === "up" ? "text-emerald-500" : "text-rose-500"
            }`}
          >
            {trendValue}
          </span>
          <span className="text-xs text-muted-foreground ml-1">vs mes anterior</span>
        </div>
      )}
    </CardContent>
  </Card>
);

// Funnel Chart Component
const FunnelChart = ({ data, phases }) => {
  const chartData = phases
    .filter(p => p.id <= 11)
    .map(phase => {
      const phaseData = data?.find(d => d.phase === phase.id);
      return {
        name: phase.name,
        count: phaseData?.count || 0,
        value: phaseData?.value || 0,
        fill: phase.color
      };
    });

  return (
    <Card data-testid="funnel-chart">
      <CardHeader>
        <CardTitle className="text-lg">Embudo de Ventas</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ left: 80 }}>
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(value, name) => [
                  name === "count" ? value : formatCurrency(value),
                  name === "count" ? "Oportunidades" : "Valor"
                ]}
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px"
                }}
              />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

// Origin Pie Chart
const OriginChart = ({ data }) => {
  const COLORS = ["#0f172a", "#3b82f6", "#10b981", "#f59e0b", "#e11d48", "#8b5cf6", "#06b6d4"];
  
  const chartData = data?.map((item, index) => ({
    name: item.origin || "Sin origen",
    value: item.count,
    fill: COLORS[index % COLORS.length]
  })) || [];

  return (
    <Card data-testid="origin-chart">
      <CardHeader>
        <CardTitle className="text-lg">Oportunidades por Origen</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [value, "Oportunidades"]}
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px"
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

// Trend Chart
const TrendChart = ({ data }) => {
  const months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
  
  const chartData = data?.map(item => ({
    name: `${months[item.month - 1]} ${item.year}`,
    oportunidades: item.count,
    valor: item.value
  })) || [];

  return (
    <Card data-testid="trend-chart">
      <CardHeader>
        <CardTitle className="text-lg">Tendencia Mensual</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(value, name) => [
                  name === "oportunidades" ? value : formatCurrency(value),
                  name === "oportunidades" ? "Oportunidades" : "Valor"
                ]}
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px"
                }}
              />
              <Area
                type="monotone"
                dataKey="oportunidades"
                stroke="#3b82f6"
                fill="url(#colorValue)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

// Top Agents Table
const TopAgentsTable = ({ data }) => (
  <Card data-testid="top-agents">
    <CardHeader>
      <CardTitle className="text-lg">Top Agentes</CardTitle>
    </CardHeader>
    <CardContent>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">
                Agente
              </th>
              <th className="text-right py-3 px-2 text-sm font-medium text-muted-foreground">
                Oportunidades
              </th>
              <th className="text-right py-3 px-2 text-sm font-medium text-muted-foreground">
                Unidades
              </th>
              <th className="text-right py-3 px-2 text-sm font-medium text-muted-foreground">
                Valor Total
              </th>
            </tr>
          </thead>
          <tbody>
            {data?.map((agent, index) => (
              <tr key={agent.agent} className="border-b last:border-0">
                <td className="py-3 px-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-sm font-medium">
                      {agent.agent?.charAt(0) || "?"}
                    </div>
                    <span className="font-medium text-sm">{agent.agent}</span>
                  </div>
                </td>
                <td className="text-right py-3 px-2">
                  <Badge variant="secondary">{agent.count}</Badge>
                </td>
                <td className="text-right py-3 px-2 text-sm">
                  {formatNumber(agent.units)}
                </td>
                <td className="text-right py-3 px-2 font-medium text-sm">
                  {formatCurrency(agent.value)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </CardContent>
  </Card>
);

// Main Dashboard Component
const Dashboard = () => {
  const { stats, phases, loading } = useOpportunities();

  if (loading && !stats) {
    return (
      <div className="space-y-6 animate-fade-in" data-testid="dashboard">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="h-32">
              <CardContent className="p-6">
                <div className="skeleton h-4 w-24 mb-2 rounded"></div>
                <div className="skeleton h-8 w-32 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in" data-testid="dashboard">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Resumen del embudo de ventas
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Total Oportunidades"
          value={formatNumber(stats?.totals?.total_opportunities || 0)}
          subtitle="Activas en el embudo"
          icon={Target}
          color="#3b82f6"
        />
        <KPICard
          title="Valor Total"
          value={formatCurrency(stats?.totals?.total_value || 0)}
          subtitle="Ingresos proyectados"
          icon={DollarSign}
          trend="up"
          trendValue="+12%"
          color="#10b981"
        />
        <KPICard
          title="Tasa de Conversión"
          value={`${stats?.totals?.conversion_rate || 0}%`}
          subtitle="Oportunidades cerradas"
          icon={TrendingUp}
          color="#f59e0b"
        />
        <KPICard
          title="Agentes Activos"
          value={stats?.totals?.active_agents || 0}
          subtitle="En el equipo de ventas"
          icon={Users}
          color="#8b5cf6"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <FunnelChart data={stats?.by_phase} phases={phases} />
        <OriginChart data={stats?.by_origin} />
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrendChart data={stats?.by_month} />
        <TopAgentsTable data={stats?.by_agent} />
      </div>
    </div>
  );
};

export default Dashboard;
