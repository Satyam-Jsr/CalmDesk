import React, { useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { useWorkspace } from "../hooks/useWorkspace";
import { Priority } from "../types";

interface NewTaskModalProps {
  show: boolean;
  onHide: () => void;
}

export const NewTaskModal = ({ show, onHide }: NewTaskModalProps) => {
  const { addTask, projects } = useWorkspace();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("High");
  const [dueDate, setDueDate] = useState(new Date().toISOString().split("T")[0]);
  const [projectId, setProjectId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);
    try {
      await addTask({
        title,
        description,
        priority,
        status: "todo",
        dueDate,
        projectId: projectId || undefined,
      });
      setTitle("");
      setDescription("");
      onHide();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title className="fw-bold fs-5">Add New Task</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body className="d-flex flex-column gap-3">
          <Form.Group>
            <Form.Label className="fw-semibold small">Task Title</Form.Label>
            <Form.Control
              placeholder="e.g. Design 2 App Screens"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </Form.Group>

          <Form.Group>
            <Form.Label className="fw-semibold small">Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={2}
              placeholder="Add key requirements or details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Form.Group>

          <div className="row g-2">
            <div className="col-6">
              <Form.Group>
                <Form.Label className="fw-semibold small">Priority</Form.Label>
                <Form.Select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
                  <option value="High">🔴 High Priority</option>
                  <option value="Medium">🟡 Medium Priority</option>
                  <option value="Low">🔵 Low Priority</option>
                </Form.Select>
              </Form.Group>
            </div>
            <div className="col-6">
              <Form.Group>
                <Form.Label className="fw-semibold small">Due Date</Form.Label>
                <Form.Control type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </Form.Group>
            </div>
          </div>

          <Form.Group>
            <Form.Label className="fw-semibold small">Assign to Project (Optional)</Form.Label>
            <Form.Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              <option value="">None / Standalone Task</option>
              {projects.map((p) => (
                <option key={p.noteId} value={p.noteId}>
                  {p.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer className="border-0 pt-0">
          <Button variant="outline-secondary" onClick={onHide}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={!title.trim() || isSubmitting}>
            {isSubmitting ? "Creating..." : "Create Task"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};
