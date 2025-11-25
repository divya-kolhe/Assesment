import React, { useEffect, useState } from 'react';
import { gql, useQuery } from '@apollo/client';
import EmployeeTile from './EmployeeTile';
import EmployeeDetail from './EmployeeDetail';

const EMPLOYEES_QUERY = gql`
  query Employees($page: Int, $limit: Int) {
    employees(page: $page, limit: $limit) {
      items {
        id name age class subjects attendance flagged
      }
      total
      page
    }
  }
`;

export default function EmployeeGrid({ view, authToggle }) {
  const [page, setPage] = useState(1);
  const { data, loading, error, refetch } = useQuery(EMPLOYEES_QUERY, { variables: { page, limit: 12 }});
  useEffect(() => {
    if (typeof refetch === 'function') refetch();
  }, [authToggle, refetch]);
  
  const [selected, setSelected] = useState(null);

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">Error: {error.message}</div>;

  const items = data?.employees?.items || [];

  return (
    <div className="employee-area">
      {view === 'grid' ? (
        <table className="grid-table">
          <thead>
            <tr>
              <th>ID</th><th>Name</th><th>Age</th><th>Class</th><th>Subjects</th><th>Attendance</th><th>Flagged</th>
            </tr>
          </thead>
          <tbody>
            {items.map(emp => (
              <tr key={emp.id} onClick={() => setSelected(emp)}>
                <td>{emp.id}</td>
                <td>{emp.name}</td>
                <td>{emp.age}</td>
                <td>{emp.class}</td>
                <td>{emp.subjects.join(', ')}</td>
                <td>{emp.attendance}</td>
                <td>{emp.flagged ? '⚑' : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="tiles">
          {items.map(emp => (
            <EmployeeTile key={emp.id} emp={emp} onSelect={() => setSelected(emp)} />
          ))}
        </div>
      )}

      <div className="pagination">
        <button onClick={() => setPage(Math.max(1, page-1))}>Prev</button>
        <span>Page {page}</span>
        <button onClick={() => setPage(page+1)}>Next</button>
      </div>

      {selected && <EmployeeDetail emp={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
