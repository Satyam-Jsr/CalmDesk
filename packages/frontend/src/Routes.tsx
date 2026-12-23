import React, { Suspense, useState } from "react";
import { BrowserRouter, Route, Routes as RouterRoutes } from "react-router-dom";
import { BASE_URL } from "./config";
import { useThemeContext } from "./hooks/useThemeContext";
import { WorkspaceProvider } from "./hooks/useWorkspace";
import { AppLayout } from "./components/AppLayout";
import { AuthView } from "./content/AuthView";
import { getStoredAuthSession, AuthSession } from "./libs/authClient";

import { DashboardView } from "./content/DashboardView";
import { TasksView } from "./content/TasksView";
import { ProjectsView } from "./content/ProjectsView";
import { NotesView } from "./content/NotesView";
import { CalendarView } from "./content/CalendarView";
import { GoalsView } from "./content/GoalsView";
import { InboxView } from "./content/InboxView";
import { AnalyticsView } from "./content/AnalyticsView";
import { SettingsView } from "./content/SettingsView";

import CreateNote from "./content/CreateNote";
import ShowNote from "./content/ShowNote";
import NotFound from "./content/NotFound";

const Routes = () => {
  const { darkMode } = useThemeContext();
  const [session, setSession] = useState<AuthSession | null>(getStoredAuthSession());

  if (!session) {
    return (
      <div data-bs-theme={darkMode ? "dark" : "light"} className={darkMode ? "bg-dark text-light" : ""}>
        <AuthView onSuccess={(newSession) => setSession(newSession)} />
      </div>
    );
  }

  return (
    <div data-bs-theme={darkMode ? "dark" : "light"} className={darkMode ? "bg-dark text-light" : ""}>
      <Suspense fallback={<div className="p-5 text-center text-muted">Loading workspace...</div>}>
        <BrowserRouter basename={BASE_URL}>
          <WorkspaceProvider>
            <AppLayout>
              <RouterRoutes>
                <Route path="/" element={<DashboardView />} />
                <Route path="/tasks" element={<TasksView />} />
                <Route path="/projects" element={<ProjectsView />} />
                <Route path="/notes" element={<NotesView />} />
                <Route path="/calendar" element={<CalendarView />} />
                <Route path="/goals" element={<GoalsView />} />
                <Route path="/inbox" element={<InboxView />} />
                <Route path="/analytics" element={<AnalyticsView />} />
                <Route path="/settings" element={<SettingsView />} />

                {/* Legacy note routes for direct links */}
                <Route path="/note/new" element={<CreateNote />} />
                <Route path="/notes/:noteId" element={<ShowNote />} />

                <Route path="*" element={<NotFound />} />
              </RouterRoutes>
            </AppLayout>
          </WorkspaceProvider>
        </BrowserRouter>
      </Suspense>
    </div>
  );
};

export { Routes };
