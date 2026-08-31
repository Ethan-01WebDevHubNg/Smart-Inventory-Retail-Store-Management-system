/**
 * Mobile System Footer
 * Offline indicator, ledger integrity status, and sync metadata.
 */

import { renderIcon } from '../utils/icons.js';

export function createMobileFooter({ clockAnomaly = false, lastBackupTime = null }) {
  const container = document.createElement('footer');
  container.className = 'si-mobile-footer';

  function render() {
    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 6px; align-items: center; text-align: center;">
        <div style="display: flex; align-items: center; justify-content: center; gap: 8px; font-weight: 600; font-size: 11px; color: var(--si-on-surface-variant);">
          <span style="display: flex; align-items: center; gap: 3px; color: #059669;">
            ${renderIcon('shield-check', { size: 13 })} Offline Ready
          </span>
          <span>•</span>
          <span>IndexedDB V1</span>
          <span>•</span>
          ${
            clockAnomaly
              ? `<span style="color: var(--si-error); font-weight: 700; display: flex; align-items: center; gap: 3px;">
                  ${renderIcon('alert-triangle', { size: 12 })} Clock Error
                </span>`
              : `<span style="color: var(--si-on-surface-variant); display: flex; align-items: center; gap: 3px;">
                  ${renderIcon('clock', { size: 12 })} Clock Synced
                </span>`
          }
        </div>
        <div style="font-size: 10px; color: var(--si-outline);">
          SmartInv Enterprise Retail Terminal • Fully Offline Architecture
        </div>
      </div>
    `;
  }

  render();

  return {
    element: container,
    update(props) {
      if (props.clockAnomaly !== undefined) clockAnomaly = props.clockAnomaly;
      if (props.lastBackupTime !== undefined) lastBackupTime = props.lastBackupTime;
      render();
    },
  };
}
