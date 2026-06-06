import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import './App.css';
import CheckIn from './CheckIn';
import Receptionist from './Receptionist';

const socket = io('http://localhost:5000');

function App() {
  const [currentTicket, setCurrentTicket] = useState(null);
  const [waitingTickets, setWaitingTickets] = useState([]);
  const [time, setTime] = useState(new Date());
  const [view, setView] = useState('display');

  const fetchQueueStatus = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/queue/status');
      const tickets = res.data;
      const called = tickets.find(t => t.status === 'called');
      const waiting = tickets.filter(t => t.status === 'waiting');
      setCurrentTicket(called);
      setWaitingTickets(waiting);
    } catch (err) {
      console.error('Failed to fetch queue:', err);
    }
  };

  useEffect(() => {
    fetchQueueStatus();
    socket.on('queue-updated', () => { fetchQueueStatus(); });
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => { socket.off('queue-updated'); clearInterval(timer); };
  }, []);

  return (
    <div>
      <nav className="nav">
        <button onClick={() => setView('display')} className={view === 'display' ? 'active' : ''}>
          Queue Display
        </button>
        <button onClick={() => setView('checkin')} className={view === 'checkin' ? 'active' : ''}>
          Patient Check-in
        </button>
        <button onClick={() => setView('receptionist')} className={view === 'receptionist' ? 'active' : ''}>
        Receptionist
        </button>
      </nav>

      {view === 'display' && (
        <div className="display">
          <header className="header">
            <h1>🏥 City Clinic</h1>
            <p>{time.toLocaleTimeString()}</p>
          </header>
          <main className="main">
            <div className="now-serving">
              <p className="label">Now Serving</p>
              {currentTicket ? (
                <>
                  <h1 className="ticket-number">{currentTicket.ticket_number}</h1>
                  <span className="status-badge">● Please proceed to counter</span>
                </>
              ) : (
                <p className="no-ticket">- -</p>
              )}
            </div>
            <div className="waiting">
              <h2>Next in Queue</h2>
              {waitingTickets.length === 0 ? (
                <div className="no-waiting">No patients waiting</div>
              ) : (
                waitingTickets.slice(0, 5).map((ticket, index) => (
                  <div key={ticket.id} className="ticket-item">
                    <div>
                      <div className="num">#{ticket.ticket_number}</div>
                      <div className="tag">Position {index + 1}</div>
                    </div>
                    {ticket.priority_type === 'priority' && (
                      <span className="priority-tag">PRIORITY</span>
                    )}
                  </div>
                ))
              )}
            </div>
          </main>
        </div>
      )}

      {view === 'checkin' && <CheckIn />}
      {view === 'receptionist' && <Receptionist />}
    </div>
  );
}

export default App;