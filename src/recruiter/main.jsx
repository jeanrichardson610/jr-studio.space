import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Recruiter from "./Recruiter";
import "./recruiter.css";

createRoot(document.getElementById("root")).render(<StrictMode><Recruiter /></StrictMode>);
