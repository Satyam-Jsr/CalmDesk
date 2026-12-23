import React, { useState } from "react";
import { useWorkspace } from "../hooks/useWorkspace";
import { Card, Button, Badge, Form, Alert } from "react-bootstrap";
import { FILES_BUCKET, GATEWAY_URL, REGION, IDENTITY_POOL_ID, USER_POOL_ID, USER_POOL_CLIENT_ID } from "../config";
import { ShieldCheck, CloudCheckFill, ArrowRepeat, PersonCircle, CheckCircleFill } from "react-bootstrap-icons";

export const SettingsView = () => {
  const { refreshData, isLoading, notes, tasks, projects, user, updateUserProfile } = useWorkspace();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [savedMsg, setSavedMsg] = useState("");

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile(name, email);
    setSavedMsg("Profile updated successfully!");
    setTimeout(() => setSavedMsg(""), 3000);
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Title */}
      <div>
        <h3 className="fw-bold mb-1">Settings & Account</h3>
        <p className="text-muted small mb-0">Manage your profile, data isolation, and AWS cloud resources.</p>
      </div>

      {savedMsg && <Alert variant="success">{savedMsg}</Alert>}

      <div className="row g-4">
        {/* User Account & Profile */}
        <div className="col-lg-6 col-12">
          <Card className="modern-card p-4 h-100">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="p-2 rounded bg-primary bg-opacity-10 text-primary">
                <PersonCircle size={22} />
              </span>
              <div>
                <h6 className="fw-bold mb-0">User Account & Profile</h6>
                <span className="small text-muted">Per-user data isolation active</span>
              </div>
            </div>

            <Form onSubmit={handleSaveProfile} className="d-flex flex-column gap-3">
              <Form.Group>
                <Form.Label className="fw-semibold small">Display Name</Form.Label>
                <Form.Control value={name} onChange={(e) => setName(e.target.value)} required />
              </Form.Group>

              <Form.Group>
                <Form.Label className="fw-semibold small">Email Address</Form.Label>
                <Form.Control type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </Form.Group>

              <div className="p-3 border rounded-3 bg-light-subtle small">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="fw-bold">User Identity ID (Sub):</span>
                  <Badge bg="secondary">Data Owner</Badge>
                </div>
                <code className="text-break">{user.userId}</code>
                <div className="text-muted mt-1" style={{ fontSize: "0.75rem" }}>
                  All notes, tasks, and attachments in DynamoDB are partitioned and isolated by this ID.
                </div>
              </div>

              <Button variant="primary" type="submit" className="mt-2 align-self-start">
                Save Profile
              </Button>
            </Form>
          </Card>
        </div>

        {/* AWS Resource Endpoints */}
        <div className="col-lg-6 col-12">
          <Card className="modern-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div className="d-flex align-items-center gap-2">
                <span className="p-2 rounded bg-primary bg-opacity-10 text-primary">
                  <CloudCheckFill size={22} />
                </span>
                <div>
                  <h6 className="fw-bold mb-0">Connected Cloud Resources</h6>
                  <span className="small text-muted">AWS Region: {REGION || "us-east-1"}</span>
                </div>
              </div>
              <Button
                variant="outline-primary"
                size="sm"
                className="d-flex align-items-center gap-1 rounded-pill"
                onClick={refreshData}
                disabled={isLoading}
              >
                <ArrowRepeat size={14} /> {isLoading ? "Syncing..." : "Sync AWS"}
              </Button>
            </div>

            <div className="d-flex flex-column gap-3 small">
              <div className="border-bottom pb-2">
                <div className="text-muted fw-bold mb-1">COGNITO USER POOL (AUTH)</div>
                <code className="text-break">{USER_POOL_ID || "us-east-1_yY1fIZrFE"}</code>
              </div>

              <div className="border-bottom pb-2">
                <div className="text-muted fw-bold mb-1">API GATEWAY ENDPOINT</div>
                <code className="text-break">{GATEWAY_URL || "Not configured"}</code>
              </div>

              <div className="border-bottom pb-2">
                <div className="text-muted fw-bold mb-1">FILES S3 BUCKET</div>
                <code className="text-break">{FILES_BUCKET || "Not configured"}</code>
              </div>

              <div>
                <div className="text-muted fw-bold mb-1">WORKSPACE STATS</div>
                <div>{notes.length} notes, {tasks.length} tasks, {projects.length} projects stored.</div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Cost Optimization Profile */}
      <Card className="modern-card p-4">
        <div className="d-flex align-items-center gap-2 mb-3">
          <span className="p-2 rounded bg-success bg-opacity-10 text-success">
            <ShieldCheck size={22} />
          </span>
          <div>
            <h6 className="fw-bold mb-0">Cost Optimization Guardrails</h6>
            <span className="small text-muted">Configured for minimal AWS spend ($0.00 / free tier)</span>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-md-4 col-12">
            <div className="p-3 border rounded-3 bg-light h-100">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span className="fw-bold small">DynamoDB On-Demand</span>
                <Badge bg="success">Free Tier</Badge>
              </div>
              <div className="small text-muted">
                Zero provisioned capacity charges. 25 GB storage + 2.5M reads/writes free every month.
              </div>
            </div>
          </div>

          <div className="col-md-4 col-12">
            <div className="p-3 border rounded-3 bg-light h-100">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span className="fw-bold small">Cognito User Pool</span>
                <Badge bg="success">Free Tier</Badge>
              </div>
              <div className="small text-muted">
                Free for up to 50,000 monthly active users (MAU). User data isolation built-in.
              </div>
            </div>
          </div>

          <div className="col-md-4 col-12">
            <div className="p-3 border rounded-3 bg-light h-100">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span className="fw-bold small">Amazon Bedrock AI</span>
                <Badge bg="info">Ultra Low-Cost</Badge>
              </div>
              <div className="small text-muted">
                Nova Micro costs ~$0.000035 per 1K tokens (&lt; $0.05/mo for personal usage).
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
