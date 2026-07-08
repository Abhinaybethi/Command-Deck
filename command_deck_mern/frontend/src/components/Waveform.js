import React from 'react';

/**
 * Waveform — a 12-bar animated equalizer. Pass `active` to make it pulse.
 * Purely decorative; no audio is actually read.
 */
const Waveform = ({ active = false, bars = 12 }) => {
  return (
    <div
      className={`waveform ${active ? 'waveform--active' : ''}`}
      aria-hidden="true"
    >
      {Array.from({ length: bars }).map((_, i) => (
        <span key={i} className="waveform__bar" style={{ animationDelay: `${-0.85 + i * 0.075}s` }} />
      ))}
    </div>
  );
};

export default Waveform;
