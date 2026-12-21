import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import App from "./App"
import "./index.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
)

const bootEl = document.getElementById("boot-preloader")
if (bootEl) {
  bootEl.style.pointerEvents = "none"
  bootEl.style.opacity = "0"
  window.setTimeout(() => bootEl.remove(), 280)
}