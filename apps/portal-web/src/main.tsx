import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./i18n/config";
import { SubmitPermit } from "./pages/applicant/SubmitPermit";
import { ReviewQueue } from "./pages/reviewer/ReviewQueue";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/apply" replace />} />
        <Route path="/apply" element={<SubmitPermit />} />
        <Route path="/review" element={<ReviewQueue />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
