import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import { Docs } from "./Docs";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Docs />
    <Analytics />
  </StrictMode>,
);
