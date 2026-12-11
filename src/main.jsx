import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

const container = document.getElementById("root");

// Production ships pre-rendered markup, so hydrate when real elements exist.
// (A leftover `<!--app-html-->` comment is not markup — dev serves that shell
// untouched, and hydrating a comment node fails.)
const hasPrerenderedMarkup = Boolean(container.firstElementChild);

if (hasPrerenderedMarkup) {
  ReactDOM.hydrateRoot(
    container,
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
} else {
  ReactDOM.createRoot(container).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
