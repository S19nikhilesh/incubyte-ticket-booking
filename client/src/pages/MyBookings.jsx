import { useEffect, useState } from 'react';
import api from '../api/client';
import Card from '../components/Card';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBookings = () => {
    setLoading(true);
    api.get('/bookings/my')
      .then((res) => setBookings(res.data.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadBookings(); }, []);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    try {
      await api.patch(`/bookings/${id}/cancel`);
      loadBookings();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <Spinner />;
  if (error) return <div className="p-8 text-red-600">{error}</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold text-slate-900 mb-6">My Bookings</h1>
      {bookings.length === 0 ? (
        <EmptyState title="No bookings yet" description="Browse events to book tickets." />
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => {
            const isPast = b.eventId?.dateTime && new Date(b.eventId.dateTime) <= new Date();
            const cancellable = b.status === 'confirmed' && !isPast;
            return (
              <Card key={b._id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-base font-semibold text-slate-900">{b.eventId?.title || 'Event'}</h2>
                    <Badge color={b.status === 'confirmed' ? 'green' : 'red'}>{b.status}</Badge>
                  </div>
                  <p className="text-sm text-slate-600">
                    {b.numberOfTickets} ticket(s) · ₹{b.totalPrice}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Booked {new Date(b.bookingDateTime).toLocaleString()}
                  </p>
                </div>
                {cancellable && (
                  <Button variant="danger" onClick={() => handleCancel(b._id)}>Cancel</Button>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}