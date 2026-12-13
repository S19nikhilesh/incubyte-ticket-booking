import { useEffect, useState } from 'react';
import api from '../api/client';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import Spinner from '../components/Spinner';

export default function Admin() {
  const [form, setForm] = useState({
    title: '', eventCode: '', description: '', dateTime: '', venue: '', ticketPrice: '', totalSeats: '',
  });
  const [message, setMessage] = useState('');
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seatModal, setSeatModal] = useState(null);
  const [seatAmount, setSeatAmount] = useState(1);

  const loadEvents = () => {
    setLoading(true);
    api.get('/events')
      .then((res) => setEvents(res.data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadEvents(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await api.post('/events', {
        ...form,
        ticketPrice: Number(form.ticketPrice),
        totalSeats: Number(form.totalSeats),
      });
      setMessage('Event created');
      setForm({ title: '', eventCode: '', description: '', dateTime: '', venue: '', ticketPrice: '', totalSeats: '' });
      loadEvents();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleAddSeats = async () => {
    try {
      await api.patch(`/events/${seatModal._id}/add-seats`, { seats: Number(seatAmount) });
      setSeatModal(null);
      loadEvents();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this event?')) return;
    try {
      await api.delete(`/events/${id}`);
      loadEvents();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <Card className="p-6">
        <h1 className="text-xl font-semibold mb-4">Create Event</h1>
        {message && <div className="mb-3 p-2 bg-slate-100 text-sm rounded">{message}</div>}
        <form onSubmit={handleCreate} className="space-y-3">
          <Input label="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Input label="Event Code" required value={form.eventCode} onChange={(e) => setForm({ ...form, eventCode: e.target.value })} />
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input label="Date & Time" type="datetime-local" required value={form.dateTime} onChange={(e) => setForm({ ...form, dateTime: e.target.value })} />
          <Input label="Venue" required value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} />
          <Input label="Category" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="concert, conference, sports, theatre" />
          <Input label="Ticket Price" type="number" min="0" required value={form.ticketPrice} onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })} />
          <Input label="Total Seats" type="number" min="0" required value={form.totalSeats} onChange={(e) => setForm({ ...form, totalSeats: e.target.value })} />
          <Button type="submit">Create Event</Button>
        </form>
      </Card>

      <div>
        <h2 className="text-xl font-semibold mb-4">Manage Events</h2>
        <div className="space-y-2">
          {events.map((e) => (
            <Card key={e._id} className="p-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-900">{e.title}</p>
                <p className="text-xs text-slate-500">{e.eventCode} · {e.availableSeats} seats left</p>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => { setSeatModal(e); setSeatAmount(1); }}>Add Seats</Button>
                <Button variant="danger" onClick={() => handleDelete(e._id)}>Delete</Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {seatModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <Card className="p-6 w-full max-w-sm">
            <h3 className="font-semibold mb-3">Add seats to {seatModal.title}</h3>
            <input
              type="number"
              min="1"
              value={seatAmount}
              onChange={(e) => setSeatAmount(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm mb-4"
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setSeatModal(null)}>Cancel</Button>
              <Button onClick={handleAddSeats}>Add</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}