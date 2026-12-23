import React from "react";
import { useWorkspace } from "../hooks/useWorkspace";
import { Link } from "react-router-dom";
import { Card, Button, ProgressBar, Badge } from "react-bootstrap";
import {
  CheckCircleFill,
  ClockFill,
  ArrowRight,
  StarFill,
  CalendarCheck,
  FolderFill,
  TrophyFill,
  PlusCircle,
} from "react-bootstrap-icons";

export const DashboardView = () => {
  const { tasks, projects, goals, events, aiBriefing, updateTaskStatus, user } = useWorkspace();

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const inProgressTasks = tasks.filter((t) => t.status === "in_progress").length;
  const highPriorityTasks = tasks.filter((t) => t.priority === "High" && t.status !== "completed");

  const todayStr = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  // Calculate average goal progress
  const avgGoalProgress = goals.length
    ? Math.round(goals.reduce((acc, g) => acc + g.progress, 0) / goals.length)
    : 0;

  return (
    <div className="d-flex flex-column gap-4">
      {/* Welcome Banner */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <div className="text-uppercase text-muted fw-bold small mb-1" style={{ letterSpacing: "1px" }}>
            {todayStr}
          </div>
          <h2 className="fw-bold mb-1">
            Welcome back, {user.name} <span role="img" aria-label="wave">👋</span>
          </h2>
          <p className="text-muted mb-0">How are you feeling today? Here is what is on your agenda.</p>
        </div>
      </div>

      {/* AI Daily Briefing Widget */}
      <div className="ai-briefing-card d-flex align-items-start gap-3 shadow-sm">
        <div className="p-2 rounded-circle bg-primary bg-opacity-25 text-primary mt-1">
          <StarFill size={22} />
        </div>
        <div className="flex-grow-1">
          <div className="d-flex align-items-center gap-2 mb-1">
            <h6 className="fw-bold mb-0 text-primary">AI Daily Briefing</h6>
            <Badge bg="primary" style={{ fontSize: "0.7rem" }}>
              AWS Bedrock
            </Badge>
          </div>
          <p className="mb-0 text-secondary" style={{ fontSize: "0.95rem", lineHeight: "1.5" }}>
            {aiBriefing}
          </p>
        </div>
      </div>

      {/* Top 4 Metrics / Stat Cards */}
      <div className="row g-3">
        <div className="col-lg-3 col-md-6 col-12">
          <Card className="modern-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold">My Tasks</span>
              <span className="p-2 rounded bg-primary bg-opacity-10 text-primary">
                <CheckCircleFill size={16} />
              </span>
            </div>
            <div className="fs-3 fw-bold mb-1">{totalTasks - completedTasks}</div>
            <div className="small text-muted d-flex align-items-center gap-2">
              <span className="text-success fw-semibold">{completedTasks} completed</span>
              <span>•</span>
              <span>{inProgressTasks} in progress</span>
            </div>
          </Card>
        </div>

        <div className="col-lg-3 col-md-6 col-12">
          <Card className="modern-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold">Active Projects</span>
              <span className="p-2 rounded bg-warning bg-opacity-10 text-warning">
                <FolderFill size={16} />
              </span>
            </div>
            <div className="fs-3 fw-bold mb-1">{projects.length}</div>
            <div className="small text-muted">Across workspaces & teams</div>
          </Card>
        </div>

        <div className="col-lg-3 col-md-6 col-12">
          <Card className="modern-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold">Goal Progress</span>
              <span className="p-2 rounded bg-success bg-opacity-10 text-success">
                <TrophyFill size={16} />
              </span>
            </div>
            <div className="fs-3 fw-bold mb-1">{avgGoalProgress}%</div>
            <ProgressBar now={avgGoalProgress} variant="success" style={{ height: "6px" }} className="mt-2" />
          </Card>
        </div>

        <div className="col-lg-3 col-md-6 col-12">
          <Card className="modern-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold">Today's Events</span>
              <span className="p-2 rounded bg-info bg-opacity-10 text-info">
                <CalendarCheck size={16} />
              </span>
            </div>
            <div className="fs-3 fw-bold mb-1">{events.length}</div>
            <div className="small text-muted">Upcoming meetings & agenda</div>
          </Card>
        </div>
      </div>

      {/* Middle Section: Urgent Tasks & Active Projects */}
      <div className="row g-4">
        {/* Urgent & In-Progress Tasks Board */}
        <div className="col-lg-7 col-12">
          <Card className="modern-card h-100">
            <div className="modern-card-header">
              <div className="fw-bold fs-6 d-flex align-items-center gap-2">
                <span>⚡ High Priority Tasks</span>
                <Badge bg="danger" className="rounded-pill">
                  {highPriorityTasks.length}
                </Badge>
              </div>
              <Link to="/tasks" className="text-decoration-none small fw-semibold d-flex align-items-center gap-1">
                View All Tasks <ArrowRight size={14} />
              </Link>
            </div>
            <div className="modern-card-body d-flex flex-column gap-2">
              {highPriorityTasks.length === 0 ? (
                <div className="text-center py-4 text-muted small">No urgent tasks remaining. Great work!</div>
              ) : (
                highPriorityTasks.slice(0, 4).map((task) => (
                  <div
                    key={task.noteId}
                    className="p-3 border rounded-3 d-flex align-items-center justify-content-between gap-3 bg-light-subtle"
                  >
                    <div className="d-flex align-items-center gap-3">
                      <Button
                        variant="link"
                        className="p-0 text-muted"
                        onClick={() => updateTaskStatus(task.noteId, "completed")}
                        title="Mark as completed"
                      >
                        <div
                          className="rounded-circle border border-2 border-secondary"
                          style={{ width: "20px", height: "20px" }}
                        />
                      </Button>
                      <div>
                        <div className="fw-semibold" style={{ fontSize: "0.95rem" }}>
                          {task.title}
                        </div>
                        {task.description && <div className="text-muted small">{task.description}</div>}
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <span className="badge-priority-high">High</span>
                      {task.dueDate && (
                        <span className="small text-muted d-flex align-items-center gap-1">
                          <ClockFill size={12} /> {task.dueDate}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* Today's Agenda & Calendar Preview */}
        <div className="col-lg-5 col-12">
          <Card className="modern-card h-100">
            <div className="modern-card-header">
              <div className="fw-bold fs-6">📅 Today's Agenda</div>
              <Link to="/calendar" className="text-decoration-none small fw-semibold">
                Calendar View →
              </Link>
            </div>
            <div className="modern-card-body d-flex flex-column gap-3">
              {events.length === 0 ? (
                <div className="text-center py-4 text-muted small">No events scheduled for today.</div>
              ) : (
                events.map((evt) => (
                  <div key={evt.noteId} className="d-flex align-items-start gap-3 p-2 rounded hover-bg">
                    <div
                      className="p-2 rounded bg-primary bg-opacity-10 text-primary text-center fw-bold small"
                      style={{ minWidth: "75px" }}
                    >
                      {evt.startTime || "All Day"}
                    </div>
                    <div>
                      <div className="fw-semibold small">{evt.title}</div>
                      {evt.description && <div className="text-muted small">{evt.description}</div>}
                    </div>
                  </div>
                ))
              )}

              {/* Quote of the Day Widget */}
              <div className="mt-auto p-3 rounded-3 bg-light-subtle border">
                <div className="text-uppercase small fw-bold text-muted mb-1" style={{ fontSize: "0.7rem" }}>
                  Quote of the Day
                </div>
                <p className="fst-italic small mb-1 text-secondary">
                  "If you are not making mistakes, then you are not making decisions."
                </p>
                <div className="text-end small text-muted">— Catherine Cook</div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Projects Overview Row */}
      <Card className="modern-card">
        <div className="modern-card-header">
          <div className="fw-bold fs-6">📂 Recent Projects & Workspaces</div>
          <Link to="/projects" className="text-decoration-none small fw-semibold d-flex align-items-center gap-1">
            View All Projects <ArrowRight size={14} />
          </Link>
        </div>
        <div className="modern-card-body">
          <div className="row g-3">
            {projects.map((proj) => {
              const projTasks = tasks.filter((t) => t.projectId === proj.noteId);
              const completedCount = projTasks.filter((t) => t.status === "completed").length;
              const progressPct = projTasks.length ? Math.round((completedCount / projTasks.length) * 100) : 0;

              return (
                <div key={proj.noteId} className="col-md-4 col-12">
                  <div className="p-3 border rounded-3 bg-light-subtle h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex align-items-center justify-content-between mb-2">
                        <span
                          className="p-2 rounded text-white fw-bold small"
                          style={{ backgroundColor: proj.color || "#6366f1" }}
                        >
                          ●
                        </span>
                        <Badge bg="secondary" className="fw-normal" style={{ fontSize: "0.75rem" }}>
                          {proj.deadline || "Active"}
                        </Badge>
                      </div>
                      <h6 className="fw-bold mb-1">{proj.name}</h6>
                      <p className="text-muted small mb-3">{proj.description}</p>
                    </div>
                    <div>
                      <div className="d-flex justify-content-between small text-muted mb-1">
                        <span>Progress</span>
                        <span className="fw-semibold">{progressPct}%</span>
                      </div>
                      <ProgressBar now={progressPct} style={{ height: "6px" }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>
    </div>
  );
};
