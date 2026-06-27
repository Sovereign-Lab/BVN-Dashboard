import { Routes, Route } from "react-router-dom";
import LoginPage from "./login";
import Dashboard from "./pages/dashboard/dashboard";
import ValidationHistoryPage from "./pages/validation/ValidationHistoryPage";
import ProtectedRoute from "./protectedRoute";

function App() {
  return (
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
    </Routes>
  );
}

export default App;
