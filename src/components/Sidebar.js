/**
 * Sidebar Navigation Component (Pure Vanilla JavaScript)
 * Desktop side navigation, responsive status indicators, quick add stock trigger.
 */

import { renderIcon } from '../utils/icons.js';
import { renderSmartInvLogo } from './SmartInvLogo.js';

export function createSidebar({
  activeTab,
  setActiveTab,
  onSelectTab,
  clockAnomaly,
  onResetSeed,
  onOpenQuickAddStock,
  currentUser,
}) {
  const element = document.createElement('aside');
  element.className = 'si-sidebar';

  const selectTab = setActiveTab || onSelectTab;

  const isAdmin = currentUser?.role === 'Administrator' || !currentUser;

  const navTabs = [
    { id: 'dashboard', label: 'Shop Overview', icon: 'layout-dashboard' },
    { id: 'pos', label: 'Cashier Counter', icon: 'shopping-cart' },
    { id: 'inventory', label: 'Master Ledger', icon: 'book-open' },
    ...(isAdmin ? [{ id: 'staff', label: 'Staff & Roles', icon: 'users' }] : []),
    { id: 'audit', label: 'Audit Trail', icon: 'history' },
    { id: 'recovery', label: 'System Recovery', icon: 'database' },
  ];

  function render() {
    const navItemsHtml = navTabs
      .map((tab) => {
        const isActive = activeTab === tab.id;
        return `
        <button
          type="button"
          data-tab="${tab.id}"
          class="si-nav-item ${isActive ? 'active' : ''}"
        >
          ${renderIcon(tab.icon, { size: 18 })}
          <span>${tab.label}</span>
        </button>
      `;
      })
      .join('');

    element.innerHTML = `
      <!-- Brand Header with Standardized Logo -->
      <div class="si-sidebar-brand">
        ${renderSmartInvLogo({ size: 36, showText: true, subtitle: 'Retail Intelligence', variant: 'dark' })}
      </div>

      <!-- Main Navigation Links -->
      <nav class="si-sidebar-nav" id="sidebarNav">
        ${navItemsHtml}
      </nav>

      <!-- Bottom CTA & Status Info -->
      <div class="si-sidebar-footer">
        <button
          type="button"
          id="sidebarAddStockBtn"
          class="si-sidebar-btn-add"
        >
          ${renderIcon('plus', { size: 18 })}
          <span>+ Add Stock</span>
        </button>

        <div class="si-sidebar-status-box">
          <div class="si-status-row">
            <span style="color: #34d399; font-weight: 600; display: flex; align-items: center; gap: 4px;">
              ${renderIcon('wifi-off', { size: 13 })}
              Offline Ready
            </span>
            <span style="color: #94a3b8;">Local DB</span>
          </div>

          <div class="si-status-row">
            <span style="color: #94a3b8; display: flex; align-items: center; gap: 4px;">
              ${renderIcon('shield-check', { size: 13, color: '#60a5fa' })}
              Clock Status
            </span>
            ${
              clockAnomaly
                ? `
              <span style="color: #f87171; font-weight: 700; display: flex; align-items: center; gap: 3px;">
                ${renderIcon('alert-triangle', { size: 13 })} Error
              </span>
            `
                : `
              <span style="color: #94a3b8; display: flex; align-items: center; gap: 3px;">
                ${renderIcon('clock', { size: 13 })} Synced
              </span>
            `
            }
          </div>

          <button
            type="button"
            id="sidebarResetSeedBtn"
            style="
              margin-top: 4px;
              padding: 4px 6px;
              background-color: rgba(255, 255, 255, 0.05);
              border: 1px solid rgba(255, 255, 255, 0.1);
              border-radius: 4px;
              color: #94a3b8;
              font-size: 10px;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 4px;
              width: 100%;
              cursor: pointer;
            "
          >
            ${renderIcon('rotate-ccw', { size: 11 })} Reset Sample Data
          </button>
        </div>
      </div>
    `;

    // Attach click handlers
    element.querySelectorAll('.si-nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tabId = btn.getAttribute('data-tab');
        if (tabId && selectTab) {
          selectTab(tabId);
        }
      });
    });

    const addBtn = element.querySelector('#sidebarAddStockBtn');
    if (addBtn && onOpenQuickAddStock) {
      addBtn.addEventListener('click', onOpenQuickAddStock);
    }

    const resetBtn = element.querySelector('#sidebarResetSeedBtn');
    if (resetBtn && onResetSeed) {
      resetBtn.addEventListener('click', onResetSeed);
    }
  }

  render();

  return {
    element,
    update({ activeTab: newTab, clockAnomaly: newClock, currentUser: newUser }) {
      if (newTab !== undefined) activeTab = newTab;
      if (newClock !== undefined) clockAnomaly = newClock;
      if (newUser !== undefined) currentUser = newUser;
      render();
    },
  };
}
