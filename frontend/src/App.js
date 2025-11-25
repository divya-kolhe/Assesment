import React, { useState } from "react";
import Menu from "./components/Menu";
import EmployeeGrid from "./components/EmployeeGrid";
import Login from "./components/Login";
import "./styles.css";

export default function App() {
  const [view, setView] = useState("tiles");
  const token = localStorage.getItem("token");

  if (!token) {
    return <Login onSuccess={() => window.location.reload()} />;
  }

  return (
    <div>
      <Menu setView={setView} view={view} />

      <main>
        <div className="toolbar">
          <button onClick={() => setView("tiles")}>Tile View</button>
          <button onClick={() => setView("grid")}>Grid View</button>
        </div>

        <EmployeeGrid view={view} />
      </main>
    </div>
  );
}
