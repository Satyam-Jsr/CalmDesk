import React, { useState } from "react";
import { Modal, Button, Form, Alert, Badge } from "react-bootstrap";
import { useWorkspace } from "../hooks/useWorkspace";
import { putObject } from "../libs";
import { MAX_FILE_SIZE } from "../config";

interface NewNoteModalProps {
  show: boolean;
  onHide: () => void;
}

export const NewNoteModal = ({ show, onHide }: NewNoteModalProps) => {
  const { addNote, projects } = useWorkspace();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [projectId, setProjectId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) {
      setErrorMsg("Please enter a note title or content.");
      return;
    }

    if (file && file.size > MAX_FILE_SIZE) {
      setErrorMsg(`File cannot be larger than ${MAX_FILE_SIZE / 1000000} MB`);
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      let attachmentKey: string | undefined = undefined;
      if (file) {
        attachmentKey = await putObject(file);
      }

      const tags = tagInput
        .split(",")
        .map((t) => t.trim().replace(/^#/, ""))
        .filter(Boolean);

      await addNote({
        title: title || "Untitled Note",
        content,
        attachment: attachmentKey,
        tags: tags.length ? tags : undefined,
        projectId: projectId || undefined,
      });

      setTitle("");
      setContent("");
      setTagInput("");
      setFile(null);
      onHide();
    } catch (err: any) {
      setErrorMsg(`Upload or save failed: ${err?.message || err}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title className="fw-bold fs-5">Create New Note</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body className="d-flex flex-column gap-3">
          {errorMsg && <Alert variant="danger">{errorMsg}</Alert>}

          <Form.Group>
            <Form.Label className="fw-semibold small">Note Title</Form.Label>
            <Form.Control
              placeholder="e.g. Launch film rough cut review & Atlas design"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </Form.Group>

          <Form.Group>
            <Form.Label className="fw-semibold small">Note Content</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              placeholder="Write your note, action items, or meeting minutes here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </Form.Group>

          <div className="row g-2">
            <div className="col-md-6 col-12">
              <Form.Group>
                <Form.Label className="fw-semibold small">Tags (comma separated)</Form.Label>
                <Form.Control
                  placeholder="e.g. review, roadmap, meeting"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                />
              </Form.Group>
            </div>
            <div className="col-md-6 col-12">
              <Form.Group>
                <Form.Label className="fw-semibold small">Link to Project (Optional)</Form.Label>
                <Form.Select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                  <option value="">None / Standalone Note</option>
                  {projects.map((p) => (
                    <option key={p.noteId} value={p.noteId}>
                      {p.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </div>
          </div>

          <Form.Group>
            <Form.Label className="fw-semibold small d-flex align-items-center gap-1">
              <span>📎 File Attachment (S3)</span>
              <span className="text-muted fw-normal" style={{ fontSize: "0.75rem" }}>
                (Images, PDFs, documents up to 5MB)
              </span>
            </Form.Label>
            <Form.Control
              type="file"
              onChange={(e: any) => {
                const selected = e.target.files?.[0];
                if (selected) setFile(selected);
              }}
            />
            {file && (
              <div className="mt-1 small text-success">
                Selected: <strong>{file.name}</strong> ({(file.size / 1024).toFixed(1)} KB)
              </div>
            )}
          </Form.Group>
        </Modal.Body>
        <Modal.Footer className="border-0 pt-0">
          <Button variant="outline-secondary" onClick={onHide}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Uploading & Saving..." : "Save Note"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};
