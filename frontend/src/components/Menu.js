import React, { useState } from 'react';

export default function Menu({ setView, view }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="header">
      <div className="hamburger" onClick={() => setOpen(!open)}>
        ☰
      </div>
      <nav className="horizontal-menu">
        <button onClick={() => setView('tiles')}>Employees</button>
        <button>Reports</button>
        <button>Settings</button>
      </nav>

      {open && (
        <div className="side-menu">
          <ul>
            <li>Home</li>
            <li>
              People
              <ul className="sub-menu">
                <li onClick={() => setView('tiles')}>Employees</li>
                <li>Contractors</li>
              </ul>
            </li>
            <li>About</li>
          </ul>
        </div>
      )}
    </header>
  );
}
