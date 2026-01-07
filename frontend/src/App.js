import { useEffect, useState } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, NavLink, useLocation } from "react-router-dom";
import axios from "axios";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import {
  LayoutDashboard,
  Kanban,
  Table2,
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  TrendingUp,
  Plus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Dashboard from "@/pages/Dashboard";
import KanbanBoard from "@/pages/KanbanBoard";
import OpportunitiesTable from "@/pages/OpportunitiesTable";
import { OpportunityProvider } from "@/context/OpportunityContext";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Sidebar Component
const Sidebar = ({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) => {
  const location = useLocation();
  
  const navItems = [
    { path: "/", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/kanban", icon: Kanban, label: "Embudo Kanban" },
    { path: "/oportunidades", icon: Table2, label: "Oportunidades" },
  ];

  const NavItem = ({ item }) => {
    const isActive = location.pathname === item.path;
    return (
      <NavLink
        to={item.path}
        onClick={() => setMobileOpen(false)}
        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
          isActive
            ? "bg-white/20 text-white"
            : "text-white/70 hover:bg-white/10 hover:text-white"
        }`}
        data-testid={`nav-${item.path === "/" ? "dashboard" : item.path.slice(1)}`}
      >
        <item.icon size={20} />
        {!collapsed && <span className="font-medium">{item.label}</span>}
      </NavLink>
    );
  };

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <aside
        className={`sidebar ${collapsed ? "sidebar-collapsed" : ""} ${
          mobileOpen ? "open" : ""
        } fixed lg:relative z-50`}
      >
        {/* Logo */}
        <div className="p-4 flex items-center justify-between border-b border-white/10">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <TrendingUp className="text-emerald-400" size={24} />
              <span className="font-bold text-lg">SalesFunnel</span>
            </div>
          )}
          {collapsed && <TrendingUp className="text-emerald-400 mx-auto" size={24} />}
          <Button
            variant="ghost"
            size="icon"
            className="text-white/70 hover:text-white hover:bg-white/10 hidden lg:flex"
            onClick={() => setCollapsed(!collapsed)}
            data-testid="sidebar-toggle"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-white/70 hover:text-white hover:bg-white/10 lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <NavItem key={item.path} item={item} />
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-white/10">
          {!collapsed && (
            <p className="text-xs text-white/50 text-center">
              Embudo de Ventas v1.0
            </p>
          )}
        </div>
      </aside>
    </>
  );
};

// Mobile Header
const MobileHeader = ({ setMobileOpen }) => (
  <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between">
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setMobileOpen(true)}
      data-testid="mobile-menu-toggle"
    >
      <Menu size={24} />
    </Button>
    <div className="flex items-center gap-2">
      <TrendingUp className="text-emerald-600" size={24} />
      <span className="font-bold text-lg text-slate-900">SalesFunnel</span>
    </div>
    <div className="w-10" /> {/* Spacer for centering */}
  </header>
);

// Main Layout
const AppLayout = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />
      <div className="main-content">
        <MobileHeader setMobileOpen={setMobileOpen} />
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
};

function App() {
  const [isSeeding, setIsSeeding] = useState(false);

  // Seed demo data on first load
  useEffect(() => {
    const seedData = async () => {
      try {
        const response = await axios.get(`${API}/opportunities`);
        if (response.data.length === 0) {
          setIsSeeding(true);
          await axios.post(`${API}/seed`);
          toast.success("Datos de demostración creados exitosamente");
          window.location.reload();
        }
      } catch (error) {
        console.error("Error seeding data:", error);
      } finally {
        setIsSeeding(false);
      }
    };
    seedData();
  }, []);

  if (isSeeding) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-slate-900 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Cargando datos de demostración...</p>
        </div>
      </div>
    );
  }

  return (
    <OpportunityProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/kanban" element={<KanbanBoard />} />
            <Route path="/oportunidades" element={<OpportunitiesTable />} />
          </Routes>
        </AppLayout>
        <Toaster position="top-right" richColors />
      </BrowserRouter>
    </OpportunityProvider>
  );
}

export default App;
