import React, { useState } from "react";
import { useWorkspace } from "../hooks/useWorkspace";
import { useThemeContext } from "../hooks/useThemeContext";
import { Card, Button, ProgressBar, Badge, Modal, Form } from "react-bootstrap";
import { Plus, Trophy, CheckCircle, Trash } from "react-bootstrap-icons";

export const GoalsView = () => {
  const { goals, addGoal, updateGoalProgress, deleteGoal } = useWorkspace();
  const { darkMode } = useThemeContext();
  const [showModal, setShowModal] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<any>("Career");
  const [deadline, setDeadline] = useState("Dec 31");
  const [nextStep, setNextStep] = useState("");
  const [progress, setProgress] = useState(50);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    await addGoal({
      title,
      category,
      deadline,
      nextStep,
      progress: Number(progress),
    });

    setTitle("");
    setNextStep("");
    setShowModal(false);
  };

  const categoryColors: Record<string, string> = {
    Career: "#6366f1",
    Training: "#10b981",
    Mind: "#ec4899",
    Wealth: "#f59e0b",
    Personal: "#06b6d4",
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Title */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h3 className="fw-bold mb-1">Goals & Achievements</h3>
          <p className="text-muted small mb-0">Set weekly/monthly targets, track milestones, and maintain daily habits.</p>
        </div>
        <Button
          variant="primary"
          className="d-flex align-items-center gap-2 rounded-pill px-3 py-2 shadow-sm"
          onClick={() => setShowModal(true)}
        >
          <Plus size={20} />
          <span>New Goal</span>
        </Button>
      </div>

      {/* Main Focus Goal Highlight (CalmDesk reference) */}
      {goals.length > 0 && (
        <Card
          className="modern-card p-4 border shadow-sm"
          style={{
            background: darkMode
              ? "linear-gradient(135deg, #1e1b4b, #1e293b)"
              : "linear-gradient(135deg, #f8fafc, #eff6ff)",
          }}
        >
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
            <div className="d-flex align-items-center gap-2">
              <span className="p-2 rounded bg-primary text-white">
                <Trophy size={20} />
              </span>
              <div>
                <span className="small text-uppercase fw-bold text-primary">{goals[0].category} FOCUS</span>
                <h5 className="fw-bold mb-0">{goals[0].title}</h5>
              </div>
            </div>
            <div className="d-flex align-items-center gap-2">
              <Badge bg="success" className="px-3 py-2">
                On Track
              </Badge>
              {goals[0].deadline && <span className="small text-muted">Due {goals[0].deadline}</span>}
            </div>
          </div>

          <div className="mb-3">
            <div className="d-flex justify-content-between small fw-bold mb-1">
              <span>Overall Completion</span>
              <span>{goals[0].progress}%</span>
            </div>
            <ProgressBar now={goals[0].progress} variant="primary" style={{ height: "10px" }} />
          </div>

          {goals[0].nextStep && (
            <div className="p-3 rounded-3 bg-light-subtle border d-flex align-items-center justify-content-between small">
              <span className="text-muted">
                <strong>Next Step:</strong> {goals[0].nextStep}
              </span>
              <Button
                variant="outline-primary"
                size="sm"
                className="rounded-pill py-1 px-3"
                onClick={() => updateGoalProgress(goals[0].noteId, goals[0].progress + 10)}
              >
                +10% Progress
              </Button>
            </div>
          )}
        </Card>
      )}

      {/* All Goals List */}
      <h6 className="fw-bold text-muted small text-uppercase mb-1" style={{ letterSpacing: "1px" }}>
        Active Milestones & Habits
      </h6>

      <div className="row g-3">
        {goals.map((goal) => {
          const color = categoryColors[goal.category] || "#6366f1";
          return (
            <div key={goal.noteId} className="col-lg-6 col-12">
              <Card className="modern-card p-3">
                <div className="d-flex align-items-start justify-content-between mb-2">
                  <div className="d-flex align-items-center gap-2">
                    <span className="rounded-circle" style={{ width: "10px", height: "10px", backgroundColor: color }} />
                    <span className="small text-uppercase fw-bold text-muted">{goal.category}</span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <span className="fw-bold small">{goal.progress}%</span>
                    <Button
                      variant="link"
                      className="p-0 text-muted opacity-50 hover-opacity-100"
                      onClick={() => deleteGoal(goal.noteId)}
                    >
                      <Trash size={14} />
                    </Button>
                  </div>
                </div>

                <h6 className="fw-bold mb-2">{goal.title}</h6>
                <ProgressBar
                  now={goal.progress}
                  style={{ height: "6px" }}
                  className="mb-3"
                  variant={goal.progress >= 75 ? "success" : goal.progress >= 40 ? "primary" : "warning"}
                />

                <div className="d-flex align-items-center justify-content-between small text-muted">
                  <span>{goal.nextStep || "Active milestone"}</span>
                  <div className="d-flex gap-1">
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      className="py-0 px-2"
                      style={{ fontSize: "0.75rem" }}
                      onClick={() => updateGoalProgress(goal.noteId, goal.progress - 5)}
                    >
                      -5%
                    </Button>
                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="py-0 px-2"
                      style={{ fontSize: "0.75rem" }}
                      onClick={() => updateGoalProgress(goal.noteId, goal.progress + 5)}
                    >
                      +5%
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold fs-5">Add New Goal</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreate}>
          <Modal.Body className="d-flex flex-column gap-3">
            <Form.Group>
              <Form.Label className="fw-semibold small">Goal Title</Form.Label>
              <Form.Control
                placeholder="e.g. Read 24 books this year"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                autoFocus
              />
            </Form.Group>

            <div className="row g-2">
              <div className="col-6">
                <Form.Group>
                  <Form.Label className="fw-semibold small">Category</Form.Label>
                  <Form.Select value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="Career">Career</option>
                    <option value="Training">Training / Fitness</option>
                    <option value="Mind">Mind / Learning</option>
                    <option value="Wealth">Wealth / Finance</option>
                    <option value="Personal">Personal</option>
                  </Form.Select>
                </Form.Group>
              </div>
              <div className="col-6">
                <Form.Group>
                  <Form.Label className="fw-semibold small">Target Date</Form.Label>
                  <Form.Control value={deadline} onChange={(e) => setDeadline(e.target.value)} />
                </Form.Group>
              </div>
            </div>

            <Form.Group>
              <Form.Label className="fw-semibold small">Next Immediate Step</Form.Label>
              <Form.Control
                placeholder="e.g. Finalize Chapter 1 outline"
                value={nextStep}
                onChange={(e) => setNextStep(e.target.value)}
              />
            </Form.Group>

            <Form.Group>
              <Form.Label className="fw-semibold small">Current Progress: {progress}%</Form.Label>
              <Form.Range
                min={0}
                max={100}
                value={progress}
                onChange={(e: any) => setProgress(e.target.value)}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0">
            <Button variant="outline-secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={!title.trim()}>
              Create Goal
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};
