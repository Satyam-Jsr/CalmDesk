import React from "react";
import { useWorkspace } from "../hooks/useWorkspace";
import { Card, ProgressBar, Badge } from "react-bootstrap";
import { CheckCircleFill, FolderFill, ClockFill, LightningFill } from "react-bootstrap-icons";

export const AnalyticsView = () => {
  const { tasks, projects, goals } = useWorkspace();

  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const inProgressTasks = tasks.filter((t) => t.status === "in_progress").length;
  const totalTasks = tasks.length || 1;
  const completionRate = Math.round((completedTasks / totalTasks) * 100);

  // Daily activity distribution (Equa style)
  const days = [
    { day: "S", hours: 2, height: "30%" },
    { day: "M", hours: 6, height: "75%" },
    { day: "T", hours: 5, height: "65%" },
    { day: "W", hours: 8, height: "95%" },
    { day: "T", hours: 7, height: "85%" },
    { day: "F", hours: 6, height: "70%" },
    { day: "S", hours: 3, height: "40%" },
  ];

  return (
    <div className="d-flex flex-column gap-4">
      {/* Title */}
      <div>
        <h3 className="fw-bold mb-1">Reports & Analytics</h3>
        <p className="text-muted small mb-0">Track productivity trends, velocity, and milestone completion.</p>
      </div>

      {/* Top Equa-style metric cards */}
      <div className="row g-3">
        <div className="col-lg-3 col-md-6 col-12">
          <Card className="modern-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold">In Progress</span>
              <span className="p-2 rounded bg-primary bg-opacity-10 text-primary">
                <FolderFill size={16} />
              </span>
            </div>
            <div className="fs-3 fw-bold mb-1">{inProgressTasks} tasks</div>
            <div className="small text-muted">{projects.length} active projects</div>
          </Card>
        </div>

        <div className="col-lg-3 col-md-6 col-12">
          <Card className="modern-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold">Completed Tasks</span>
              <span className="p-2 rounded bg-success bg-opacity-10 text-success">
                <CheckCircleFill size={16} />
              </span>
            </div>
            <div className="fs-3 fw-bold mb-1">{completedTasks} tasks</div>
            <div className="small text-success fw-semibold">+{completionRate}% completion rate</div>
          </Card>
        </div>

        <div className="col-lg-3 col-md-6 col-12">
          <Card className="modern-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold">Focus Hours</span>
              <span className="p-2 rounded bg-warning bg-opacity-10 text-warning">
                <ClockFill size={16} />
              </span>
            </div>
            <div className="fs-3 fw-bold mb-1">37 hrs</div>
            <div className="small text-muted">+12% logged this week</div>
          </Card>
        </div>

        <div className="col-lg-3 col-md-6 col-12">
          <Card className="modern-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold">Habit Streak</span>
              <span className="p-2 rounded bg-danger bg-opacity-10 text-danger">
                <LightningFill size={16} />
              </span>
            </div>
            <div className="fs-3 fw-bold mb-1">12 days</div>
            <div className="small text-muted">Daily activity active</div>
          </Card>
        </div>
      </div>

      {/* Middle Equa Bar Chart & Goal Breakdown */}
      <div className="row g-4">
        {/* Productivity Trends Bar Chart */}
        <div className="col-lg-7 col-12">
          <Card className="modern-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-4">
              <div>
                <h6 className="fw-bold mb-0">Productivity Trends</h6>
                <span className="text-muted small">Daily focus hours this week</span>
              </div>
              <Badge bg="primary" className="px-3 py-2">
                Peak: Wed (8 hrs)
              </Badge>
            </div>

            {/* Custom Bar Visualization */}
            <div
              className="d-flex align-items-end justify-content-between gap-3 px-3 py-4 bg-light-subtle border rounded-3"
              style={{ height: "220px" }}
            >
              {days.map((item, idx) => (
                <div key={idx} className="d-flex flex-column align-items-center gap-2 flex-grow-1 h-100 justify-content-end">
                  <span className="small text-muted fw-semibold" style={{ fontSize: "0.75rem" }}>
                    {item.hours}h
                  </span>
                  <div
                    className="w-100 rounded-pill"
                    style={{
                      height: item.height,
                      backgroundColor: idx === 3 ? "#6366f1" : "#c7d2fe",
                      minHeight: "15px",
                      transition: "height 0.3s ease",
                    }}
                  />
                  <span className="small fw-bold text-muted mt-1">{item.day}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Project & Goal Progress Summary */}
        <div className="col-lg-5 col-12">
          <Card className="modern-card p-4 h-100">
            <h6 className="fw-bold mb-3">Goal Progress Summary</h6>
            <div className="d-flex flex-column gap-3">
              {goals.map((g) => (
                <div key={g.noteId} className="p-3 border rounded-3 bg-light-subtle">
                  <div className="d-flex justify-content-between small fw-bold mb-1">
                    <span>{g.title}</span>
                    <span>{g.progress}%</span>
                  </div>
                  <ProgressBar now={g.progress} style={{ height: "6px" }} className="mb-2" />
                  <div className="small text-muted">{g.category} • Due {g.deadline || "End of Year"}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
