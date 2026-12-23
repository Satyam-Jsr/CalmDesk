import React, { useState } from "react";
import { Card, Button, Form, Alert, Tab, Nav, Spinner } from "react-bootstrap";
import { authSignIn, authSignUp, authConfirmSignUp, AuthSession } from "../libs/authClient";
import { ShieldLock, CheckCircleFill, Sun, Moon } from "react-bootstrap-icons";
import { useThemeContext } from "../hooks/useThemeContext";

interface AuthViewProps {
  onSuccess: (session: AuthSession) => void;
}

export const AuthView = ({ onSuccess }: AuthViewProps) => {
  const { darkMode, setDarkMode } = useThemeContext();
  const [activeTab, setActiveTab] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    setLoading(true);
    setErrorMsg("");
    try {
      const session = await authSignIn(email, password);
      onSuccess(session);
    } catch (err: any) {
      setErrorMsg(err?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim() || !name.trim()) return;

    setLoading(true);
    setErrorMsg("");
    try {
      await authSignUp(email, password, name);
      setIsConfirming(true);
      setInfoMsg(`Verification code sent to ${email}. Please check your inbox.`);
    } catch (err: any) {
      setErrorMsg(err?.message || "Registration failed. Ensure password has 8+ characters, uppercase, number & symbol.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setLoading(true);
    setErrorMsg("");
    try {
      await authConfirmSignUp(email, code);
      // Auto sign-in after confirmation
      const session = await authSignIn(email, password);
      onSuccess(session);
    } catch (err: any) {
      setErrorMsg(err?.message || "Invalid confirmation code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="d-flex align-items-center justify-content-center min-vh-100 p-3"
      style={{
        background: darkMode ? "#0f172a" : "linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #faf5ff 100%)",
        color: darkMode ? "#f1f5f9" : "#1e293b",
        transition: "background 0.2s ease",
      }}
    >
      <div style={{ width: "100%", maxWidth: "440px" }}>
        {/* Dark/Light mode toggle */}
        <div className="d-flex justify-content-end mb-2">
          <Button
            variant="outline-secondary"
            size="sm"
            className="p-1 px-2 rounded-pill d-flex align-items-center gap-1 border-0"
            onClick={() => setDarkMode(!darkMode)}
            title="Toggle theme"
          >
            {darkMode ? <Sun size={14} className="text-warning" /> : <Moon size={14} />}
            <span style={{ fontSize: "0.75rem" }}>{darkMode ? "Light" : "Dark"}</span>
          </Button>
        </div>

        {/* Brand Header */}
        <div className="text-center mb-4">
          <div
            className="d-inline-flex p-3 rounded-circle bg-primary text-white mb-2 shadow-sm"
            style={{ fontSize: "1.5rem" }}
          >
            ⚡
          </div>
          <h3 className="fw-bold mb-1">CalmDesk Workspace</h3>
          <p className="text-muted small">AI-Powered Personal Productivity • Secured by AWS Cognito</p>
        </div>

        <Card className={`modern-card p-4 shadow-sm border-0 ${darkMode ? "bg-dark text-light" : "bg-white"}`}>
          {errorMsg && <Alert variant="danger" className="small">{errorMsg}</Alert>}
          {infoMsg && <Alert variant="info" className="small">{infoMsg}</Alert>}

          {isConfirming ? (
            /* Email Verification Step */
            <Form onSubmit={handleConfirm} className="d-flex flex-column gap-3">
              <div className="text-center">
                <h5 className="fw-bold mb-1">Verify Your Email</h5>
                <p className="text-muted small">Enter the 6-digit verification code sent to your email address.</p>
              </div>

              <Form.Group>
                <Form.Label className="small fw-semibold">Confirmation Code</Form.Label>
                <Form.Control
                  placeholder="e.g. 123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  autoFocus
                  required
                />
              </Form.Group>

              <Button variant="primary" type="submit" disabled={loading} className="w-100 py-2">
                {loading ? <Spinner animation="border" size="sm" /> : "Confirm & Enter Workspace"}
              </Button>

              <Button variant="link" size="sm" onClick={() => setIsConfirming(false)} className="text-muted text-decoration-none">
                ← Back to Sign In
              </Button>
            </Form>
          ) : (
            /* Sign In / Sign Up Tabs */
            <div>
              <Tab.Container activeKey={activeTab} onSelect={(k) => setActiveTab(k as any)}>
                <Nav variant="pills" className={`nav-fill mb-3 p-1 rounded-3 ${darkMode ? "bg-secondary bg-opacity-25" : "bg-light"}`}>
                  <Nav.Item>
                    <Nav.Link eventKey="signin" className="py-2 small fw-semibold">
                      Sign In
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link eventKey="signup" className="py-2 small fw-semibold">
                      Create Account
                    </Nav.Link>
                  </Nav.Item>
                </Nav>

                <Tab.Content>
                  {/* Sign In Form */}
                  <Tab.Pane eventKey="signin">
                    <Form onSubmit={handleSignIn} className="d-flex flex-column gap-3">
                      <Form.Group>
                        <Form.Label className="small fw-semibold">Email Address</Form.Label>
                        <Form.Control
                          type="email"
                          placeholder="satyam@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          autoFocus
                        />
                      </Form.Group>

                      <Form.Group>
                        <Form.Label className="small fw-semibold">Password</Form.Label>
                        <Form.Control
                          type="password"
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                      </Form.Group>

                      <Button variant="primary" type="submit" disabled={loading} className="w-100 py-2 mt-2">
                        {loading ? <Spinner animation="border" size="sm" /> : "Sign In to Workspace"}
                      </Button>
                    </Form>
                  </Tab.Pane>

                  {/* Sign Up Form */}
                  <Tab.Pane eventKey="signup">
                    <Form onSubmit={handleSignUp} className="d-flex flex-column gap-3">
                      <Form.Group>
                        <Form.Label className="small fw-semibold">Full Name</Form.Label>
                        <Form.Control
                          placeholder="Satyam"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                        />
                      </Form.Group>

                      <Form.Group>
                        <Form.Label className="small fw-semibold">Email Address</Form.Label>
                        <Form.Control
                          type="email"
                          placeholder="satyam@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </Form.Group>

                      <Form.Group>
                        <Form.Label className="small fw-semibold">Password</Form.Label>
                        <Form.Control
                          type="password"
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                        <Form.Text className="text-muted" style={{ fontSize: "0.75rem" }}>
                          Must be at least 8 characters with uppercase, lowercase, numbers & symbols.
                        </Form.Text>
                      </Form.Group>

                      <Button variant="primary" type="submit" disabled={loading} className="w-100 py-2 mt-2">
                        {loading ? <Spinner animation="border" size="sm" /> : "Create Isolated Account"}
                      </Button>
                    </Form>
                  </Tab.Pane>
                </Tab.Content>
              </Tab.Container>
            </div>
          )}
        </Card>

        {/* Security badge footer */}
        <div className="text-center mt-3 text-muted small d-flex align-items-center justify-content-center gap-1">
          <ShieldLock size={14} className="text-success" />
          <span>Strict AWS User-Level Isolation Active</span>
        </div>
      </div>
    </div>
  );
};
