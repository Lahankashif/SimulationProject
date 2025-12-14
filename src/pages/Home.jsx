import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../css/home.css'


export default function Home() {
  const navigate = useNavigate();

  return (
      <>
      <div className="container">
          <h1>Simulation and Queuing Calculator</h1>
          <h4>Group Members:</h4>
          <ul className="member-list">
              <li><p>Lahan Kashif (B22110006070)</p></li>
              <li><p>Rahima Baig (B22110006132)</p></li>
              <li><p>Chandni Bai (B22110006036)</p></li>
              <li><p>Urooj Sajid (B22110006173)</p></li>
              <li><p>Aqsa Touseef (B22110006023)</p></li>
          </ul>
          <h3>Submitted to: Dr Shaista Rais</h3>
          <div>
              <button onClick={() => navigate('/queue')}>Queuing calculator</button>
              <button onClick={() => navigate('/simulation')}>Simulator</button>
          </div>
      </div>
      </>
  );
}
