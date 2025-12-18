// Auction timer component for timed auctions
// High cohesion: All timer logic in one component

import { useState, useEffect } from 'react';
import { calculateTimeRemaining } from '@shared/utils';

const AuctionTimer = ({ endTime, onEnd }) => {
  const [timeRemaining, setTimeRemaining] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    if (!endTime) return;

    const updateTimer = () => {
      const remaining = calculateTimeRemaining(endTime);
      setTimeRemaining(remaining);

      if (remaining.days === 0 && remaining.hours === 0 && remaining.minutes === 0 && remaining.seconds === 0) {
        if (!ended) {
          setEnded(true);
          if (onEnd) {
            onEnd();
          }
        }
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [endTime, ended, onEnd]);

  if (ended) {
    return (
      <div style={{ padding: '1rem', backgroundColor: '#ffebee', borderRadius: '4px', textAlign: 'center' }}>
        <strong style={{ color: 'red' }}>Auction Ended</strong>
      </div>
    );
  }

  return (
    <div style={{ padding: '1rem', backgroundColor: '#e3f2fd', borderRadius: '4px', textAlign: 'center' }}>
      <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.5rem' }}>Time Remaining</div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', fontSize: '1.5rem', fontWeight: 'bold' }}>
        {timeRemaining.days > 0 && (
          <div>
            <div>{timeRemaining.days}</div>
            <div style={{ fontSize: '0.7rem', color: '#666' }}>Days</div>
          </div>
        )}
        <div>
          <div>{String(timeRemaining.hours).padStart(2, '0')}</div>
          <div style={{ fontSize: '0.7rem', color: '#666' }}>Hours</div>
        </div>
        <div>
          <div>{String(timeRemaining.minutes).padStart(2, '0')}</div>
          <div style={{ fontSize: '0.7rem', color: '#666' }}>Minutes</div>
        </div>
        <div>
          <div>{String(timeRemaining.seconds).padStart(2, '0')}</div>
          <div style={{ fontSize: '0.7rem', color: '#666' }}>Seconds</div>
        </div>
      </div>
    </div>
  );
};

export default AuctionTimer;


