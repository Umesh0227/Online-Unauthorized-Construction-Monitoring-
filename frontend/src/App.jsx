import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";
import AdminRoute from "./components/AdminRoute";
import MainLayout from "./layout/MainLayout";
import Dashboard from "./pages/Dashboard";
import MapPage from "./pages/MapPage";
import Login from "./pages/Login";
import Reports from "./pages/Reports";
import Uploads from "./pages/Uploads";
import AdminPanel from "./pages/AdminPanel";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* 🔐 LOGIN — Public */}
          <Route path="/login" element={<Login />} />

          {/* 🏠 DASHBOARD — Protected */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <MainLayout>
                  <Dashboard />
                </MainLayout>
              </PrivateRoute>
            }
          />

          {/* 🗺️ MAP — Protected */}
          <Route
            path="/map"
            element={
              <PrivateRoute>
                <MainLayout>
                  <MapPage />
                </MainLayout>
              </PrivateRoute>
            }
          />

          {/* 📊 REPORTS — Protected */}
          <Route
            path="/reports"
            element={
              <PrivateRoute>
                <MainLayout>
                  <Reports />
                </MainLayout>
              </PrivateRoute>
            }
          />

          {/* 📂 UPLOADS — Protected */}
          <Route
            path="/uploads"
            element={
              <PrivateRoute>
                <MainLayout>
                  <Uploads />
                </MainLayout>
              </PrivateRoute>
            }
          />

          {/* ⚙️ ADMIN PANEL — Admin Only */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <MainLayout>
                  <AdminPanel />
                </MainLayout>
              </AdminRoute>
            }
          />

          {/* 404 Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;