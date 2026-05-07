import React, { Suspense } from "react";
import ReactDOM from "react-dom/client";
import { Toaster } from "react-hot-toast";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import "./styles/index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<div className="center-screen">Loading Charan's OpenSpace...</div>}>
          <App />
          <Toaster position="top-right" toastOptions={{ className: "toast" }} />
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
