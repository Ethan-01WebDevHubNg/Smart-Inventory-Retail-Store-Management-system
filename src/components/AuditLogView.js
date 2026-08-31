/**
 * Audit Log View Component (Pure Vanilla JavaScript)
 * Append-only immutable transaction register for audit compliance (SOC 2 Type II / Local IndexedDB).
 */

import { renderIcon } from '../utils/icons.js';

export function createAuditLogView({ history = [] }) {
  const container = document.createElement('div');
  container.className = 'si-canvas';

  let searchTerm = '';
  let filterType = 'ALL';

  function render() {
    const filteredHistory = history.filter((item) => {
      const matchesSearch =
        item.sku_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.notes && item.notes.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.operator && item.operator.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesType = filterType === 'ALL' || item.update_type === filterType;
      return matchesSearch && matchesType;
    });

    const filterButtons = [
      { id: 'ALL', label: 'All Activities' },
      { id: 'SALE', label: 'Sales' },
      { id: 'RESTOCK', label: 'Deliveries' },
      { id: 'MANUAL_EDIT', label: 'Edits' },
      { id: 'PURGE', label: 'Cleanups' },
    ];

    container.innerHTML = `
      <!-- Header -->
      <div class="si-page-header">
        <div>
          <h1>Audit Trail</h1>
          <p>Append-only, immutable transaction register for full traceability.</p>
        </div>

        <div style="display: flex; align-items: center; gap: 8px; background-color: var(--si-success-container); color: var(--si-on-success-container); padding: 8px 14px; border-radius: var(--si-radius-md); fontSize: 12px; font-weight: 700;">
          ${renderIcon('shield-check', { size: 16, color: 'var(--si-success)' })}
          <span>Compliance: Active (SOC 2 Type II / Local IndexedDB)</span>
        </div>
      </div>

      <!-- Filter and Search Bar -->
      <div class="si-card" style="padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px;">
        <div class="si-header-search" style="width: 320px;">
          ${renderIcon('search', { size: 16, color: 'var(--si-outline)' })}
          <input
            type="text"
            id="auditSearchInput"
            placeholder="Search by SKU, operator, or notes..."
            value="${searchTerm}"
          />
          ${
            searchTerm
              ? `
            <button type="button" id="clearAuditSearchBtn" style="color: var(--si-outline);">
              ${renderIcon('x', { size: 14 })}
            </button>
          `
              : ''
          }
        </div>

        <div style="display: flex; align-items: center; gap: 8px; overflow-x: auto;">
          <span style="font-size: 12px; font-weight: 700; color: var(--si-on-surface-variant); white-space: nowrap;">
            Filter:
          </span>
          ${filterButtons
            .map((type) => {
              const isSelected = filterType === type.id;
              return `
              <button
                type="button"
                data-type="${type.id}"
                class="si-audit-filter-btn"
                style="
                  padding: 6px 12px;
                  border-radius: var(--si-radius-sm);
                  font-size: 12px;
                  font-weight: 700;
                  white-space: nowrap;
                  background-color: ${isSelected ? 'var(--si-primary-container)' : 'var(--si-surface-low)'};
                  color: ${isSelected ? '#ffffff' : 'var(--si-on-surface-variant)'};
                  border: 1px solid ${isSelected ? 'var(--si-primary-container)' : 'var(--si-outline-variant)'};
                "
              >
                ${type.label}
              </button>
            `;
            })
            .join('')}
        </div>
      </div>

      <!-- History Table -->
      <div class="si-card">
        <div class="si-table-container">
          <table class="si-table">
            <thead>
              <tr>
                <th>Log ID</th>
                <th>Timestamp</th>
                <th>Item Code (SKU)</th>
                <th>Activity Event</th>
                <th style="text-align: right;">Stock Delta</th>
                <th>Operator</th>
                <th>Details & Notes</th>
              </tr>
            </thead>
            <tbody>
              ${
                filteredHistory.length === 0
                  ? `
                <tr>
                  <td colspan="7" style="padding: 40px 20px; text-align: center; color: var(--si-on-surface-variant);">
                    No audit records matching this search criteria.
                  </td>
                </tr>
              `
                  : filteredHistory
                      .map((item, idx) => {
                        let eventBadge = '';
                        if (item.update_type === 'SALE') {
                          eventBadge = `<span class="si-badge si-badge-critical">${renderIcon('arrow-down-right', { size: 13 })} Sale</span>`;
                        } else if (item.update_type === 'RESTOCK') {
                          eventBadge = `<span class="si-badge si-badge-healthy">${renderIcon('arrow-up-right', { size: 13 })} Delivery</span>`;
                        } else if (item.update_type === 'MANUAL_EDIT') {
                          eventBadge = `<span class="si-badge si-badge-low">${renderIcon('edit-3', { size: 13 })} Edit</span>`;
                        } else if (item.update_type === 'PURGE') {
                          eventBadge = `<span class="si-badge si-badge-neutral">${renderIcon('trash-2', { size: 13 })} Purged</span>`;
                        }

                        const deltaColor =
                          item.quantity_changed > 0
                            ? 'var(--si-success)'
                            : item.quantity_changed < 0
                            ? 'var(--si-error)'
                            : 'var(--si-on-surface-variant)';

                        const deltaStr =
                          item.quantity_changed > 0 ? `+${item.quantity_changed}` : item.quantity_changed;

                        return `
                        <tr>
                          <td style="font-family: var(--si-font-mono); font-size: 12px; color: var(--si-on-surface-variant);">
                            #${item.history_id || idx + 1}
                          </td>
                          <td style="font-size: 13px; color: var(--si-on-surface-variant);">
                            ${new Date(item.log_timestamp).toLocaleString()}
                          </td>
                          <td style="font-family: var(--si-font-mono); font-weight: 700; font-size: 13px;">
                            ${item.sku_code}
                          </td>
                          <td>
                            ${eventBadge}
                          </td>
                          <td
                            style="
                              text-align: right;
                              font-family: var(--si-font-data);
                              font-weight: 800;
                              font-size: 14px;
                              color: ${deltaColor};
                            "
                          >
                            ${deltaStr}
                          </td>
                          <td style="font-size: 13px; font-weight: 600;">${item.operator || 'system'}</td>
                          <td style="font-size: 13px; color: var(--si-on-surface-variant); max-width: 280px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                            ${item.notes || ''}
                          </td>
                        </tr>
                      `;
                      })
                      .join('')
              }
            </tbody>
          </table>
        </div>
      </div>
    `;

    attachEvents();
  }

  function attachEvents() {
    const searchInput = container.querySelector('#auditSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchTerm = e.target.value;
        render();
        const input = container.querySelector('#auditSearchInput');
        if (input) {
          input.focus();
          input.setSelectionRange(input.value.length, input.value.length);
        }
      });
    }

    const clearBtn = container.querySelector('#clearAuditSearchBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        searchTerm = '';
        render();
      });
    }

    container.querySelectorAll('.si-audit-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-type');
        if (type) {
          filterType = type;
          render();
        }
      });
    });
  }

  render();

  return {
    element: container,
    update(props) {
      if (props.history !== undefined) history = props.history;
      render();
    },
  };
}
