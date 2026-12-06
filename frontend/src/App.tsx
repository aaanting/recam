import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import AgentPropertyPage from "./pages/AgentPropertyPage";
import AgentsPage from "./pages/AgentsPage";
import CreateListingCasePage from "./pages/CreateListingCasePage";
import DashboardPage from "./pages/DashboardPage";
import Header from "./components/Header";
import ListingCaseAgentsPage from "./pages/ListingCaseAgentsPage";
import ListingCaseDetailPage from "./pages/ListingCaseDetailPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

function App() {
  const [signedIn, setSignedIn] = useState(
    () => Boolean(sessionStorage.getItem("token") && sessionStorage.getItem("role")),
  );

  function handleLogout() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("role");
    setSignedIn(false);
  }

  const role = sessionStorage.getItem("role");
  const isAdmin = signedIn && role === "Admin";
  const isAgent = signedIn && role === "Agent";

  const homePath = role === "Agent" ? "/my-property" : "/dashboard";
  const redirect = <Navigate to={signedIn ? homePath : "/login"} replace />;

  const loginPage = signedIn
    ? <Navigate to={homePath} replace />
    : <LoginPage onLogin={() => setSignedIn(true)} />;

  return (
    <BrowserRouter>
      {!isAgent && <Header signedIn={signedIn} onLogout={handleLogout} />}
      <Routes>
        <Route path="/" element={loginPage} />
        <Route path="/login" element={loginPage} />

        <Route path="/dashboard" element={isAdmin ? <DashboardPage /> : redirect} />
        <Route path="/agents" element={isAdmin ? <AgentsPage /> : redirect} />
        <Route
          path="/listing-cases/new"
          element={isAdmin ? <CreateListingCasePage /> : redirect}
        />
        <Route
          path="/listing-cases/:id"
          element={isAdmin ? <ListingCaseDetailPage /> : redirect}
        />
        <Route
          path="/listing-cases/:id/agents"
          element={isAdmin ? <ListingCaseAgentsPage /> : redirect}
        />

        <Route path="/my-property" element={isAgent ? <AgentPropertyPage onLogout={handleLogout} /> : redirect} />

        <Route path="/register" element={<RegisterPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
