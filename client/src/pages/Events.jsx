import { useEffect, useState } from 'react';
import api from '../api/client';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../hooks/useAuth';

export default function Events() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [bookingError, setBookingError] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  const loadEvents = () => {
    setLoading(true);
    api.get('/events')
      .then((res) => setEvents(res.data.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadEvents(); }, []);

  const filtered = events.filter((e) =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    e.venue.toLowerCase().includes(search.toLowerCase()) ||
    e.eventCode.toLowerCase().includes(search.toLowerCase())
  );

  const openBooking = (event) => {
    setSelectedEvent(event);
    setQuantity(1);
    setBookingError('');
  };

  const submitBooking = async () => {
    setBookingError('');
    setBookingLoading(true);
    try {
      await api.post(`/events/${selectedEvent._id}/book`, { tickets: Number(quantity) });
      setSelectedEvent(null);
      loadEvents();
      alert('Booking confirmed!');
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <Spinner />;
  if (error) return <div className="p-8 text-red-600">{error}</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Upcoming Events</h1>
        <p className="text-sm text-slate-500 mt-1">{filtered.length} events</p>
      </div>

      <input
        type="text"
        placeholder="Search by title, venue, or code..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full mb-6 px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />

      {filtered.length === 0 ? (
        <EmptyState title="No events found" description="Try a different search." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((event) => {
            const isPast = new Date(event.dateTime) <= new Date();
            const soldOut = event.availableSeats === 0;
            return (
              <Card key={event._id} className="p-5 flex flex-col">
                <div className="flex items-start justify-between mb-2">
                  <h2 className="text-lg font-semibold text-slate-900">{event.title}</h2>
                  <p className="text-xs mt-1.5 font-medium text-emerald-700 capitalize ">{event.category}</p>
                  {soldOut && <Badge color="red">Sold out</Badge>}
                  {isPast && !soldOut && <Badge color="slate">Past</Badge>}
                </div>
                <p className="text-xs text-slate-500 mb-1">{event.eventCode}</p>
                <p className="text-sm text-slate-600">{new Date(event.dateTime).toLocaleString()}</p>
                <p className="text-sm text-slate-600">{event.venue}</p>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-lg font-semibold text-slate-900">₹{event.ticketPrice}</p>
                    <p className="text-xs text-slate-500">{event.availableSeats} seats left</p>
                  </div>
                  <Button
                    onClick={() => openBooking(event)}
                    disabled={isPast || soldOut}
                  >
                    {isPast ? 'Ended' : soldOut ? 'Sold out' : 'Book'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {selectedEvent && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Book {selectedEvent.title}</h2>
            <p className="text-xs mt-1.5 font-medium text-emerald-700 capitalize ">{selectedEvent.category}</p>
            {bookingError && <div className="mb-3 p-2 bg-red-50 text-red-700 text-sm rounded">{bookingError}</div>}
            <label className="block text-sm font-medium text-slate-700 mb-1">Number of tickets</label>
            <input
              type="number"
              min="1"
              max={selectedEvent.availableSeats}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm mb-2"
            />
            <p className="text-sm text-slate-600 mb-4">
              Total: ₹{selectedEvent.ticketPrice * Number(quantity || 0)}
            </p>
            <div className="flex gap-2 justify-end">
              <Button variant="secondary" onClick={() => setSelectedEvent(null)}>Cancel</Button>
              <Button onClick={submitBooking} disabled={bookingLoading || !user}>
                {bookingLoading ? 'Booking...' : user ? 'Confirm' : 'Login required'}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}