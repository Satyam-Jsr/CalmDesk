import React, { useState } from "react";
import { useWorkspace } from "../hooks/useWorkspace";
import { Project } from "../types";
import { Card, Button, ProgressBar, Badge, Modal, Form } from "react-bootstrap";
import { Plus, Folder, Clock, Check2Circle, Trash, JournalText } from "react-bootstrap-icons";

export const ProjectsView = () => {
  const { projects, tasks, notes, addProject, deleteProject, searchQuery } = useWorkspace();
  const [showModal, setShowModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");

  // New project modal form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#6366f1");
  const [deadline, setDeadline] = useState("2 Weeks left");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await addProject({
      name,
      description,
      color,
      deadline,
      status: "started",
    });
    setName("");
    setDescription("");
    setShowModal(false);
  };

  const filteredProjects = projects.filter((p) => {
    if (statusFilter !== "all" && p.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return p.name.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="d-flex flex-column gap-4">
      {/* Title & Action */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h3 className="fw-bold mb-1">Projects & Workspaces</h3>
          <p className="text-muted small mb-0">Track workspace initiatives, linked tasks, and milestones.</p>
        </div>
        <Button
          variant="primary"
          className="d-flex align-items-center gap-2 rounded-pill px-3 py-2 shadow-sm"
          onClick={() => setShowModal(true)}
        >
          <Plus size={20} />
          <span>Create Project</span>
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="d-flex align-items-center gap-2">
        {["all", "started", "completed"].map((st) => (
          <Button
            key={st}
            variant={statusFilter === st ? "primary" : "outline-secondary"}
            size="sm"
            className="rounded-pill px-3 py-1 text-capitalize fw-semibold"
            onClick={() => setStatusFilter(st)}
          >
            {st}
          </Button>
        ))}
      </div>

      {/* Projects Grid */}
      <div className="row g-4">
        {filteredProjects.map((proj) => {
          const linkedTasks = tasks.filter((t) => t.projectId === proj.noteId);
          const completedTasks = linkedTasks.filter((t) => t.status === "completed").length;
          const linkedNotes = notes.filter((n) => n.projectId === proj.noteId);
          const progress = linkedTasks.length ? Math.round((completedTasks / linkedTasks.length) * 100) : 0;

          return (
            <div key={proj.noteId} className="col-lg-4 col-md-6 col-12">
              <Card className="modern-card h-100 p-4 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div
                      className="rounded-3 p-3 text-white d-flex align-items-center justify-content-center shadow-sm"
                      style={{ backgroundColor: proj.color || "#6366f1", width: "48px", height: "48px" }}
                    >
                      <Folder size={24} />
                    </div>
                    <Button
                      variant="link"
                      className="p-0 text-muted opacity-50 hover-opacity-100"
                      onClick={() => deleteProject(proj.noteId)}
                      title="Delete project"
                    >
                      <Trash size={16} />
                    </Button>
                  </div>

                  <h5 className="fw-bold mb-1">{proj.name}</h5>
                  <p className="text-muted small mb-3">{proj.description || "Active workspace initiative."}</p>

                  <div className="d-flex align-items-center gap-2 mb-3">
                    <Badge bg="secondary" bg-opacity="10" className="border d-flex align-items-center gap-1 text-reset">
                      <Clock size={12} /> {proj.deadline || "Ongoing"}
                    </Badge>
                    <Badge bg="secondary" bg-opacity="10" className="border d-flex align-items-center gap-1 text-reset">
                      <Check2Circle size={12} /> {completedTasks}/{linkedTasks.length} tasks
                    </Badge>
                    {linkedNotes.length > 0 && (
                      <Badge bg="secondary" bg-opacity="10" className="border d-flex align-items-center gap-1 text-reset">
                        <JournalText size={12} /> {linkedNotes.length} notes
                      </Badge>
                    )}
                  </div>
                </div>

                <div>
                  <div className="d-flex justify-content-between small text-muted mb-1">
                    <span>Progress</span>
                    <span className="fw-bold">{progress}%</span>
                  </div>
                  <ProgressBar now={progress} style={{ height: "8px" }} />
                </div>
              </Card>
            </div>
          );
        })}
      </div>

      {/* Create Project Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold fs-5">Create New Project</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreate}>
          <Modal.Body className="d-flex flex-column gap-3">
            <Form.Group>
              <Form.Label className="fw-semibold small">Project Name</Form.Label>
              <Form.Control
                placeholder="e.g. Website Redesign & SEO"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoFocus
              />
            </Form.Group>

            <Form.Group>
              <Form.Label className="fw-semibold small">Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                placeholder="Key goals, scope, and target outcomes..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Form.Group>

            <div className="row g-2">
              <div className="col-6">
                <Form.Group>
                  <Form.Label className="fw-semibold small">Color Theme</Form.Label>
                  <div className="d-flex gap-2 pt-1">
                    {["#6366f1", "#10b981", "#f97316", "#ec4899", "#8b5cf6", "#06b6d4"].map((c) => (
                      <div
                        key={c}
                        onClick={() => setColor(c)}
                        className="rounded-circle cursor-pointer border"
                        style={{
                          backgroundColor: c,
                          width: "28px",
                          height: "28px",
                          border: color === c ? "3px solid #1e293b" : "1px solid transparent",
                          cursor: "pointer",
                        }}
                      />
                    ))}
                  </div>
                </Form.Group>
              </div>
              <div className="col-6">
                <Form.Group>
                  <Form.Label className="fw-semibold small">Deadline / Target</Form.Label>
                  <Form.Control
                    placeholder="e.g. 2 Weeks left"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                  />
                </Form.Group>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0">
            <Button variant="outline-secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={!name.trim()}>
              Create Project
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};
