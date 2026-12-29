import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import App from "./App"
import { CursorTrail } from "./components/CursorTrail"
import "./index.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    <CursorTrail />
  </StrictMode>
)

const bootEl = document.getElementById("boot-preloader")
if (bootEl) {
  bootEl.style.pointerEvents = "none"
  bootEl.style.opacity = "0"
  window.setTimeout(() => bootEl.remove(), 280)
}