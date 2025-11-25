import React from 'react';

export default function EmployeeDetail({ emp, onClose }) {
  return (
    <div className="modal">
      <div className="modal-content">
        <button className="close" onClick={onClose}>Back</button>
        <h2>{emp.name} ({emp.id})</h2>
        <p><strong>Age:</strong> {emp.age}</p>
        <p><strong>Class:</strong> {emp.class}</p>
        <p><strong>Subjects:</strong> {emp.subjects.join(', ')}</p>
        <p><strong>Attendance:</strong> {emp.attendance}</p>
        <p><strong>Flagged:</strong> {emp.flagged ? 'Yes' : 'No'}</p>
      </div>
    </div>
  );
}
