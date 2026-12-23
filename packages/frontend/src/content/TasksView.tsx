import React, { useState } from "react";
import { useWorkspace } from "../hooks/useWorkspace";
import { Priority, TaskStatus, Task } from "../types";
import { Card, Button, Badge, Form } from "react-bootstrap";
import { Plus, CheckCircle, CheckCircleFill, Clock, Trash, Tag } from "react-bootstrap-icons";
import { NewTaskModal } from "../components/NewTaskModal";

export const TasksView = () => {
  const { tasks, updateTaskStatus, deleteTask, projects, searchQuery } = useWorkspace();
  const [priorityFilter, setPriorityFilter] = useState<string>("All");
  const [showTaskModal, setShowTaskModal] = useState(false);

  // Filter tasks
  const filteredTasks = tasks.filter((t) => {
    if (priorityFilter !== "All" && t.priority !== priorityFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchDesc = t.description?.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc) return false;
    }
    return true;
  });

  const inProgressTasks = filteredTasks.filter((t) => t.status === "in_progress");
  const todoTasks = filteredTasks.filter((t) => t.status === "todo");
  const completedTasks = filteredTasks.filter((t) => t.status === "completed");

  const renderTaskCard = (task: Task) => {
    const isCompleted = task.status === "completed";
    const project = projects.find((p) => p.noteId === task.projectId);

    return (
      <div key={task.noteId} className="task-card">
        <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
          <div className="d-flex align-items-start gap-2">
            <Button
              variant="link"
              className="p-0 text-muted mt-1"
              onClick={() => updateTaskStatus(task.noteId, isCompleted ? "todo" : "completed")}
              title={isCompleted ? "Mark incomplete" : "Mark completed"}
            >
              {isCompleted ? (
                <CheckCircleFill size={20} className="text-success" />
              ) : (
                <CheckCircle size={20} className="text-muted" />
              )}
            </Button>
            <div>
              <div
                className={`fw-bold ${isCompleted ? "text-decoration-line-through text-muted" : ""}`}
                style={{ fontSize: "0.95rem" }}
              >
                {task.title}
              </div>
              {task.description && (
                <p className="text-muted small mb-0 mt-1" style={{ whiteSpace: "pre-wrap" }}>
                  {task.description}
                </p>
              )}
            </div>
          </div>
          <Button
            variant="link"
            className="p-0 text-muted opacity-50 hover-opacity-100"
            onClick={() => deleteTask(task.noteId)}
            title="Delete task"
          >
            <Trash size={14} />
          </Button>
        </div>

        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-2 border-top border-light-subtle">
          <div className="d-flex align-items-center gap-1">
            <span
              className={
                task.priority === "High"
                  ? "badge-priority-high"
                  : task.priority === "Medium"
                  ? "badge-priority-medium"
                  : "badge-priority-low"
              }
            >
              {task.priority} Priority
            </span>
            {project && (
              <Badge bg="light" text="dark" className="border small fw-normal d-flex align-items-center gap-1">
                <Tag size={10} /> {project.name}
              </Badge>
            )}
          </div>

          <div className="d-flex align-items-center gap-2">
            {task.dueDate && (
              <span className="small text-muted d-flex align-items-center gap-1" style={{ fontSize: "0.75rem" }}>
                <Clock size={11} /> {task.dueDate}
              </span>
            )}
            {/* Status switcher dropdown */}
            <Form.Select
              size="sm"
              value={task.status}
              onChange={(e) => updateTaskStatus(task.noteId, e.target.value as TaskStatus)}
              className="p-1 text-muted"
              style={{ fontSize: "0.75rem", width: "auto" }}
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </Form.Select>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Page Title & Filter Header */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h3 className="fw-bold mb-1">My Tasks</h3>
          <p className="text-muted small mb-0">Organize and track your daily priorities across workspaces.</p>
        </div>
        <Button
          variant="primary"
          className="d-flex align-items-center gap-2 rounded-pill px-3 py-2 shadow-sm"
          onClick={() => setShowTaskModal(true)}
        >
          <Plus size={20} />
          <span>Add Task</span>
        </Button>
      </div>

      {/* Filter Tabs matching CalmDesk */}
      <div className="d-flex align-items-center gap-2">
        {["All", "High", "Medium", "Low"].map((filter) => (
          <Button
            key={filter}
            variant={priorityFilter === filter ? "primary" : "outline-secondary"}
            size="sm"
            className="rounded-pill px-3 py-1 fw-semibold"
            onClick={() => setPriorityFilter(filter)}
          >
            {filter === "All" ? "All Tasks" : `${filter} Priority`}
          </Button>
        ))}
      </div>

      {/* Kanban Board 3-Columns */}
      <div className="row g-3">
        {/* In Progress Column */}
        <div className="col-lg-4 col-md-6 col-12">
          <div className="kanban-col">
            <div className="kanban-header">
              <div className="d-flex align-items-center gap-2">
                <span className="status-dot dot-progress" />
                <span>In Progress</span>
                <span className="text-muted fw-normal">({inProgressTasks.length})</span>
              </div>
            </div>
            <div className="d-flex flex-column gap-2 flex-grow-1">
              {inProgressTasks.map(renderTaskCard)}
              {inProgressTasks.length === 0 && (
                <div className="text-center py-4 text-muted small fst-italic">No tasks in progress</div>
              )}
            </div>
            <Button
              variant="outline-secondary"
              className="w-100 border-dashed rounded-3 py-2 small d-flex align-items-center justify-content-center gap-1"
              onClick={() => setShowTaskModal(true)}
            >
              <Plus size={16} /> Add Task
            </Button>
          </div>
        </div>

        {/* To Do Column */}
        <div className="col-lg-4 col-md-6 col-12">
          <div className="kanban-col">
            <div className="kanban-header">
              <div className="d-flex align-items-center gap-2">
                <span className="status-dot dot-todo" />
                <span>To Do</span>
                <span className="text-muted fw-normal">({todoTasks.length})</span>
              </div>
            </div>
            <div className="d-flex flex-column gap-2 flex-grow-1">
              {todoTasks.map(renderTaskCard)}
              {todoTasks.length === 0 && (
                <div className="text-center py-4 text-muted small fst-italic">No tasks to do</div>
              )}
            </div>
            <Button
              variant="outline-secondary"
              className="w-100 border-dashed rounded-3 py-2 small d-flex align-items-center justify-content-center gap-1"
              onClick={() => setShowTaskModal(true)}
            >
              <Plus size={16} /> Add Task
            </Button>
          </div>
        </div>

        {/* Completed Column */}
        <div className="col-lg-4 col-md-6 col-12">
          <div className="kanban-col">
            <div className="kanban-header">
              <div className="d-flex align-items-center gap-2">
                <span className="status-dot dot-completed" />
                <span>Completed</span>
                <span className="text-muted fw-normal">({completedTasks.length})</span>
              </div>
            </div>
            <div className="d-flex flex-column gap-2 flex-grow-1">
              {completedTasks.map(renderTaskCard)}
              {completedTasks.length === 0 && (
                <div className="text-center py-4 text-muted small fst-italic">No completed tasks yet</div>
              )}
            </div>
          </div>
        </div>
      </div>

      <NewTaskModal show={showTaskModal} onHide={() => setShowTaskModal(false)} />
    </div>
  );
};
