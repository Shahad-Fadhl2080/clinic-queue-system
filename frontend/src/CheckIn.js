import { useState } from 'react';
import axios from 'axios';

function CheckIn() {
  // Form state
  const [fullName, setFullName] = useState('');
  const [icNumber, setIcNumber] = useState('');
  const [phone, setPhone] = useState('');

  // UI state
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Handle check-in
  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError('');

      // Create patient
      const patientResponse = await axios.post(
        'http://localhost:5000/api/queue/patients',
        {
          fullName,
          icNumber,
          phone
        }
      );

      const patient = patientResponse.data;

      // Create queue ticket
      const ticketResponse = await axios.post(
        'http://localhost:5000/api/queue/checkin',
        {
          patientId: patient.id,
          priorityType: 'normal'
        }
      );

      setTicket(ticketResponse.data);

    } catch (err) {
      console.error(err);
      setError('Failed to check in patient');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkin-page">
      {ticket ? (
        <div className="ticket-card">
          <h1>Your Ticket Number</h1>

          <div className="big-number">
            {ticket.ticket_number}
          </div>

          <p>Please wait to be called</p>
        </div>
      ) : (
        <div className="checkin-form">
          <h1>Patient Check-in</h1>

          {error && (
            <p className="error">
              {error}
            </p>
          )}

          <input
            type="text"
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />

          <input
            type="text"
            placeholder="IC Number"
            value={icNumber}
            onChange={(e) => setIcNumber(e.target.value)}
          />

          <input
            type="text"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <button
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Checking In...' : 'Check In'}
          </button>
        </div>
      )}
    </div>
  );
}

export default CheckIn;