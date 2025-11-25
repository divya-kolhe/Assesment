import React, { useState } from "react";

export default function EmployeeTile({ emp, onSelect }) {
  const [open, setOpen] = useState(false);

  const toggleMenu = (e) => {
    e.stopPropagation();
    setOpen((prev) => !prev);
  };

  return (
    <div className="tile" onClick={onSelect}>
      <div>
        <button className="bun" onClick={toggleMenu}>⋮</button>

        {open && (
          <div className="menu-popup">
            <div>Edit</div>
            <div>Flag</div>
            <div>Delete</div>
          </div>
        )}
      </div>

      <h3>{emp.name}</h3>
      <p>Age: {emp.age}</p>
      <p>Class: {emp.class}</p>
      <p>Attendance: {emp.attendance}</p>
    </div>
  );
}
