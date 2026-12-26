import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import AgentPropertyPage from "./pages/AgentPropertyPage";
import AgentsPage from "./pages/AgentsPage";
import CreateListingCasePage from "./pages/CreateListingCasePage";
import CreateClientPage from "./pages/CreateClientPage";
import DashboardPage from "./pages/DashboardPage";
import DeliveryPage from "./pages/DeliveryPage";
import Header from "./components/Header";
import ListingCaseAgentsPage from "./pages/ListingCaseAgentsPage";
import LoginPage from "./pages/LoginPage";
import OrderDetailPage from "./pages/OrderDetailPage";
import PropertyPage from "./pages/PropertyPage";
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
      <Routes>
        <Route path="/property/:id" element={null} />
        <Route path="/listing-cases/:id/property" element={null} />
        <Route
          path="*"
          element={isAgent ? null : <Header signedIn={signedIn} onLogout={handleLogout} />}
        />
      </Routes>
      <Routes>
        <Route path="/" element={loginPage} />
        <Route path="/login" element={loginPage} />

        <Route path="/dashboard" element={isAdmin ? <DashboardPage /> : redirect} />
        <Route path="/agents" element={isAdmin ? <AgentsPage /> : redirect} />
        <Route path="/clients/new" element={isAdmin ? <CreateClientPage /> : redirect} />
        <Route
          path="/listing-cases/new"
          element={isAdmin ? <CreateListingCasePage /> : redirect}
        />
        <Route
          path="/listing-cases/:id"
          element={isAdmin ? <OrderDetailPage /> : redirect}
        />
        <Route
          path="/listing-cases/:id/edit"
          element={isAdmin ? <CreateListingCasePage /> : redirect}
        />
        <Route
          path="/listing-cases/:id/delivery"
          element={isAdmin ? <DeliveryPage /> : redirect}
        />
        <Route
          path="/listing-cases/:id/property"
          element={isAdmin ? <PropertyPage /> : redirect}
        />
        <Route
          path="/listing-cases/:id/agents"
          element={isAdmin ? <ListingCaseAgentsPage /> : redirect}
        />

        <Route path="/my-property" element={isAgent ? <AgentPropertyPage onLogout={handleLogout} /> : redirect} />
        <Route path="/my-property/:id" element={isAgent ? <PropertyPage /> : redirect} />

        <Route path="/property/:id" element={<PropertyPage isPublic />} />

        <Route path="/register" element={<RegisterPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
