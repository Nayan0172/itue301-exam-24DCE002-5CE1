import { useCallback, useEffect, useState } from 'react';
import ParcelCard from '../components/ParcelCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { cancelParcel, extractList, getParcels } from '../services/api.js';

function parcelListFromResponse(payload) {
  return extractList(payload?.data ?? payload, 'parcels');
}

export default function MyParcelsPage() {
  const { token } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState('');

  const loadParcels = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await getParcels(token);
      setParcels(parcelListFromResponse(response));
    } catch (requestError) {
      setError(requestError.message || 'Could not load your parcels.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadParcels();
  }, [loadParcels]);

  async function handleCancel(trackingId) {
    setCancellingId(trackingId);
    setError('');
    try {
      await cancelParcel(trackingId, token);
      await loadParcels();
    } catch (requestError) {
      setError(requestError.message || 'Could not cancel this parcel.');
    } finally {
      setCancellingId('');
    }
  }

  return (
    <section>
      <div className="page-heading heading-row">
        <div>
          <span className="section-kicker">Your shipments</span>
          <h1>My parcels</h1>
          <p className="muted">Track your bookings and check their latest status.</p>
        </div>
        {!loading && <span className="count-chip">{parcels.length} {parcels.length === 1 ? 'parcel' : 'parcels'}</span>}
      </div>
      {error && <p className="message message-error" role="alert">{error}</p>}
      {loading ? (
        <p className="notice">Loading your parcels…</p>
      ) : parcels.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">↗</span>
          <h2>No parcels yet</h2>
          <p className="muted">Your bookings will appear here once you book a parcel.</p>
        </div>
      ) : (
        <div className="parcel-grid">
          {parcels.map((parcel) => (
            <div className="parcel-wrapper" key={parcel.trackingId}>
              {cancellingId === parcel.trackingId && <span className="cancel-progress">Cancelling…</span>}
              <ParcelCard
                charge={parcel.charge}
                destinationCity={parcel.destinationCity}
                onCancel={handleCancel}
                serviceType={parcel.serviceType}
                status={parcel.status}
                trackingId={parcel.trackingId}
                weightKg={parcel.weightKg}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
