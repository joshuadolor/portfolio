import { renderToString } from "react-dom/server";
import App from "./App.jsx";
import Privacy from "./pages/Privacy.jsx";

/** Used by scripts/prerender.mjs to emit static HTML at build time. */
export function renderHome() {
  return renderToString(<App />);
}

export function renderPrivacy() {
  return renderToString(<Privacy />);
}
