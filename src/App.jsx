import { Routes, Route } from "react-router-dom";
import LoginPage from "./login";
import Dashboard from "./pages/dashboard/dashboard";
import ValidationHistoryPage from "./pages/validation/ValidationHistoryPage";
import StaffManagementPage from "./pages/userManagement/StaffManagementPage";
import RolesPage from "./pages/userManagement/RolesPage";
import SystemAccessPage from "./pages/userManagement/SystemAccessPage";
import CompanyManagementPage from "./pages/userManagement/CompanyManagementPage";
import ProfilePage from "./pages/profile/ProfilePage";
import SettingsPage from "./pages/settings/SettingsPage";
import ProtectedRoute from "./protectedRoute";
import SessionManager from "./components/common/SessionManager";

function App() {
  return (
    <>
      <SessionManager />
      <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/validation-history"
        element={
          <ProtectedRoute>
            <ValidationHistoryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/user-management/staffs"
        element={
          <ProtectedRoute>
            <StaffManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/user-management/roles"
        element={
          <ProtectedRoute>
            <RolesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/user-management/system-access"
        element={
          <ProtectedRoute>
            <SystemAccessPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/user-management/companies"
        element={
          <ProtectedRoute>
            <CompanyManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        }
      />
      </Routes>
    </>
  );
}

export default App;
