import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dateLabel, setDateLabel] = useState(''); // Maps to date_label
  const [eventDate, setEventDate] = useState(''); // Maps to event_date
  const [visualIcon, setVisualIcon] = useState('Calendario'); // Maps to visual_icon
  const [status, setStatus] = useState('Publicado (Visible en la Web)'); // Maps to status
  
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // 1. Fetch current database events
  const fetchEvents = async () => {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .order('event_date', { ascending: true });

    if (error) {
      console.error('Error fetching events:', error);
    } else {
      setEvents(data || []);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // 2. Insert or Update logic mapping to your keys
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const payload = {
      title,
      description,
      date_label: dateLabel,
      event_date: eventDate,
      visual_icon: visualIcon,
      status: status
    };

    if (editingId) {
      const { error } = await supabase
        .from('events')
        .update(payload)
        .eq('id', editingId);

      if (error) {
        setMessage(`Error updating event: ${error.message}`);
      } else {
        setMessage('¡Evento actualizado con éxito!');
        clearForm();
        fetchEvents();
      }
    } else {
      const { error } = await supabase
        .from('events')
        .insert([payload]);

      if (error) {
        setMessage(`Error creating event: ${error.message}`);
      } else {
        setMessage('¡Evento creado con éxito!');
        clearForm();
        fetchEvents();
      }
    }
    setLoading(false);
  };

  // 3. Delete logic
  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este evento?')) {
      const { error } = await supabase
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

  // 4. Fill form inputs when clicking Edit
  const startEdit = (event) => {
    setEditingId(event.id);
    setTitle(event.title || '');
    setDescription(event.description || '');
    setDateLabel(event.date_label || '');
    setEventDate(event.event_date || '');
    setVisualIcon(event.visual_icon || 'Calendario');
    setStatus(event.status || 'Publicado (Visible en la Web)');
  };

  const clearForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setDateLabel('');
    setEventDate('');
    setVisualIcon('Calendario');
    setStatus('Publicado (Visible en la Web)');
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Panel de Administración — Iglesia KABOD</h2>
      </div>

      {message && (
        <p style={{ fontWeight: 'bold', padding: '10px', borderRadius: '4px', background: message.includes('Error') ? '#f8d7da' : '#d4edda', color: message.includes('Error') ? '#721c24' : '#155724' }}>
          {message}
        </p>
      )}

      {/* Form matching your structural design fields */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px', background: '#f9f9f9', padding: '20px', borderRadius: '6px', border: '1px solid #eee', marginBottom: '40px' }}>
        <h3>{editingId ? '✍️ Editar Evento Seleccionado' : '➕ Crear Nuevo Evento'}</h3>
        
        <label><strong>Título del Evento:</strong></label>
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required style={{ padding: '8px' }} />

        <label><strong>Descripción:</strong></label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} style={{ padding: '8px', minHeight: '80px' }} />

        <label><strong>Texto de Horario/Día (date_label):</strong></label>
        <input type="text" placeholder="Ej: Domingos — 10:00 AM" value={dateLabel} onChange={(e) => setDateLabel(e.target.value)} required style={{ padding: '8px' }} />

        <label><strong>Fecha en Calendario (event_date):</strong></label>
        <input type="datetime-local" value={eventDate} onChange={(e) => setEventDate(e.target.value)} required style={{ padding: '8px' }} />

        <div style={{ display: 'flex', gap: '15px' }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <label><strong>Icono Visual:</strong></label>
            <select value={visualIcon} onChange={(e) => setVisualIcon(e.target.value)} style={{ padding: '8px' }}>
              <option value="Calendario">Calendario</option>
              <option value="Fuego">Bautizados en Fuego</option>
              <option value="Musica">Música / Alabanza</option>
            </select>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <label><strong>Estado:</strong></label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ padding: '8px' }}>
              <option value="Publicado (Visible en la Web)">Publicado (Visible en la Web)</option>
              <option value="Borrador">Borrador (Oculto)</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
          <button type="submit" disabled={loading} style={{ padding: '12px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', flex: 1, fontWeight: 'bold' }}>
            {loading ? 'Guardando...' : editingId ? 'Actualizar Cambios del Evento' : 'Guardar y Publicar Evento'}
          </button>
          {editingId && (
            <button type="button" onClick={clearForm} style={{ padding: '12px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      {/* Interactive Control Panel List */}
      <h3>📋 Listado y Gestión de Eventos Activos</h3>
      {events.length === 0 ? (
        <p>No hay eventos registrados en la base de datos.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {events.map((ev) => (
            <div key={ev.id} style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white' }}>
              <div>
                <strong style={{ fontSize: '1.1em' }}>{ev.title}</strong> 
                <div style={{ fontSize: '0.9em', color: '#555', margin: '4px 0' }}>🕒 {ev.date_label} | 📅 {new Date(ev.event_date).toLocaleDateString()}</div>
                <p style={{ margin: '4px 0 0 0', color: '#777', fontSize: '0.95em' }}>{ev.description}</p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => startEdit(ev)} style={{ padding: '6px 12px', background: '#ffc107', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Editar
                </button>
                <button onClick={() => handleDelete(ev.id)} style={{ padding: '6px 12px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
