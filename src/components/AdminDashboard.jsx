import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null); // Tracks which event is being edited
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // 1. Fetch all events to display them in the admin dashboard
  const fetchEvents = async () => {
    const { data, error } = async await supabase
      .from('events')
      .select('*')
      .order('date', { ascending: true });

    if (error) {
      console.error('Error fetching events:', error);
    } else {
      setEvents(data || []);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // 2. Handle Insert (Create) or Update (Edit)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (editingId) {
      // Logic to UPDATE an existing event
      const { error } = async await supabase
        .from('events')
        .update({ title, date, description })
        .eq('id', editingId);

      if (error) {
        setMessage(`Error updating event: ${error.message}`);
      } else {
        setMessage('Event updated successfully!');
        clearForm();
        fetchEvents();
      }
    } else {
      // Logic to INSERT a new event
      const { error } = async await supabase
        .from('events')
        .insert([{ title, date, description }]);

      if (error) {
        setMessage(`Error creating event: ${error.message}`);
      } else {
        setMessage('Event created successfully!');
        clearForm();
        fetchEvents();
      }
    }
    setLoading(false);
  };

  // 3. Logic to DELETE an event
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to remove this event?')) {
      const { error } = async await supabase
        .from('events')
        .delete()
        .eq('id', id);

      if (error) {
        alert(`Error deleting event: ${error.message}`);
      } else {
        fetchEvents();
      }
    }
  };

  // 4. Populate form fields for editing
  const startEdit = (event) => {
    setEditingId(event.id);
    setTitle(event.title);
    setDate(event.date);
    setDescription(event.description || '');
  };

  // 5. Clear form and cancel edit state
  const clearForm = () => {
    setEditingId(null);
    setTitle('');
    setDate('');
    setDescription('');
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h2>{editingId ? '✍️ Edit Event' : '📅 Create New Event'}</h2>
      
      {message && <p style={{ fontWeight: 'bold', color: message.includes('Error') ? 'red' : 'green' }}>{message}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '40px' }}>
        <input 
          type="text" 
          placeholder="Event Title" 
          value={title} 
          onChange={(e) => setTitle(e.target.value)} 
          required 
          style={{ padding: '8px' }}
        />
        <input 
          type="date" 
          value={date} 
          onChange={(e) => setDate(e.target.value)} 
          required 
          style={{ padding: '8px' }}
        />
        <textarea 
          placeholder="Event Description" 
          value={description} 
          onChange={(e) => setDescription(e.target.value)} 
          style={{ padding: '8px', minHeight: '100px' }}
        />
        <div style={{ display: 'flex', gap: '10px' }}>
          <button type="submit" disabled={loading} style={{ padding: '10px', background: '#007bff', color: 'white', border: 'none', cursor: 'pointer', flex: 1 }}>
            {loading ? 'Saving...' : editingId ? 'Update Event' : 'Add Event'}
          </button>
          {editingId && (
            <button type="button" onClick={clearForm} style={{ padding: '10px', background: '#6c757d', color: 'white', border: 'none', cursor: 'pointer' }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <h2>📋 Existing Events Management</h2>
      {events.length === 0 ? (
        <p>No upcoming events found.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {events.map((event) => (
            <li key={event.id} style={{ border: '1px solid #ddd', padding: '15px', marginBottom: '10px', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>{event.title}</strong> — <small>{event.date}</small>
                <p style={{ margin: '5px 0 0 0', color: '#666' }}>{event.description}</p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => startEdit(event)} style={{ padding: '5px 10px', background: '#ffc107', color: 'black', border: 'none', cursor: 'pointer', borderRadius: '3px' }}>
                  Edit
                </button>
                <button onClick={() => handleDelete(event.id)} style={{ padding: '5px 10px', background: '#dc3545', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '3px' }}>
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
