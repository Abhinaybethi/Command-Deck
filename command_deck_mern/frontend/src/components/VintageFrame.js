import React from 'react';

/**
 * VintageFrame — an aged-paper card with deckle-style edges and brass
 * corner ornaments. Wrap any page's main content in this to give it the
 * journal / telegram aesthetic used throughout the app.
 *
 * Props:
 *   title       — large display heading at the top
 *   subtitle    — italic line under the title
 *   ornament    — a glyph shown in the rule (defaults to "❦")
 *   glow        — add a flickering candle halo behind the frame
 *   children    — page content
 *   className   — additional wrapper class
 */
const VintageFrame = ({ title, subtitle, ornament = '❦', glow = false, children, className = '' }) => {
  return (
    <div className={`vintage-frame ${glow ? 'candle-glow' : ''} fade-in-up ${className}`}>
      <span className="vintage-frame__corner tl" aria-hidden="true" />
      <span className="vintage-frame__corner tr" aria-hidden="true" />
      <span className="vintage-frame__corner bl" aria-hidden="true" />
      <span className="vintage-frame__corner br" aria-hidden="true" />

      {title && <h1 className="vintage-frame__title">{title}</h1>}
      {subtitle && <p className="vintage-frame__subtitle">{subtitle}</p>}
      {(title || subtitle) && (
        <div className="vintage-frame__rule" aria-hidden="true">
          <span className="ornament">{ornament}</span>
        </div>
      )}

      {children}
    </div>
  );
};

export default VintageFrame;
