import { useState, useEffect } from 'react';
import axios from 'axios';

function Receptionist() {
    const [token, setToken] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [queue, setQueue] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    const handleLogin = async () => {
        try {
            setLoading(true);
            setError('');
            const response = await axios.post(
                'http://localhost:5000/api/auth/login',
                { email, password }
            );
            setToken(response.data.token);
            setIsLoggedIn(true);
        } catch (err) {
            console.error(err);
            setError('Invalid email or password');
        } finally {
            setLoading(false);
        }
    };

    const fetchQueue = async () => {
        try {
            const response = await axios.get(
                'http://localhost:5000/api/queue/status'
            );
            setQueue(response.data);
        } catch (err) {
            console.error(err);
            setError('Failed to load queue');
        }
    };

    const handleCallNext = async () => {
        try {
            await axios.post(
                'http://localhost:5000/api/queue/call-next',
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            await fetchQueue();
        } catch (err) {
            console.error(err);
            setError('Failed to call next patient');
        }
    };

    useEffect(() => {
        if (isLoggedIn) {
            fetchQueue();
        }
    }, [isLoggedIn]);

    if (!isLoggedIn) {
        return (
            <div className="checkin-page">
                <div className="checkin-form">
                    <h1>Receptionist Login</h1>
                    {error && <p className="error">{error}</p>}
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <button onClick={handleLogin} disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="receptionist-dashboard">
            <div className="dashboard-header">
                <h1>Reception Dashboard</h1>
                <button onClick={handleCallNext} className="call-next-btn">
                    📢 Call Next Patient
                </button>
            </div>
            {error && <p className="error">{error}</p>}
            <h2>Current Queue</h2>
            {queue.length === 0 ? (
                <p className="no-waiting">No patients in queue</p>
            ) : (
                <div className="queue-list">
                    {queue.map((ticket) => (
                        <div key={ticket.id} className={`queue-card status-${ticket.status}`}>
                            <h3>Ticket #{ticket.ticket_number}</h3>
                            <p><strong>Status:</strong> {ticket.status}</p>
                            <p><strong>Priority:</strong> {ticket.priority_type}</p>
                            <p><strong>Issued:</strong> {new Date(ticket.issued_at).toLocaleTimeString()}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Receptionist;