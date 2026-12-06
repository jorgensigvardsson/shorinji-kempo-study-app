import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import ComponentLibrary from "./ComponentLibrary";
import "../index.css";
import "../styles/bootstrap-theme.scss";
import "../App.css";
import "../Navigation.css";
import "../Help.css";
import "../Settings.css";
import "./component-library.css";

// Separate Vite development entry: no App, account store, sync manager or service
// worker. The normal production build only includes frontend/index.html.
if (import.meta.env.DEV) {
    createRoot(document.getElementById("root")!).render(
        <StrictMode><ComponentLibrary /></StrictMode>,
    );
}
