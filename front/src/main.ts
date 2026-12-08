import React from "react";
import ReactDOM from "react-dom/client";
import AuthenticationScreen from "./screens/AuthenticationScreen";

ReactDOM.createRoot(document.getElementById("root")!).render(
  React.createElement(
    React.StrictMode,
    null,
    React.createElement(AuthenticationScreen),
  ),
);