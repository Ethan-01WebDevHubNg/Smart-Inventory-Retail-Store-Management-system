/**
 * Mobile Bottom Navigation
 * Optimized touch bar for handheld devices & tablet checkout.
 */

import { renderIcon } from '../utils/icons.js';

export function createBottomNav({ activeTab, setActiveTab, onSelectTab, currentUser, userRole }) {
  const container = document.createElement('nav');
  container.className = 'si-mobile-bottom-nav si-bottom-nav';

  const selectTab = setActiveTab || onSelectTab;
  const tabs = [
    { id: 'dashboard', label: 'Overview', icon: 'layout-dashboard' },
    { id: 'inventory', label: 'Ledger', icon: 'book-open' },
    { id: 'pos', label: 'POS', icon: 'shopping-cart' },
    { id: 'staff', label: 'Staff', icon: 'users' },
    { id: 'audit', label: 'Audit', icon: 'history' },
    { id: 'recovery', label: 'Recovery', icon: 'database' },
  ];

  function render() {
    container.innerHTML = tabs
      .map((tab) => {
        const isActive = activeTab === tab.id;
        return `
        <button
          type="button"
          data-tab="${tab.id}"
          class="si-bottom-nav-item ${isActive ? 'active' : ''}"
        >
          <div class="si-bottom-nav-icon-wrapper">
            ${renderIcon(tab.icon, { size: 20 })}
          </div>
          <span class="si-bottom-nav-label">${tab.label}</span>
        </button>
      `;
      })
      .join('');

    container.querySelectorAll('.si-bottom-nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tabId = btn.getAttribute('data-tab');
        if (tabId && selectTab) {
          selectTab(tabId);
        }
      });
    });
  }

  render();

  return {
    element: container,
    update(props) {
      if (props.activeTab !== undefined) activeTab = props.activeTab;
      if (props.currentUser !== undefined) currentUser = props.currentUser;
      if (props.userRole !== undefined) userRole = props.userRole;
      render();
    },
  };
}
