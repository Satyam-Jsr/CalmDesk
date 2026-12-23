import React, { useState } from "react";
import { useWorkspace } from "../hooks/useWorkspace";
import { Card, Button, Badge, Modal, Form } from "react-bootstrap";
import { ChevronLeft, ChevronRight, Plus, Clock, CalendarCheck, Check2Circle, Trash } from "react-bootstrap-icons";

export const CalendarView = () => {
  const { events, tasks, addEvent, deleteEvent } = useWorkspace();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(new Date().toISOString().split("T")[0]);
  const [showEventModal, setShowEventModal] = useState(false);

  // New event form state
  const [eventTitle, setEventTitle] = useState("");
  const [startTime, setStartTime] = useState("10:00 AM");
  const [endTime, setEndTime] = useState("11:30 AM");
  const [eventDesc, setEventDesc] = useState("");
  const [category, setCategory] = useState<"meeting" | "event" | "reminder">("meeting");

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthName = currentDate.toLocaleString("en-US", { month: "long" });

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim()) return;

    await addEvent({
      title: eventTitle,
      description: eventDesc,
      date: selectedDateStr,
      startTime,
      endTime,
      category,
    });

    setEventTitle("");
    setEventDesc("");
    setShowEventModal(false);
  };

  // Filter items for selected day
  const dayEvents = events.filter((e) => e.date === selectedDateStr);
  const dayTasks = tasks.filter((t) => t.dueDate === selectedDateStr);

  return (
    <div className="d-flex flex-column gap-4">
      {/* Title */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h3 className="fw-bold mb-1">Calendar & Agenda</h3>
          <p className="text-muted small mb-0">Schedule meetings, track deadlines, and view your daily agenda.</p>
        </div>
        <Button
          variant="primary"
          className="d-flex align-items-center gap-2 rounded-pill px-3 py-2 shadow-sm"
          onClick={() => setShowEventModal(true)}
        >
          <Plus size={20} />
          <span>Add Event</span>
        </Button>
      </div>

      <div className="row g-4">
        {/* Calendar Grid */}
        <div className="col-lg-7 col-12">
          <Card className="modern-card p-4">
            <div className="d-flex align-items-center justify-content-between mb-4">
              <h5 className="fw-bold mb-0">
                {monthName} {year}
              </h5>
              <div className="d-flex align-items-center gap-1">
                <Button variant="outline-secondary" size="sm" className="rounded-circle p-2" onClick={prevMonth}>
                  <ChevronLeft size={16} />
                </Button>
                <Button variant="outline-secondary" size="sm" className="rounded-circle p-2" onClick={nextMonth}>
                  <ChevronRight size={16} />
                </Button>
              </div>
            </div>

            {/* Days of week header */}
            <div className="d-grid text-center text-muted small fw-bold mb-2" style={{ gridTemplateColumns: "repeat(7, 1fr)" }}>
              <div>Sun</div>
              <div>Mon</div>
              <div>Tue</div>
              <div>Wed</div>
              <div>Thu</div>
              <div>Fri</div>
              <div>Sat</div>
            </div>

            {/* Calendar Days */}
            <div className="d-grid text-center gap-2" style={{ gridTemplateColumns: "repeat(7, 1fr)" }}>
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} className="p-2 text-muted opacity-25">
                  -
                </div>
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const formattedDate = `${year}-${String(month + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
                const isSelected = selectedDateStr === formattedDate;

                // Check if this date has events or tasks
                const hasEvents = events.some((e) => e.date === formattedDate);
                const hasTasks = tasks.some((t) => t.dueDate === formattedDate);

                return (
                  <div
                    key={dayNum}
                    onClick={() => setSelectedDateStr(formattedDate)}
                    className={`p-2 rounded-3 cursor-pointer d-flex flex-column align-items-center justify-content-center ${
                      isSelected ? "bg-primary text-white shadow-sm fw-bold" : "hover-bg"
                    }`}
                    style={{ height: "45px", cursor: "pointer", transition: "all 0.15s ease" }}
                  >
                    <span>{dayNum}</span>
                    <div className="d-flex gap-1 mt-1">
                      {hasEvents && (
                        <span
                          className={`rounded-circle ${isSelected ? "bg-white" : "bg-primary"}`}
                          style={{ width: "4px", height: "4px" }}
                        />
                      )}
                      {hasTasks && (
                        <span
                          className={`rounded-circle ${isSelected ? "bg-warning" : "bg-warning"}`}
                          style={{ width: "4px", height: "4px" }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Selected Day Agenda */}
        <div className="col-lg-5 col-12">
          <Card className="modern-card p-4 h-100 d-flex flex-column">
            <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
              <div>
                <h5 className="fw-bold mb-0">Agenda for {selectedDateStr}</h5>
                <span className="small text-muted">Scheduled events and task deadlines</span>
              </div>
              <Button
                variant="outline-primary"
                size="sm"
                className="rounded-pill"
                onClick={() => setShowEventModal(true)}
              >
                + Event
              </Button>
            </div>

            <div className="d-flex flex-column gap-3 flex-grow-1 overflow-auto">
              {dayEvents.length === 0 && dayTasks.length === 0 ? (
                <div className="text-center py-5 text-muted small">No scheduled events or deadlines for this date.</div>
              ) : null}

              {/* Day Events */}
              {dayEvents.map((evt) => (
                <div key={evt.noteId} className="p-3 border rounded-3 bg-light-subtle d-flex align-items-start justify-content-between">
                  <div className="d-flex align-items-start gap-3">
                    <div className="p-2 rounded bg-primary bg-opacity-10 text-primary small fw-bold text-center" style={{ minWidth: "75px" }}>
                      {evt.startTime || "Event"}
                    </div>
                    <div>
                      <div className="fw-bold small">{evt.title}</div>
                      {evt.description && <div className="text-muted small">{evt.description}</div>}
                    </div>
                  </div>
                  <Button
                    variant="link"
                    className="p-0 text-muted opacity-50 hover-opacity-100"
                    onClick={() => deleteEvent(evt.noteId)}
                  >
                    <Trash size={14} />
                  </Button>
                </div>
              ))}

              {/* Day Task Deadlines */}
              {dayTasks.map((task) => (
                <div key={task.noteId} className="p-3 border rounded-3 bg-warning bg-opacity-10 d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center gap-2">
                    <Check2Circle size={18} className="text-warning" />
                    <div>
                      <div className="fw-bold small">{task.title}</div>
                      <div className="text-muted small">Task deadline • {task.priority} Priority</div>
                    </div>
                  </div>
                  <Badge bg="warning" text="dark">
                    Due Today
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Add Event Modal */}
      <Modal show={showEventModal} onHide={() => setShowEventModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold fs-5">Add Calendar Event</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreateEvent}>
          <Modal.Body className="d-flex flex-column gap-3">
            <Form.Group>
              <Form.Label className="fw-semibold small">Event Title</Form.Label>
              <Form.Control
                placeholder="e.g. Client Onboarding Call"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                required
                autoFocus
              />
            </Form.Group>

            <Form.Group>
              <Form.Label className="fw-semibold small">Date</Form.Label>
              <Form.Control
                type="date"
                value={selectedDateStr}
                onChange={(e) => setSelectedDateStr(e.target.value)}
                required
              />
            </Form.Group>

            <div className="row g-2">
              <div className="col-6">
                <Form.Group>
                  <Form.Label className="fw-semibold small">Start Time</Form.Label>
                  <Form.Control value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                </Form.Group>
              </div>
              <div className="col-6">
                <Form.Group>
                  <Form.Label className="fw-semibold small">End Time</Form.Label>
                  <Form.Control value={endTime} onChange={(e) => setEndTime(e.target.value)} />
                </Form.Group>
              </div>
            </div>

            <Form.Group>
              <Form.Label className="fw-semibold small">Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                placeholder="Meeting agenda, links, notes..."
                value={eventDesc}
                onChange={(e) => setEventDesc(e.target.value)}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer className="border-0 pt-0">
            <Button variant="outline-secondary" onClick={() => setShowEventModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={!eventTitle.trim()}>
              Save Event
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};
