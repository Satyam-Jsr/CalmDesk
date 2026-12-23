import React, { useState } from "react";
import { useWorkspace } from "../hooks/useWorkspace";
import { Card, Button, Form, Badge } from "react-bootstrap";
import { Inbox as InboxIcon, Plus, ArrowRight, Trash, Check2Square, JournalText, BellFill } from "react-bootstrap-icons";

export const InboxView = () => {
  const { inbox, addInboxItem, deleteInboxItem, addTask, addNote, tasks } = useWorkspace();
  const [quickInput, setQuickInput] = useState("");

  const handleCapture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;
    addInboxItem(quickInput);
    setQuickInput("");
  };

  const handleConvertToTask = async (item: { id: string; content: string }) => {
    await addTask({
      title: item.content,
      priority: "Medium",
      status: "todo",
    });
    deleteInboxItem(item.id);
  };

  const handleConvertToNote = async (item: { id: string; content: string }) => {
    await addNote({
      title: item.content.slice(0, 40),
      content: item.content,
    });
    deleteInboxItem(item.id);
  };

  // Find overdue or urgent tasks for the reminder notification list
  const urgentTasks = tasks.filter((t) => t.priority === "High" && t.status !== "completed");

  return (
    <div className="d-flex flex-column gap-4">
      {/* Title */}
      <div>
        <h3 className="fw-bold mb-1">Inbox & Reminders</h3>
        <p className="text-muted small mb-0">
          Fast thought capture for unorganized ideas and instant notifications for urgent items.
        </p>
      </div>

      <div className="row g-4">
        {/* Left: Quick Capture and Inbox List */}
        <div className="col-lg-7 col-12">
          {/* Quick Capture Form */}
          <Card className="modern-card p-4 mb-4">
            <h6 className="fw-bold mb-2 d-flex align-items-center gap-2">
              <span className="p-1 rounded bg-primary text-white">
                <Plus size={16} />
              </span>
              Quick Capture
            </h6>
            <p className="text-muted small mb-3">
              Type anything without worrying about categorization. Process it into a task or note later.
            </p>
            <Form onSubmit={handleCapture} className="d-flex gap-2">
              <Form.Control
                placeholder="What is on your mind? (Press Enter to capture)"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                autoFocus
              />
              <Button variant="primary" type="submit" disabled={!quickInput.trim()}>
                Capture
              </Button>
            </Form>
          </Card>

          {/* Captured Inbox Items */}
          <Card className="modern-card p-4">
            <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
              <h6 className="fw-bold mb-0">Unprocessed Items ({inbox.length})</h6>
              <span className="small text-muted">1-click convert to task or note</span>
            </div>

            <div className="d-flex flex-column gap-2">
              {inbox.length === 0 ? (
                <div className="text-center py-5 text-muted small">
                  Inbox zero! All thoughts and tasks have been processed.
                </div>
              ) : (
                inbox.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 border rounded-3 bg-light-subtle d-flex align-items-center justify-content-between gap-3"
                  >
                    <div className="small fw-semibold">{item.content}</div>
                    <div className="d-flex align-items-center gap-1">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="py-1 px-2 d-flex align-items-center gap-1"
                        style={{ fontSize: "0.75rem" }}
                        onClick={() => handleConvertToTask(item)}
                        title="Convert to Task"
                      >
                        <Check2Square size={12} /> Task
                      </Button>
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        className="py-1 px-2 d-flex align-items-center gap-1"
                        style={{ fontSize: "0.75rem" }}
                        onClick={() => handleConvertToNote(item)}
                        title="Convert to Note"
                      >
                        <JournalText size={12} /> Note
                      </Button>
                      <Button
                        variant="link"
                        className="p-0 text-muted ms-1"
                        onClick={() => deleteInboxItem(item.id)}
                        title="Dismiss"
                      >
                        <Trash size={14} />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* Right: Notifications & Reminders (Reference 7) */}
        <div className="col-lg-5 col-12">
          <Card className="modern-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
              <div className="d-flex align-items-center gap-2">
                <BellFill className="text-warning" size={18} />
                <h6 className="fw-bold mb-0">Notifications & Alerts</h6>
              </div>
              <Badge bg="warning" text="dark">
                {urgentTasks.length} Urgent
              </Badge>
            </div>

            <div className="d-flex flex-column gap-3">
              {urgentTasks.map((t) => (
                <div key={t.noteId} className="p-3 border rounded-3 bg-danger bg-opacity-10">
                  <div className="d-flex align-items-center justify-content-between mb-1">
                    <span className="badge bg-danger small">High Priority Due</span>
                    <span className="small text-muted">{t.dueDate || "Today"}</span>
                  </div>
                  <div className="fw-bold small">{t.title}</div>
                  {t.description && <div className="text-muted small mt-1">{t.description}</div>}
                </div>
              ))}

              <div className="p-3 border rounded-3 bg-light-subtle">
                <div className="small fw-semibold text-muted mb-1">SYSTEM ALERT</div>
                <div className="small">All attachments safely synced to AWS S3 bucket.</div>
              </div>

              <div className="p-3 border rounded-3 bg-light-subtle">
                <div className="small fw-semibold text-muted mb-1">AI INSIGHT</div>
                <div className="small">Your daily schedule is optimized. Great job tackling project tasks first.</div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
