import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import ComponentLibrary from "./ComponentLibrary";
import { TranslatorContext, TranslatorImplementation } from "../i18n";
import { getTranslations } from "../translations";
import { initializePreviewAppDataStore } from "../persistence/store";
import { createDefaultAppDataDocument } from "../persistence/schema";
import { setPreviewThemePreference } from "../persistence/theme";
import "../index.css";
import "../styles/bootstrap-theme.scss";
import "../App.css";
import "../Navigation.css";
import "../Help.css";
import "../Settings.css";
import "./component-library.css";

// Separate development entry. Real components use a memory-only document;
// no account binding, sync manager or service worker is started here.
if (import.meta.env.DEV) {
    const previewStore = initializePreviewAppDataStore();
    setPreviewThemePreference(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const translator = new TranslatorImplementation(getTranslations(), "sv");
    createRoot(document.getElementById("root")!).render(
        <StrictMode>
            <TranslatorContext.Provider value={translator}>
                <ComponentLibrary onResetExamples={() => previewStore.setDocument(createDefaultAppDataDocument())} />
            </TranslatorContext.Provider>
        </StrictMode>,
    );
}
