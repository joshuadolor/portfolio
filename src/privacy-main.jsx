import React from "react";
import ReactDOM from "react-dom/client";
import Privacy from "./pages/Privacy.jsx";
import "./index.css";

const container = document.getElementById("root");
const tree = (
  <React.StrictMode>
    <Privacy />
  </React.StrictMode>
);

// Same rule as main.jsx: only hydrate real pre-rendered markup.
if (container.firstElementChild) {
  ReactDOM.hydrateRoot(container, tree);
} else {
  ReactDOM.createRoot(container).render(tree);
}
