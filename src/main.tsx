import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "./design/roadmaps.js"; // the Learn in Public family: <kr-roadmaps>
import "./design/world.js"; // the Lantern design system: <kr-world>, <kr-guide>, <kr-recall>, <kr-lantern>
import { App } from "./App";
import { applyStoredTheme } from "./theme";
import "./styles.css";
import "./design/lantern.css"; // last: the shared skin

applyStoredTheme();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);
