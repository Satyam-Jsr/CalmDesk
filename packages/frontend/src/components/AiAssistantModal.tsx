import React, { useState } from "react";
import { Modal, Button, Form, Spinner, Badge } from "react-bootstrap";
import { useWorkspace } from "../hooks/useWorkspace";
import { useThemeContext } from "../hooks/useThemeContext";

interface AiAssistantModalProps {
  show: boolean;
  onHide: () => void;
  contextNoteTitle?: string;
  contextNoteContent?: string;
}

export const AiAssistantModal = ({
  show,
  onHide,
  contextNoteTitle,
  contextNoteContent,
}: AiAssistantModalProps) => {
  const { askAi, generateBriefing, tasks } = useWorkspace();
  const { darkMode } = useThemeContext();
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Array<{ sender: "user" | "ai"; text: string }>>([
    {
      sender: "ai",
      text: "Hello! I am your CalmDesk AI assistant powered by Amazon Bedrock. I have real-time access to your tasks, projects, notes, and calendar. How can I help you today?",
    },
  ]);
  const [loading, setLoading] = useState(false);

  const handleSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || prompt;
    if (!textToSend.trim()) return;

    setMessages((prev) => [...prev, { sender: "user", text: textToSend }]);
    setPrompt("");
    setLoading(true);

    try {
      const response = await askAi(textToSend, contextNoteTitle, contextNoteContent);
      setMessages((prev) => [...prev, { sender: "ai", text: response }]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: "I encountered an error connecting to Bedrock. Please check your AWS connection." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickBriefing = async () => {
    setLoading(true);
    setMessages((prev) => [...prev, { sender: "user", text: "Generate my daily productivity briefing" }]);
    try {
      const briefing = await generateBriefing();
      setMessages((prev) => [...prev, { sender: "ai", text: briefing }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton className="border-0 pb-0">
        <Modal.Title className="d-flex align-items-center gap-2 fw-bold">
          <span className="p-2 rounded-circle bg-primary bg-opacity-10 text-primary">✨</span>
          AI Productivity Assistant
          <Badge bg="info" className="ms-2 fw-normal" style={{ fontSize: "0.75rem" }}>
            Bedrock Nova
          </Badge>
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="pt-2">
        <p className="text-muted small mb-3">
          Powered by ultra-low cost Amazon Bedrock. Summarize notes, extract tasks, or get daily productivity advice.
        </p>

        {/* Quick prompt suggestions */}
        <div className="d-flex flex-wrap gap-2 mb-3">
          <Button
            variant="outline-primary"
            size="sm"
            className="rounded-pill"
            onClick={handleQuickBriefing}
            disabled={loading}
          >
            🌅 Generate Daily Briefing
          </Button>
          <Button
            variant="outline-secondary"
            size="sm"
            className="rounded-pill"
            onClick={() => handleSend("What should I focus on first based on my task priorities?")}
            disabled={loading}
          >
            🎯 Prioritize My Day
          </Button>
          <Button
            variant="outline-secondary"
            size="sm"
            className="rounded-pill"
            onClick={() => handleSend("Suggest a 25-minute Pomodoro schedule for today")}
            disabled={loading}
          >
            ⏱️ Pomodoro Plan
          </Button>
        </div>

        {/* Chat History */}
        <div
          className={`border rounded-3 p-3 mb-3 ${darkMode ? "bg-dark" : "bg-light-subtle"}`}
          style={{ maxHeight: "350px", minHeight: "200px", overflowY: "auto" }}
        >
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`d-flex mb-3 ${m.sender === "user" ? "justify-content-end" : "justify-content-start"}`}
            >
              <div
                className={`p-3 rounded-3 shadow-sm ${
                  m.sender === "user"
                    ? "bg-primary text-white"
                    : darkMode
                    ? "bg-secondary bg-opacity-25 border border-secondary text-light"
                    : "bg-white border text-dark"
                }`}
                style={{ maxWidth: "80%", whiteSpace: "pre-wrap", fontSize: "0.925rem" }}
              >
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="d-flex align-items-center gap-2 text-muted small p-2">
              <Spinner animation="border" size="sm" />
              <span>Thinking with Bedrock Nova...</span>
            </div>
          )}
        </div>

        {/* Input form */}
        <Form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="d-flex gap-2"
        >
          <Form.Control
            placeholder="Ask AI anything about your tasks, notes, or productivity..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={loading}
          />
          <Button variant="primary" type="submit" disabled={!prompt.trim() || loading}>
            Send
          </Button>
        </Form>
      </Modal.Body>
    </Modal>
  );
};
