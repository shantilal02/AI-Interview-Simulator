import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import useStore from "./store/useStore";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ResumeUpload from "./pages/ResumeUpload";
import RoleSelect from "./pages/RoleSelect";
import InterviewRoom from "./pages/InterviewRoom";
import ReportPage from "./pages/ReportPage";

const PrivateRoute = ({ children }) => {
  const token = useStore((s) => s.token);
  const storedToken = localStorage.getItem("token");
  if (!token && !storedToken) {
    return <Navigate to="/login" />;
  }
  return children;
};

// Tab band hone pe auto logout
function AutoLogout() {
  const logout = useStore((s) => s.logout);

  useEffect(() => {
    const handleTabClose = () => {
      // Tab band ya browser close hone pe logout
      logout();
    };

    window.addEventListener("beforeunload", handleTabClose);

    return () => {
      window.removeEventListener("beforeunload", handleTabClose);
    };
  }, [logout]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AutoLogout />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#16213e",
            color: "#fff",
            border: "1px solid #e94560",
          },
        }}
      />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/resume-upload" element={<PrivateRoute><ResumeUpload /></PrivateRoute>} />
        <Route path="/role-select" element={<PrivateRoute><RoleSelect /></PrivateRoute>} />
        <Route path="/interview/:id" element={<PrivateRoute><InterviewRoom /></PrivateRoute>} />
        <Route path="/report/:id" element={<PrivateRoute><ReportPage /></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  );
}