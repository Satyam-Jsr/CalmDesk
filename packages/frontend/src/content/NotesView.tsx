import React, { useState, useEffect } from "react";
import { useWorkspace } from "../hooks/useWorkspace";
import { Note } from "../types";
import { Card, Button, Badge, Modal, Form, Spinner, Alert } from "react-bootstrap";
import {
  Plus,
  Paperclip,
  Trash,
  StarFill,
  Check2Square,
  Search,
  Pin,
  PinFill,
  Tag,
  ArrowUpRight,
} from "react-bootstrap-icons";
import { getObjectUrl, putObject } from "../libs";
import { NewNoteModal } from "../components/NewNoteModal";
import { callBedrockAi } from "../libs/workspaceApi";

export const NotesView = () => {
  const { notes, deleteNote, updateNote, addTask, searchQuery } = useWorkspace();
  const [selectedTag, setSelectedTag] = useState<string>("All");
  const [showNewModal, setShowNewModal] = useState(false);
  const [activeNote, setActiveNote] = useState<Note | null>(null);
  const [attachmentUrl, setAttachmentUrl] = useState<string>("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState("");

  // Collect all unique tags
  const allTags = Array.from(new Set(notes.flatMap((n) => n.tags || [])));

  // Filter notes
  const filteredNotes = notes.filter((n) => {
    if (selectedTag !== "All" && (!n.tags || !n.tags.includes(selectedTag))) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = n.title?.toLowerCase().includes(q);
      const matchContent = n.content?.toLowerCase().includes(q);
      const matchTags = n.tags?.some((t) => t.toLowerCase().includes(q));
      if (!matchTitle && !matchContent && !matchTags) return false;
    }
    return true;
  });

  // When activeNote opens, fetch presigned attachment URL if attachment exists
  useEffect(() => {
    if (activeNote?.attachment) {
      getObjectUrl(activeNote.attachment)
        .then((url) => setAttachmentUrl(url))
        .catch((err) => console.warn("Could not load attachment URL:", err));
    } else {
      setAttachmentUrl("");
    }
    setAiMessage("");
  }, [activeNote]);

  const handleAiSummarize = async () => {
    if (!activeNote) return;
    setAiLoading(true);
    setAiMessage("");
    try {
      const summary = await callBedrockAi({
        action: "summarize",
        noteTitle: activeNote.title,
        noteContent: activeNote.content,
      });
      setAiMessage(summary);
    } catch (e: any) {
      setAiMessage("Unable to summarize note with Bedrock AI.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleAiConvertToTasks = async () => {
    if (!activeNote) return;
    setAiLoading(true);
    setAiMessage("");
    try {
      const extracted = await callBedrockAi({
        action: "extract_tasks",
        noteTitle: activeNote.title,
        noteContent: activeNote.content,
      });

      // Parse JSON from Bedrock
      let parsedTasks: Array<{ title: string; priority?: string; description?: string }> = [];
      try {
        const jsonMatch = extracted.match(/\[.*\]/s);
        if (jsonMatch) {
          parsedTasks = JSON.parse(jsonMatch[0]);
        }
      } catch (err) {
        // Fallback default task
        parsedTasks = [{ title: `Follow up: ${activeNote.title}`, priority: "High", description: activeNote.content }];
      }

      for (const t of parsedTasks) {
        await addTask({
          title: t.title || "Extracted Task",
          description: t.description || "",
          priority: (t.priority as any) || "High",
          status: "todo",
          projectId: activeNote.projectId,
        });
      }

      setAiMessage(`Success! Extracted and created ${parsedTasks.length} tasks in "My Tasks".`);
    } catch (e: any) {
      setAiMessage("Failed to extract tasks.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Title & Action */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h3 className="fw-bold mb-1">Notes & Knowledge Hub</h3>
          <p className="text-muted small mb-0">Capture ideas, documents, and convert notes into tasks with AI.</p>
        </div>
        <Button
          variant="primary"
          className="d-flex align-items-center gap-2 rounded-pill px-3 py-2 shadow-sm"
          onClick={() => setShowNewModal(true)}
        >
          <Plus size={20} />
          <span>New Note</span>
        </Button>
      </div>

      {/* Tag Filter Chips matching TellDone */}
      <div className="d-flex flex-wrap align-items-center gap-2">
        <Button
          variant={selectedTag === "All" ? "primary" : "outline-secondary"}
          size="sm"
          className="rounded-pill px-3 py-1 fw-semibold"
          onClick={() => setSelectedTag("All")}
        >
          #All ({notes.length})
        </Button>
        {allTags.map((tag) => (
          <Button
            key={tag}
            variant={selectedTag === tag ? "primary" : "outline-secondary"}
            size="sm"
            className="rounded-pill px-3 py-1 fw-semibold"
            onClick={() => setSelectedTag(tag)}
          >
            #{tag}
          </Button>
        ))}
      </div>

      {/* Notes Grid */}
      <div className="row g-3">
        {filteredNotes.length === 0 ? (
          <div className="col-12 text-center py-5">
            <div className="text-muted fs-5 mb-2">No notes found</div>
            <p className="text-muted small">Create your first note or attachment to get started.</p>
            <Button variant="primary" className="rounded-pill px-4" onClick={() => setShowNewModal(true)}>
              + Create Note
            </Button>
          </div>
        ) : (
          filteredNotes.map((note) => (
            <div key={note.noteId} className="col-lg-4 col-md-6 col-12">
              <Card
                className="modern-card h-100 p-4 cursor-pointer d-flex flex-column justify-content-between"
                onClick={() => setActiveNote(note)}
                style={{ cursor: "pointer" }}
              >
                <div>
                  <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                    <h6 className="fw-bold mb-0 text-truncate" style={{ fontSize: "1.05rem" }}>
                      {note.title || "Untitled Note"}
                    </h6>
                    <div className="d-flex align-items-center gap-1">
                      {note.attachment && (
                        <span className="text-primary small" title="Has file attachment">
                          <Paperclip size={16} />
                        </span>
                      )}
                      <Button
                        variant="link"
                        className="p-0 text-muted"
                        onClick={(e) => {
                          e.stopPropagation();
                          updateNote(note.noteId, { isPinned: !note.isPinned });
                        }}
                        title={note.isPinned ? "Unpin" : "Pin"}
                      >
                        {note.isPinned ? <PinFill size={15} className="text-warning" /> : <Pin size={15} />}
                      </Button>
                    </div>
                  </div>

                  <p
                    className="text-muted small mb-3"
                    style={{
                      display: "-webkit-box",
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {note.content || "(No content)"}
                  </p>
                </div>

                <div>
                  {note.tags && note.tags.length > 0 && (
                    <div className="d-flex flex-wrap gap-1 mb-2">
                      {note.tags.map((t) => (
                        <span key={t} className="badge bg-light text-secondary border small fw-normal">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="d-flex align-items-center justify-content-between pt-2 border-top border-light-subtle small text-muted">
                    <span>
                      {note.createdAt ? new Date(parseInt(note.createdAt)).toLocaleDateString() : "Recent"}
                    </span>
                    <Button
                      variant="link"
                      className="p-0 text-danger opacity-50 hover-opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNote(note.noteId);
                      }}
                      title="Delete note"
                    >
                      <Trash size={14} />
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          ))
        )}
      </div>

      {/* Note View & Edit Modal */}
      {activeNote && (
        <Modal show={true} onHide={() => setActiveNote(null)} size="lg" centered>
          <Modal.Header closeButton>
            <Modal.Title className="fw-bold fs-5">{activeNote.title || "Untitled Note"}</Modal.Title>
          </Modal.Header>
          <Modal.Body className="d-flex flex-column gap-3">
            {aiMessage && <Alert variant="info" style={{ whiteSpace: "pre-wrap" }}>{aiMessage}</Alert>}

            {/* AI Action Buttons */}
            <div className="d-flex flex-wrap gap-2 p-2 rounded bg-light border">
              <Button
                variant="outline-primary"
                size="sm"
                className="d-flex align-items-center gap-1 rounded-pill"
                onClick={handleAiSummarize}
                disabled={aiLoading}
              >
                <StarFill size={14} /> Summarize with AI
              </Button>
              <Button
                variant="outline-success"
                size="sm"
                className="d-flex align-items-center gap-1 rounded-pill"
                onClick={handleAiConvertToTasks}
                disabled={aiLoading}
              >
                <Check2Square size={14} /> Convert Note to Tasks (1-Click)
              </Button>
              {aiLoading && (
                <div className="d-flex align-items-center gap-2 small text-muted ms-2">
                  <Spinner animation="border" size="sm" />
                  <span>Bedrock AI working...</span>
                </div>
              )}
            </div>

            {/* Content Field */}
            <Form.Group>
              <Form.Label className="fw-semibold small">Content</Form.Label>
              <Form.Control
                as="textarea"
                rows={6}
                value={activeNote.content}
                onChange={(e) => setActiveNote({ ...activeNote, content: e.target.value })}
              />
            </Form.Group>

            {/* Attachment preview / download link */}
            {activeNote.attachment && (
              <div className="p-3 border rounded-3 bg-light d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-2">
                  <span className="p-2 rounded bg-primary bg-opacity-10 text-primary">
                    <Paperclip size={20} />
                  </span>
                  <div>
                    <div className="fw-semibold small">{activeNote.attachment.replace(/^\d+-/, "")}</div>
                    <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                      Stored securely on Amazon S3
                    </div>
                  </div>
                </div>
                {attachmentUrl ? (
                  <Button
                    variant="outline-primary"
                    size="sm"
                    href={attachmentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="d-flex align-items-center gap-1"
                  >
                    <span>Download</span> <ArrowUpRight size={12} />
                  </Button>
                ) : (
                  <Spinner animation="border" size="sm" />
                )}
              </div>
            )}
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0 d-flex justify-content-between">
            <Button
              variant="outline-danger"
              size="sm"
              onClick={() => {
                deleteNote(activeNote.noteId);
                setActiveNote(null);
              }}
            >
              Delete Note
            </Button>
            <div className="d-flex gap-2">
              <Button variant="outline-secondary" onClick={() => setActiveNote(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={async () => {
                  await updateNote(activeNote.noteId, {
                    title: activeNote.title,
                    content: activeNote.content,
                  });
                  setActiveNote(null);
                }}
              >
                Save Changes
              </Button>
            </div>
          </Modal.Footer>
        </Modal>
      )}

      <NewNoteModal show={showNewModal} onHide={() => setShowNewModal(false)} />
    </div>
  );
};
