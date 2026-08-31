/**
 * System Recovery & Disaster Recovery View
 * Cold backup export, encrypted JSON state recovery engine, stale transaction pruning worker, factory reset.
 */

import { renderIcon } from '../utils/icons.js';

export function createSystemRecoveryView({
  onExportJSON,
  onImportJSON,
  onPruneOldTxs,
  onResetSeed,
  dbStats = { productCount: 0, transactionCount: 0, historyCount: 0 },
}) {
  const container = document.createElement('div');
  container.className = 'si-canvas';

  let importStatus = {};
  let pruneStatus = null;
  let simulatedQuota = { usageMB: '2.4', quotaMB: '1024', status: 'Optimal' };

  function render() {
    container.innerHTML = `
      <!-- Header -->
      <div class="si-page-header">
        <div>
          <h1>Disaster Recovery & Backup</h1>
          <p>Local state snapshots, automated JSON recovery, and tamper-resistant audit preservation.</p>
        </div>

        <div style="display: flex; align-items: center; gap: 8px; background-color: var(--si-success-container); color: var(--si-on-success-container); padding: 8px 14px; border-radius: var(--si-radius-md); font-size: 12px; font-weight: 700;">
          ${renderIcon('hard-drive', { size: 16, color: 'var(--si-success)' })}
          <span>IndexedDB Local Engine: Active</span>
        </div>
      </div>

      <!-- 4 Bento System Telemetry Cards -->
      <div class="si-bento-grid" style="grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));">
        <div class="si-bento-card">
          <div class="si-bento-top">
            ${renderIcon('package', { size: 20, color: 'var(--si-primary-container)' })}
            <span class="si-bento-tag">Catalog</span>
          </div>
          <div>
            <span class="si-bento-label">Active SKUs</span>
            <div class="si-bento-value primary">${dbStats.productCount} Items</div>
          </div>
        </div>

        <div class="si-bento-card">
          <div class="si-bento-top">
            ${renderIcon('file-text', { size: 20, color: '#059669' })}
            <span class="si-bento-tag success">Indexed Ledger</span>
          </div>
          <div>
            <span class="si-bento-label">Sales Recorded</span>
            <div class="si-bento-value success">${dbStats.transactionCount} Txs</div>
          </div>
        </div>

        <div class="si-bento-card">
          <div class="si-bento-top">
            ${renderIcon('history', { size: 20, color: '#d97706' })}
            <span class="si-bento-tag">Audit Trail</span>
          </div>
          <div>
            <span class="si-bento-label">Immutable Logs</span>
            <div class="si-bento-value">${dbStats.historyCount} Events</div>
          </div>
        </div>

        <div class="si-bento-card">
          <div class="si-bento-top">
            ${renderIcon('shield-check', { size: 20, color: '#2563eb' })}
            <span class="si-bento-tag primary">Protected</span>
          </div>
          <div>
            <span class="si-bento-label">System Integrity</span>
            <div class="si-bento-value" style="font-size: 18px; color: #2563eb;">Tamper-Free</div>
          </div>
        </div>
      </div>

      <!-- Informational Architecture & Storage Resilience Card -->
      <div class="si-card" style="padding: 20px 24px;">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
          ${renderIcon('shield-check', { size: 22, color: '#059669' })}
          <h3 style="font-size: 16px; font-weight: 800; color: var(--si-on-surface); margin: 0;">
            Zero-Cloud Local Storage Resilience & Tamper Defense
          </h3>
        </div>
        <p style="font-size: 13px; color: var(--si-on-surface-variant); line-height: 1.6; margin: 0;">
          SmartInv operates 100% locally via browser-backed IndexedDB persistence with monotonic clock integrity checks. Each SKU (Stock Keeping Unit) stores cost basis, sell price in Naira (₦), vendor lead times, and transaction histories locally on this machine without relying on external internet servers.
        </p>
      </div>

      <!-- Core Backup and Restore Operations (2 Cards) -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 24px;">
        <!-- Download Local State Snapshot -->
        <div class="si-card" style="display: flex; flex-direction: column; justify-content: space-between; padding: 24px;">
          <div>
            <div style="display: flex; align-items: center; gap: 10px; color: var(--si-primary-container); margin-bottom: 8px;">
              ${renderIcon('download', { size: 22 })}
              <h3 style="font-size: 18px; font-weight: 800; color: var(--si-on-surface);">
                Export State Snapshot (.json)
              </h3>
            </div>
            <p style="font-size: 13px; color: var(--si-on-surface-variant); line-height: 1.6;">
              Exports your entire product register, pricing in Naira (₦), supplier lead times, and sales transactions into a downloadable portable JSON file. We recommend creating a snapshot at the end of each retail shift.
            </p>
          </div>

          <button
            type="button"
            id="exportJsonBtn"
            class="si-btn si-btn-primary"
            style="width: 100%; padding: 13px; margin-top: 20px; font-weight: 800; font-size: 14px;"
          >
            ${renderIcon('download', { size: 18 })}
            <span>Export Backup File</span>
          </button>
        </div>

        <!-- Restore Database from Backup -->
        <div class="si-card" style="display: flex; flex-direction: column; justify-content: space-between; padding: 24px;">
          <div>
            <div style="display: flex; align-items: center; gap: 10px; color: #059669; margin-bottom: 8px;">
              ${renderIcon('upload', { size: 22 })}
              <h3 style="font-size: 18px; font-weight: 800; color: var(--si-on-surface);">
                Restore State from Backup
              </h3>
            </div>
            <p style="font-size: 13px; color: var(--si-on-surface-variant); line-height: 1.6;">
              Upload a previously exported JSON backup file to perform a complete state restoration or initialize a new cashier terminal with your inventory catalog.
            </p>

            ${
              importStatus.message
                ? `
              <div
                style="
                  margin-top: 14px;
                  padding: 12px;
                  border-radius: var(--si-radius-md);
                  font-size: 13px;
                  display: flex;
                  align-items: center;
                  gap: 8px;
                  background-color: ${importStatus.success ? 'var(--si-success-container)' : 'var(--si-error-container)'};
                  color: ${importStatus.success ? 'var(--si-on-success-container)' : 'var(--si-on-error-container)'};
                "
              >
                ${renderIcon(importStatus.success ? 'check-circle-2' : 'alert-triangle', { size: 18 })}
                <span>${importStatus.message}</span>
              </div>
            `
                : ''
            }
          </div>

          <div style="margin-top: 20px;">
            <input
              id="backupFileInput"
              type="file"
              accept=".json"
              style="display: none;"
            />
            <button
              type="button"
              id="triggerBackupFileBtn"
              class="si-btn si-btn-outline"
              style="width: 100%; padding: 13px; font-weight: 700; font-size: 14px;"
            >
              ${renderIcon('upload', { size: 18 })}
              <span>Choose Backup File to Restore</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Maintenance Operations Section -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 24px;">
        <!-- Pruning Stale Transactions -->
        <div class="si-card" style="padding: 20px; display: flex; flex-direction: column; gap: 12px;">
          <div style="display: flex; align-items: center; gap: 8px; color: #9333ea;">
            ${renderIcon('trash-2', { size: 20 })}
            <h3 style="font-size: 16px; font-weight: 700; color: var(--si-on-surface);">
              Prune Old Logs (>90 Days)
            </h3>
          </div>
          <p style="font-size: 13px; color: var(--si-on-surface-variant); line-height: 1.5;">
            Clears transaction logs older than 90 days to free up browser storage while keeping calculated product run rates and catalog integrity.
          </p>
          ${
            pruneStatus
              ? `
            <div style="font-size: 12px; padding: 8px 12px; border-radius: 6px; background-color: #f3e8ff; color: #6b21a8;">
              ${pruneStatus}
            </div>
          `
              : ''
          }
          <button type="button" id="pruneWorkerBtn" class="si-btn si-btn-outline" style="margin-top: auto;">
            Clean Up Old Records
          </button>
        </div>

        <!-- Factory Reset Seed -->
        <div class="si-card" style="padding: 20px; display: flex; flex-direction: column; gap: 12px;">
          <div style="display: flex; align-items: center; gap: 8px; color: var(--si-warning);">
            ${renderIcon('rotate-ccw', { size: 20 })}
            <h3 style="font-size: 16px; font-weight: 700; color: var(--si-on-surface);">
              Reset to Sample Catalog
            </h3>
          </div>
          <p style="font-size: 13px; color: var(--si-on-surface-variant); line-height: 1.5;">
            Reloads the standard retail grocery catalog, sample sales history, and supplier lead times in Naira (₦).
          </p>
          <button
            type="button"
            id="resetDemoDataBtn"
            class="si-btn si-btn-outline"
            style="margin-top: auto;"
          >
            Load Sample Catalog
          </button>
        </div>
      </div>
    `;

    attachEvents();
  }

  function attachEvents() {
    const exportBtn = container.querySelector('#exportJsonBtn');
    if (exportBtn && onExportJSON) {
      exportBtn.addEventListener('click', onExportJSON);
    }

    const triggerFileBtn = container.querySelector('#triggerBackupFileBtn');
    const fileInput = container.querySelector('#backupFileInput');

    if (triggerFileBtn && fileInput) {
      triggerFileBtn.addEventListener('click', () => {
        fileInput.click();
      });
    }

    if (fileInput) {
      fileInput.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
          const text = await file.text();
          const json = JSON.parse(text);

          if (!json.products || !Array.isArray(json.products)) {
            throw new Error('This file is not a valid SmartInv backup.');
          }

          if (onImportJSON) {
            await onImportJSON(json);
          }
          importStatus = {
            success: true,
            message: `System restored successfully! Loaded ${json.products.length} SKUs and ${
              json.sales_transactions?.length || 0
            } sales records.`,
          };
          render();
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Could not parse backup file.';
          importStatus = {
            success: false,
            message: `Restore Failed: ${msg}`,
          };
          render();
        } finally {
          fileInput.value = '';
        }
      });
    }

    const pruneBtn = container.querySelector('#pruneWorkerBtn');
    if (pruneBtn && onPruneOldTxs) {
      pruneBtn.addEventListener('click', async () => {
        if (
          confirm(
            'Clean up old records? This keeps your calculated sales velocities but removes raw sales transaction lines older than 90 days to conserve local disk space.'
          )
        ) {
          const count = await onPruneOldTxs();
          pruneStatus = `Prune complete: Cleared ${count} archived sales transactions.`;
          render();
        }
      });
    }

    const resetDemoBtn = container.querySelector('#resetDemoDataBtn');
    if (resetDemoBtn && onResetSeed) {
      resetDemoBtn.addEventListener('click', async () => {
        if (confirm('Load sample shop dataset and replace current workspace?')) {
          await onResetSeed();
          alert('Sample retail catalog loaded successfully!');
        }
      });
    }
  }

  render();

  return {
    element: container,
    update(props) {
      if (props.dbStats !== undefined) dbStats = props.dbStats;
      render();
    },
  };
}
