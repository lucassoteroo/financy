import React, { useState } from "react";
import ReactDOM from "react-dom/client";
import AuthenticationScreen from "./screens/AuthenticationScreen";
import DashboardScreen from "./screens/DashboardScreen";

function Application() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  return isAuthenticated
    ? React.createElement(DashboardScreen, { onLogout: () => setIsAuthenticated(false) })
    : React.createElement(AuthenticationScreen, { onLogin: () => setIsAuthenticated(true) });
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  React.createElement(
    React.StrictMode,
    null,
    React.createElement(Application),
  ),
);