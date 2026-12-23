import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useWorkspace } from "../hooks/useWorkspace";
import { useThemeContext } from "../hooks/useThemeContext";
import { AiAssistantModal } from "./AiAssistantModal";
import { NewTaskModal } from "./NewTaskModal";
import { NewNoteModal } from "./NewNoteModal";
import {
  HouseDoor,
  Check2Square,
  Folder,
  JournalText,
  Inbox as InboxIcon,
  CalendarEvent,
  Trophy,
  BarChart,
  Gear,
  Search,
  Plus,
  Sun,
  Moon,
  StarFill,
  List,
  BoxArrowRight,
} from "react-bootstrap-icons";
import { Button, Form, Badge } from "react-bootstrap";
import { authSignOut } from "../libs/authClient";

export const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const { tasks, projects, notes, inbox, searchQuery, setSearchQuery, user } = useWorkspace();
  const { darkMode, setDarkMode } = useThemeContext();

  const [showAiModal, setShowAiModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const pendingTasksCount = tasks.filter((t) => t.status !== "completed").length;

  const navItems = [
    { label: "Home", path: "/", icon: <HouseDoor size={18} /> },
    { label: "My Tasks", path: "/tasks", icon: <Check2Square size={18} />, badge: pendingTasksCount },
    { label: "Projects", path: "/projects", icon: <Folder size={18} />, badge: projects.length },
    { label: "Notes", path: "/notes", icon: <JournalText size={18} />, badge: notes.length },
    { label: "Inbox", path: "/inbox", icon: <InboxIcon size={18} />, badge: inbox.length },
    { label: "Calendar", path: "/calendar", icon: <CalendarEvent size={18} /> },
    { label: "Goals", path: "/goals", icon: <Trophy size={18} /> },
    { label: "Analytics", path: "/analytics", icon: <BarChart size={18} /> },
    { label: "Settings", path: "/settings", icon: <Gear size={18} /> },
  ];

  return (
    <div className={`workspace-layout ${darkMode ? "dark-theme" : ""}`}>
      {/* Sidebar */}
      <aside
        className="workspace-sidebar"
        style={{
          width: sidebarCollapsed ? "72px" : "260px",
          transition: "width 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        <div className="sidebar-brand">
          {!sidebarCollapsed && (
            <div className="sidebar-logo">
              <span className="p-1 rounded bg-primary text-white" style={{ fontSize: "1rem" }}>
                ⚡
              </span>
              <span>CalmDesk</span>
            </div>
          )}
          <Button
            variant="link"
            className="p-1 text-muted text-decoration-none ms-auto"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title="Toggle sidebar"
          >
            <List size={22} />
          </Button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const isActive =
              item.path === "/" ? location.pathname === "/" : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`sidebar-link ${isActive ? "active" : ""}`}
                title={item.label}
              >
                <span>{item.icon}</span>
                {!sidebarCollapsed && <span>{item.label}</span>}
                {!sidebarCollapsed && item.badge !== undefined && item.badge > 0 && (
                  <span className="nav-badge">{item.badge}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        {!sidebarCollapsed && (
          <div className="p-3 border-top border-light-subtle d-flex align-items-center gap-2">
            <div
              className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold text-uppercase"
              style={{ width: "36px", height: "36px", fontSize: "0.85rem" }}
            >
              {user.name.slice(0, 2)}
            </div>
            <div className="overflow-hidden flex-grow-1">
              <div className="small fw-semibold text-truncate">{user.name}</div>
              <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                {user.role}
              </div>
            </div>
            <Button
              variant="outline-secondary"
              size="sm"
              className="p-1 px-2 border-0"
              onClick={authSignOut}
              title="Sign Out"
            >
              <BoxArrowRight size={16} />
            </Button>
          </div>
        )}
      </aside>

      {/* Main Container */}
      <div className="workspace-main">
        {/* Top Header */}
        <header className="workspace-header">
          <div className="d-flex align-items-center gap-3">
            <div className="search-input-wrapper">
              <Search className="search-icon" />
              <Form.Control
                placeholder="Search notes, tasks, events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            {/* Ask AI Button */}
            <Button
              className="ai-btn-gradient d-flex align-items-center gap-2 py-2 px-3 shadow-sm"
              onClick={() => setShowAiModal(true)}
            >
              <StarFill size={16} />
              <span>Ask AI</span>
            </Button>

            {/* Quick Add Task */}
            <Button
              variant="outline-primary"
              className="d-flex align-items-center gap-1 rounded-pill px-3 py-2"
              onClick={() => setShowTaskModal(true)}
            >
              <Plus size={18} />
              <span>Task</span>
            </Button>

            {/* Quick Add Note */}
            <Button
              variant="primary"
              className="d-flex align-items-center gap-1 rounded-pill px-3 py-2"
              onClick={() => setShowNoteModal(true)}
            >
              <Plus size={18} />
              <span>Note</span>
            </Button>

            {/* Dark Mode Switch */}
            <Button
              variant="outline-secondary"
              className="p-2 rounded-circle d-flex align-items-center justify-content-center ms-2"
              style={{ width: "38px", height: "38px" }}
              onClick={() => setDarkMode(!darkMode)}
              title="Toggle Dark Mode"
            >
              {darkMode ? <Sun size={18} className="text-warning" /> : <Moon size={18} />}
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <div className="workspace-body">{children}</div>
      </div>

      {/* Modals */}
      <AiAssistantModal show={showAiModal} onHide={() => setShowAiModal(false)} />
      <NewTaskModal show={showTaskModal} onHide={() => setShowTaskModal(false)} />
      <NewNoteModal show={showNoteModal} onHide={() => setShowNoteModal(false)} />
    </div>
  );
};
