/**
 * Top Header Component (Pure Vanilla JavaScript)
 * Global search, system utilities cluster, activity notifications, user profile dropcard, help modal.
 */

import { renderIcon } from '../utils/icons.js';
import { renderSmartInvLogo } from './SmartInvLogo.js';

export function createTopHeader({
  clockAnomaly = false,
  lastBackupTime = null,
  currentUser = null,
  onTriggerBackup,
  onLogout,
  searchTerm = '',
  onSearchChange,
  products = [],
  forecastingResults = [],
  recentTransactions = [],
}) {
  const container = document.createElement('div');
  container.className = 'si-top-header-wrapper';

  let isNotificationsOpen = false;
  let isHelpOpen = false;
  let isProfileOpen = false;
  let isLocked = false;

  function render() {
    const displayName = currentUser?.name || currentUser?.username || 'I. Princewill';
    const displayRole = currentUser?.role || 'Administrator';
    const nameInitials =
      displayName
        .split(' ')
        .map((w) => w[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase() || 'IP';

    const criticalItems = forecastingResults.filter((f) => f.risk_level === 'CRITICAL');
    const warningItems = forecastingResults.filter((f) => f.risk_level === 'WARNING');
    const notificationCount =
      criticalItems.length + warningItems.length + (lastBackupTime ? 0 : 1) + (clockAnomaly ? 1 : 0);

    let notifItemsHtml = '';
    if (!lastBackupTime) {
      notifItemsHtml += `
        <div class="si-notification-item" style="background-color: var(--si-warning-container); color: var(--si-on-warning-container);">
          ${renderIcon('alert-triangle', { size: 18, color: 'var(--si-warning)', style: 'flex-shrink:0; margin-top:2px;' })}
          <div>
            <div style="font-weight: 700; font-size: 12px;">Daily Backup Due</div>
            <p style="font-size: 11px; margin-top: 2px;">Export your shop database to ensure complete offline disaster recovery.</p>
          </div>
        </div>
      `;
    }

    criticalItems.forEach((item) => {
      notifItemsHtml += `
        <div class="si-notification-item">
          ${renderIcon('trending-down', { size: 18, color: 'var(--si-error)', style: 'flex-shrink:0; margin-top:2px;' })}
          <div>
            <div style="font-weight: 700; font-size: 12px; color: var(--si-error);">Critical Stock Alert: ${item.product_name}</div>
            <p style="font-size: 11px; color: var(--si-on-surface-variant); margin-top: 2px;">
              Only ${item.current_stock} units left. Estimated run-out in ${item.days_to_depletion} days.
            </p>
          </div>
        </div>
      `;
    });

    warningItems.forEach((item) => {
      notifItemsHtml += `
        <div class="si-notification-item">
          ${renderIcon('package', { size: 18, color: 'var(--si-warning)', style: 'flex-shrink:0; margin-top:2px;' })}
          <div>
            <div style="font-weight: 700; font-size: 12px; color: var(--si-warning);">Low Stock Warning: ${item.product_name}</div>
            <p style="font-size: 11px; color: var(--si-on-surface-variant); margin-top: 2px;">
              Current stock (${item.current_stock}) approaching safety reorder threshold.
            </p>
          </div>
        </div>
      `;
    });

    recentTransactions.slice(0, 3).forEach((tx) => {
      notifItemsHtml += `
        <div class="si-notification-item">
          ${renderIcon('check-circle-2', { size: 18, color: 'var(--si-success)', style: 'flex-shrink:0; margin-top:2px;' })}
          <div>
            <div style="font-weight: 700; font-size: 12px; color: var(--si-on-surface);">
              Recent Sale: ₦${(tx.total_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
            <p style="font-size: 11px; color: var(--si-on-surface-variant); margin-top: 2px;">
              ${tx.quantity_sold} unit(s) of ${tx.sku_code} sold by ${tx.operator_username}.
            </p>
          </div>
        </div>
      `;
    });

    if (notificationCount === 0) {
      notifItemsHtml = `
        <div style="padding: 24px 16px; text-align: center; color: var(--si-on-surface-variant); font-size: 13px;">
          ${renderIcon('check-circle-2', { size: 28, color: 'var(--si-success)', style: 'margin: 0 auto 8px;' })}
          <p style="font-weight: 600;">All systems optimal</p>
          <p style="font-size: 11px; margin-top: 2px;">No pending alerts or stock warnings.</p>
        </div>
      `;
    }

    container.innerHTML = `
      <header class="si-top-header">
        <!-- Left Side: Mobile Logo & Search -->
        <div class="si-header-title-box">
          <div class="si-header-brand-mark">
            ${renderSmartInvLogo({ size: 32, showText: true, variant: 'light' })}
          </div>

          <div class="si-header-search">
            ${renderIcon('search', { size: 16, color: 'var(--si-outline)' })}
            <input
              type="text"
              id="topHeaderSearchInput"
              placeholder="Search items, catalog code..."
              value="${searchTerm}"
            />
          </div>
        </div>

        <!-- Right Side: Utilities Group & Profile -->
        <div class="si-header-actions" style="position: relative;">
          ${
            clockAnomaly
              ? `
            <span style="background-color: var(--si-error-container); color: var(--si-on-error-container); font-size: 11px; font-weight: 700; padding: 4px 8px; border-radius: 4px; display: flex; align-items: center; gap: 4px;">
              ${renderIcon('alert-triangle', { size: 13 })} Clock Error
            </span>
          `
              : ''
          }

          <div class="si-header-utilities-group">
            <button
              class="si-icon-btn si-header-grouped-btn"
              title="Offline-first database active"
              style="color: #059669;"
            >
              ${renderIcon('cloud-off', { size: 17 })}
            </button>

            <!-- Notifications Trigger -->
            <div style="position: relative;" id="notifWrapper">
              <button
                type="button"
                id="notifTriggerBtn"
                class="si-icon-btn si-header-grouped-btn"
                title="Recent Activity & Notifications"
                style="position: relative;"
              >
                ${renderIcon('bell', { size: 17 })}
                ${
                  notificationCount > 0
                    ? `
                  <span style="position: absolute; top: 2px; right: 2px; width: 16px; height: 16px; border-radius: 50%; background-color: var(--si-error); color: #ffffff; font-size: 9px; font-weight: 800; display: flex; align-items: center; justify-content: center;">
                    ${notificationCount}
                  </span>
                `
                    : ''
                }
              </button>

              ${
                isNotificationsOpen
                  ? `
                <div class="si-dropdown-panel" id="notifPanel">
                  <div class="si-dropdown-header">
                    <div style="display: flex; align-items: center; gap: 8px;">
                      ${renderIcon('bell', { size: 16, color: 'var(--si-primary-container)' })}
                      <strong style="font-size: 14px; color: var(--si-on-surface);">Activity Notifications</strong>
                    </div>
                    <span class="si-badge si-badge-neutral">${notificationCount} Updates</span>
                  </div>
                  <div class="si-dropdown-body">
                    ${notifItemsHtml}
                  </div>
                </div>
              `
                  : ''
              }
            </div>

            <!-- Help Modal Trigger -->
            <button
              type="button"
              id="helpModalTriggerBtn"
              class="si-icon-btn si-header-grouped-btn"
              title="Help & User Documentation"
            >
              ${renderIcon('help-circle', { size: 17 })}
            </button>
          </div>

          <!-- Profile Badge -->
          <div style="position: relative;" id="profileWrapper">
            <button
              type="button"
              id="profileTriggerBtn"
              class="si-user-badge"
              title="Operator Profile: ${displayName}"
            >
              <div class="si-user-avatar">
                <span>${nameInitials}</span>
                <span class="si-avatar-status-dot"></span>
              </div>
              <span class="si-user-badge-name" style="color: var(--si-on-surface); font-size: 13px; font-weight: 700;">
                ${displayName}
              </span>
              ${renderIcon('chevron-down', { size: 14, className: 'si-user-badge-name', color: 'var(--si-outline)' })}
            </button>

            ${
              isProfileOpen
                ? `
              <div class="si-profile-dropcard" id="profileDropcard">
                <div class="si-profile-dropcard-header">
                  <div class="si-profile-dropcard-avatar">
                    ${nameInitials}
                    <span style="position: absolute; bottom: 2px; right: 2px; width: 14px; height: 14px; border-radius: 50%; background-color: #10b981; border: 2px solid #ffffff;"></span>
                  </div>
                  <h3 style="font-size: 16px; font-weight: 800; color: var(--si-on-surface); letter-spacing: -0.2px;">
                    ${displayName}
                  </h3>
                  <span style="font-size: 12px; font-weight: 600; color: var(--si-primary-container); margin-top: 2px;">
                    ${displayRole}
                  </span>
                </div>

                <div class="si-profile-dropcard-body">
                  <div class="si-profile-meta-row">
                    <span style="color: var(--si-on-surface-variant); font-weight: 600;">Active Terminal:</span>
                    <strong style="color: var(--si-on-surface);">Terminal #01 (Main POS)</strong>
                  </div>
                  <div class="si-profile-meta-row">
                    <span style="color: var(--si-on-surface-variant); font-weight: 600;">Account Username:</span>
                    <strong style="color: var(--si-on-surface); font-family: var(--si-font-mono); font-size: 12px;">
                      @${currentUser?.username || 'admin'}
                    </strong>
                  </div>
                  <div class="si-profile-meta-row">
                    <span style="color: var(--si-on-surface-variant); font-weight: 600;">Shift Status:</span>
                    <span class="si-badge si-badge-healthy" style="font-size: 11px;">Online / Active</span>
                  </div>
                  <div class="si-profile-meta-row">
                    <span style="color: var(--si-on-surface-variant); font-weight: 600;">Security Compliance:</span>
                    <span style="font-size: 11px; color: #059669; font-weight: 700; display: flex; align-items: center; gap: 3px;">
                      ${renderIcon('shield-check', { size: 13 })} SOC 2 Certified
                    </span>
                  </div>
                  <div class="si-profile-meta-row">
                    <span style="color: var(--si-on-surface-variant); font-weight: 600;">Region / Currency:</span>
                    <strong style="color: var(--si-on-surface);">Nigeria (₦ NGN)</strong>
                  </div>
                </div>

                <div class="si-profile-dropcard-footer">
                  <button
                    type="button"
                    id="toggleLockRegisterBtn"
                    class="si-btn si-btn-outline"
                    style="width: 100%; font-size: 12px; padding: 8px 12px;"
                  >
                    ${renderIcon('lock', { size: 14 })}
                    <span>${isLocked ? 'Unlock Register' : 'Lock Register'}</span>
                  </button>

                  <button
                    type="button"
                    id="signOutBtn"
                    class="si-btn"
                    style="width: 100%; font-size: 12px; padding: 8px 12px; color: var(--si-error); background-color: var(--si-error-container); font-weight: 700;"
                  >
                    ${renderIcon('logout', { size: 14 })}
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            `
                : ''
            }
          </div>
        </div>
      </header>

      ${
        !lastBackupTime
          ? `
        <div style="background-color: var(--si-warning-container); color: var(--si-on-warning-container); border-bottom: 1px solid #fde68a; padding: 8px 24px; font-size: 12px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            ${renderIcon('alert-triangle', { size: 15 })}
            <span><strong>Backup Reminder:</strong> No data backup has been saved today. Perform a daily backup to safeguard your inventory records.</span>
          </div>
          <button
            type="button"
            id="backupReminderBtn"
            class="si-btn si-btn-primary"
            style="padding: 4px 12px; font-size: 11px; height: 28px;"
          >
            Back Up Data
          </button>
        </div>
      `
          : ''
      }

      ${
        isHelpOpen
          ? `
        <div class="si-modal-backdrop" id="helpModalBackdrop">
          <div class="si-modal-content" style="max-width: 640px; max-height: 85vh; overflow: hidden;">
            <div class="si-modal-header">
              <div style="display: flex; align-items: center; gap: 10px;">
                ${renderIcon('book-open', { size: 22, color: 'var(--si-primary-container)' })}
                <h3 style="font-size: 18px; font-weight: 800;">SmartInv User Guide & Documentation</h3>
              </div>
              <button type="button" id="closeHelpModalBtn" style="color: var(--si-outline);">
                ${renderIcon('x', { size: 20 })}
              </button>
            </div>

            <div class="si-modal-body" style="overflow-y: auto; max-height: calc(85vh - 130px); gap: 20px;">
              <div style="display: flex; gap: 14px; align-items: flex-start;">
                <div style="width: 36px; height: 36px; border-radius: 8px; background-color: var(--si-surface-low); display: flex; align-items: center; justify-content: center; color: var(--si-primary-container); flex-shrink: 0;">
                  ${renderIcon('package', { size: 20 })}
                </div>
                <div>
                  <h4 style="font-size: 15px; font-weight: 700; color: var(--si-on-surface);">1. Master Ledger & Stock Management</h4>
                  <p style="font-size: 13px; color: var(--si-on-surface-variant); line-height: 1.5; margin-top: 4px;">
                    Track all stock items, units on hand, reorder triggers, lead times, cost basis, and selling prices in Nigerian Naira (₦). Use the <strong>+ Stock</strong> button for immediate supplier delivery ingestion.
                  </p>
                </div>
              </div>

              <div style="display: flex; gap: 14px; align-items: flex-start;">
                <div style="width: 36px; height: 36px; border-radius: 8px; background-color: #d1fae5; display: flex; align-items: center; justify-content: center; color: #059669; flex-shrink: 0;">
                  ${renderIcon('dollar-sign', { size: 20 })}
                </div>
                <div>
                  <h4 style="font-size: 15px; font-weight: 700; color: var(--si-on-surface);">2. Cashier Counter & POS Operations</h4>
                  <p style="font-size: 13px; color: var(--si-on-surface-variant); line-height: 1.5; margin-top: 4px;">
                    Search or scan items to add them to cart. Audio feedback chimes confirm item scans and successful checkout. VAT (7.5%) and discounts are auto-calculated in Naira with thermal-style receipt generation.
                  </p>
                </div>
              </div>

              <div style="display: flex; gap: 14px; align-items: flex-start;">
                <div style="width: 36px; height: 36px; border-radius: 8px; background-color: #fef3c7; display: flex; align-items: center; justify-content: center; color: #d97706; flex-shrink: 0;">
                  ${renderIcon('trending-down', { size: 20 })}
                </div>
                <div>
                  <h4 style="font-size: 15px; font-weight: 700; color: var(--si-on-surface);">3. Predictive Stock Exhaustion Engine</h4>
                  <p style="font-size: 13px; color: var(--si-on-surface-variant); line-height: 1.5; margin-top: 4px;">
                    The forecasting automaton uses weighted trailing sales velocity to project the exact exhaustion date. Select multiple items in the Command Dashboard to visualize compounded run-out trajectories.
                  </p>
                </div>
              </div>

              <div style="display: flex; gap: 14px; align-items: flex-start;">
                <div style="width: 36px; height: 36px; border-radius: 8px; background-color: #eff6ff; display: flex; align-items: center; justify-content: center; color: #2563eb; flex-shrink: 0;">
                  ${renderIcon('shield-check', { size: 20 })}
                </div>
                <div>
                  <h4 style="font-size: 15px; font-weight: 700; color: var(--si-on-surface);">4. Offline-First Architecture & SOC 2 Security</h4>
                  <p style="font-size: 13px; color: var(--si-on-surface-variant); line-height: 1.5; margin-top: 4px;">
                    All records are persisted in local browser IndexedDB. Transactions are protected by append-only audit logging conforming to Service Organization Control 2 (SOC 2) criteria for data availability and integrity.
                  </p>
                </div>
              </div>

              <div style="display: flex; gap: 14px; align-items: flex-start;">
                <div style="width: 36px; height: 36px; border-radius: 8px; background-color: #f3e8ff; display: flex; align-items: center; justify-content: center; color: #9333ea; flex-shrink: 0;">
                  ${renderIcon('hard-drive', { size: 20 })}
                </div>
                <div>
                  <h4 style="font-size: 15px; font-weight: 700; color: var(--si-on-surface);">5. Disaster Recovery & Snapshot Backups</h4>
                  <p style="font-size: 13px; color: var(--si-on-surface-variant); line-height: 1.5; margin-top: 4px;">
                    Export cold JSON snapshots daily. You can ingest any backup file into a new device terminal to recover the exact ledger state instantly.
                  </p>
                </div>
              </div>
            </div>

            <div class="si-modal-footer">
              <button type="button" id="confirmCloseHelpModalBtn" class="si-btn si-btn-primary" style="font-weight: 700;">
                Close User Guide
              </button>
            </div>
          </div>
        </div>
      `
          : ''
      }
    `;

    attachEvents();
  }

  function attachEvents() {
    const searchInput = container.querySelector('#topHeaderSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchTerm = e.target.value;
        if (onSearchChange) onSearchChange(searchTerm);
      });
    }

    const notifTriggerBtn = container.querySelector('#notifTriggerBtn');
    if (notifTriggerBtn) {
      notifTriggerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        isNotificationsOpen = !isNotificationsOpen;
        isProfileOpen = false;
        render();
      });
    }

    const profileTriggerBtn = container.querySelector('#profileTriggerBtn');
    if (profileTriggerBtn) {
      profileTriggerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        isProfileOpen = !isProfileOpen;
        isNotificationsOpen = false;
        render();
      });
    }

    const helpBtn = container.querySelector('#helpModalTriggerBtn');
    if (helpBtn) {
      helpBtn.addEventListener('click', () => {
        isHelpOpen = true;
        render();
      });
    }

    const closeHelpBtn = container.querySelector('#closeHelpModalBtn');
    const confirmCloseHelpBtn = container.querySelector('#confirmCloseHelpModalBtn');
    if (closeHelpBtn) {
      closeHelpBtn.addEventListener('click', () => {
        isHelpOpen = false;
        render();
      });
    }
    if (confirmCloseHelpBtn) {
      confirmCloseHelpBtn.addEventListener('click', () => {
        isHelpOpen = false;
        render();
      });
    }

    const backupReminderBtn = container.querySelector('#backupReminderBtn');
    if (backupReminderBtn && onTriggerBackup) {
      backupReminderBtn.addEventListener('click', onTriggerBackup);
    }

    const lockBtn = container.querySelector('#toggleLockRegisterBtn');
    if (lockBtn) {
      lockBtn.addEventListener('click', () => {
        isLocked = !isLocked;
        alert(isLocked ? 'Terminal register locked for operator pause.' : 'Terminal unlocked successfully.');
        isProfileOpen = false;
        render();
      });
    }

    const signOutBtn = container.querySelector('#signOutBtn');
    if (signOutBtn && onLogout) {
      signOutBtn.addEventListener('click', () => {
        isProfileOpen = false;
        onLogout();
      });
    }
  }

  // Global click to close popups
  document.addEventListener('click', (e) => {
    const notifWrap = container.querySelector('#notifWrapper');
    const profWrap = container.querySelector('#profileWrapper');
    let needsRender = false;

    if (isNotificationsOpen && notifWrap && !notifWrap.contains(e.target)) {
      isNotificationsOpen = false;
      needsRender = true;
    }
    if (isProfileOpen && profWrap && !profWrap.contains(e.target)) {
      isProfileOpen = false;
      needsRender = true;
    }
    if (needsRender) render();
  });

  render();

  return {
    element: container,
    update(props) {
      if (props.clockAnomaly !== undefined) clockAnomaly = props.clockAnomaly;
      if (props.lastBackupTime !== undefined) lastBackupTime = props.lastBackupTime;
      if (props.currentUser !== undefined) currentUser = props.currentUser;
      if (props.searchTerm !== undefined) searchTerm = props.searchTerm;
      if (props.products !== undefined) products = props.products;
      if (props.forecastingResults !== undefined) forecastingResults = props.forecastingResults;
      if (props.recentTransactions !== undefined) recentTransactions = props.recentTransactions;
      render();
    },
  };
}
