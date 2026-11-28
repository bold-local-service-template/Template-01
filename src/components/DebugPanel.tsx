import React, { useState } from 'react';
import type { RejectedField } from '../lib/ohConfig';
import type { SiteConfig } from '../siteConfig';

interface DebugPanelProps {
  lastMessageAt: string | null;
  applied: string[];
  rejected: RejectedField[];
  config: SiteConfig;
}

export const DebugPanel: React.FC<DebugPanelProps> = ({
  lastMessageAt,
  applied,
  rejected,
  config,
}) => {
  const [rawOpen, setRawOpen] = useState(false);

  return (
    <aside
      className="oh-debug-panel"
      aria-label="Open Hours Debug Panel"
    >
      <div className="oh-debug-head">
        <strong>OH Debug</strong>
        <span>{lastMessageAt ? `Last msg: ${lastMessageAt}` : 'No OH_CONFIG yet'}</span>
      </div>

      <div className="oh-debug-row">
        <strong>Applied ({applied.length}):</strong>{' '}
        <span>{applied.length > 0 ? applied.join(', ') : 'none'}</span>
      </div>

      <div className="oh-debug-row">
        <strong>Rejected ({rejected.length}):</strong>{' '}
        {rejected.length > 0 ? (
          <ul className="oh-debug-list">
            {rejected.map((r, i) => (
              <li key={`${r.key}-${i}`}>
                <code>{r.key}</code>: {r.reason}
              </li>
            ))}
          </ul>
        ) : (
          <span>none</span>
        )}
      </div>

      <button
        type="button"
        className="oh-debug-toggle"
        onClick={() => setRawOpen((prev) => !prev)}
      >
        {rawOpen ? 'Hide raw config' : 'Show raw config'}
      </button>

      {rawOpen && (
        <pre className="oh-debug-pre">{JSON.stringify(config, null, 2)}</pre>
      )}
    </aside>
  );
};
