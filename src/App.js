/**
 * Root Application Coordinator (Pure Vanilla JavaScript)
 * Offline IndexedDB state management, routing, toasts, restock modal, and responsive layout.
 */

import { dbEngine } from './db/indexedDB.js';
import { PredictiveAnalyticsEngine } from './utils/analyticsEngine.js';
import { renderIcon } from './utils/icons.js';

import { createSidebar } from './components/Sidebar.js';
import { createTopHeader } from './components/TopHeader.js';
import { createDashboardView } from './components/DashboardView.js';
import { createInventoryView } from './components/InventoryView.js';
import { createPOSCheckoutView } from './components/POSCheckoutView.js';
import { createAuditLogView } from './components/AuditLogView.js';
import { createSystemRecoveryView } from './components/SystemRecoveryView.js';
import { createStaffManagementView } from './components/StaffManagementView.js';
import { createLoginView } from './components/LoginView.js';
import { createBottomNav } from './components/BottomNav.js';
import { createMobileFooter } from './components/MobileFooter.js';

export function createApp(rootElement) {
  // State
  let currentUser = null;
  try {
    const stored =
      localStorage.getItem('smartinv_auth_user') ||
      sessionStorage.getItem('smartinv_auth_user');
    currentUser = stored ? JSON.parse(stored) : null;
  } catch {
    currentUser = null;
  }

  let activeTab = 'dashboard';
  let products = [];
  let transactions = [];
  let history = [];
  let forecastingResults = [];
  let isLoading = true;

  let globalSearch = '';
  let toastMessage = null;
  let toastTimeout = null;

  let lastBackupTime = localStorage.getItem('smart_inv_last_backup');
  let clockAnomaly = false;
  let posInitialSKU = undefined;

  let quickRestockSKU = null;
  let quickRestockQty = 50;

  // Background prediction interval
  let forecastInterval = null;

  function triggerToast(msg) {
    toastMessage = msg;
    if (toastTimeout) clearTimeout(toastTimeout);
    renderToast();
    toastTimeout = setTimeout(() => {
      toastMessage = null;
      renderToast();
    }, 4500);
  }

  async function refreshDatabaseState() {
    try {
      await dbEngine.initDB();
      const prods = await dbEngine.getAllProducts();
      const txs = await dbEngine.getAllSalesTransactions();
      const hist = await dbEngine.getAllInventoryHistory();

      products = prods;
      transactions = txs;
      history = hist;

      // Group sales transactions by SKU
      const txsMap = {};
      txs.forEach((t) => {
        if (!txsMap[t.sku_code]) txsMap[t.sku_code] = [];
        txsMap[t.sku_code].push(t);
      });

      // Run prediction calculation over stock
      forecastingResults = PredictiveAnalyticsEngine.runAutomatonEvaluation(prods, txsMap);

      // Validate clock consistency
      const maxTxTime = await dbEngine.getLatestTransactionTimestamp();
      if (maxTxTime > 0 && Date.now() < maxTxTime - 60000) {
        clockAnomaly = true;
      } else {
        clockAnomaly = false;
      }
    } catch (err) {
      console.error('Error refreshing shop state:', err);
    } finally {
      isLoading = false;
      render();
    }
  }

  function startForecastInterval() {
    if (forecastInterval) clearInterval(forecastInterval);
    forecastInterval = setInterval(() => {
      if (products.length > 0) {
        const txsMap = {};
        transactions.forEach((t) => {
          if (!txsMap[t.sku_code]) txsMap[t.sku_code] = [];
          txsMap[t.sku_code].push(t);
        });
        forecastingResults = PredictiveAnalyticsEngine.runAutomatonEvaluation(products, txsMap);
        updateActiveView();
      }
    }, 20000);
  }

  let isLogoutConfirmOpen = false;

  function handleLogout() {
    isLogoutConfirmOpen = true;
    render();
  }

  function confirmLogout() {
    localStorage.removeItem('smartinv_auth_user');
    sessionStorage.removeItem('smartinv_auth_user');
    currentUser = null;
    isLogoutConfirmOpen = false;
    render();
  }

  async function handleSaveProduct(product) {
    const operator = currentUser?.name || currentUser?.username || 'Admin';
    await dbEngine.saveProduct(product, operator);
    await refreshDatabaseState();
    triggerToast(`Item "${product.product_name}" saved to master ledger.`);
  }

  async function handleDeleteProduct(sku_code) {
    await dbEngine.deleteProduct(sku_code);
    await refreshDatabaseState();
    triggerToast(`Item code ${sku_code} deleted from catalog.`);
  }

  async function handleRestockProduct(sku_code, quantity_to_add, notes) {
    const operator = currentUser?.name || currentUser?.username || 'Admin';
    await dbEngine.restockProduct(sku_code, quantity_to_add, notes, operator);
    await refreshDatabaseState();
    triggerToast(`Added ${quantity_to_add} units to stock code ${sku_code}.`);
  }

  async function handleProcessPOSCheckout(cartItems, operator) {
    const op = operator || currentUser?.name || currentUser?.username || 'Admin';
    const result = await dbEngine.processPOSCheckout(cartItems, op);
    if (result.success) {
      await refreshDatabaseState();
      triggerToast('Sale completed and recorded in Naira (₦)!');
    }
    return result;
  }

  async function handleExportJSON() {
    const payload = await dbEngine.exportDatabaseJSON();
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `smartinv_enterprise_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    const timestampStr = new Date().toLocaleString();
    localStorage.setItem('smart_inv_last_backup', timestampStr);
    lastBackupTime = timestampStr;
    triggerToast('Backup file exported and verified successfully!');
    render();
  }

  async function handleImportJSON(payload) {
    await dbEngine.importDatabaseJSON(payload);
    await refreshDatabaseState();
    triggerToast('Database backup restored successfully!');
  }

  async function handlePruneOldTxs() {
    const res = await dbEngine.pruneTransactionsOlderThanDays(90);
    await refreshDatabaseState();
    triggerToast(`Pruned ${res.prunedCount} records older than 90 days.`);
    return res.prunedCount;
  }

  async function handleResetSeed() {
    await dbEngine.resetToSeedData();
    await refreshDatabaseState();
    triggerToast('Demonstration retail catalog loaded!');
  }

  async function handleTestClockTampering() {
    if (products.length === 0) return;
    const testItem = { product: products[0], quantity: 1 };
    const simulatedPastTime = Date.now() - 86400000 * 5;
    const op = currentUser?.name || currentUser?.username || 'Admin';
    const result = await dbEngine.processPOSCheckout([testItem], op, simulatedPastTime);
    alert(
      `System Clock Test Result:\n\nStatus: ${result.success ? 'PASSED' : 'REJECTED'}\nMessage: ${
        result.message
      }`
    );
    await refreshDatabaseState();
  }

  function handleNavigateToPOS(sku_code) {
    posInitialSKU = sku_code;
    activeTab = 'pos';
    render();
  }

  async function handleConfirmQuickRestock(e) {
    e.preventDefault();
    if (quickRestockSKU && quickRestockQty > 0) {
      await handleRestockProduct(
        quickRestockSKU,
        Number(quickRestockQty),
        'Quick Delivery Added from Urgent Warning'
      );
      quickRestockSKU = null;
      render();
    }
  }

  // Component References for clean re-renders
  let currentViewInstance = null;

  function renderToast() {
    const existingToast = rootElement.querySelector('#siGlobalToast');
    if (existingToast) {
      if (toastMessage) {
        existingToast.querySelector('.si-toast-msg').textContent = toastMessage;
        existingToast.style.display = 'flex';
      } else {
        existingToast.style.display = 'none';
      }
      return;
    }
  }

  function updateActiveView() {
    const viewContainer = rootElement.querySelector('#siViewContainer');
    if (!viewContainer) return;

    viewContainer.innerHTML = '';

    if (activeTab === 'dashboard') {
      currentViewInstance = createDashboardView({
        products,
        forecastingResults,
        onOpenRestockModal: (sku) => {
          quickRestockSKU = sku;
          quickRestockQty = 50;
          render();
        },
        onNavigateToPOS: handleNavigateToPOS,
      });
      const el = currentViewInstance?.element || currentViewInstance;
      if (el) viewContainer.appendChild(el);
    } else if (activeTab === 'inventory') {
      currentViewInstance = createInventoryView({
        products,
        onSaveProduct: handleSaveProduct,
        onDeleteProduct: handleDeleteProduct,
        onRestockProduct: handleRestockProduct,
      });
      const el = currentViewInstance?.element || currentViewInstance;
      if (el) viewContainer.appendChild(el);
    } else if (activeTab === 'pos') {
      currentViewInstance = createPOSCheckoutView({
        products,
        onProcessCheckout: handleProcessPOSCheckout,
        initialSKU: posInitialSKU,
      });
      const el = currentViewInstance?.element || currentViewInstance;
      if (el) viewContainer.appendChild(el);
    } else if (activeTab === 'staff') {
      currentViewInstance = createStaffManagementView({
        currentUser,
        onRefreshUsers: refreshDatabaseState,
      });
      const el = currentViewInstance?.element || currentViewInstance;
      if (el) viewContainer.appendChild(el);
    } else if (activeTab === 'audit') {
      currentViewInstance = createAuditLogView({ history });
      const el = currentViewInstance?.element || currentViewInstance;
      if (el) viewContainer.appendChild(el);
    } else if (activeTab === 'recovery') {
      currentViewInstance = createSystemRecoveryView({
        onExportJSON: handleExportJSON,
        onImportJSON: handleImportJSON,
        onPruneOldTxs: handlePruneOldTxs,
        onResetSeed: handleResetSeed,
        onTestClockTampering: handleTestClockTampering,
        dbStats: {
          productCount: products.length,
          transactionCount: transactions.length,
          historyCount: history.length,
        },
      });
      const el = currentViewInstance?.element || currentViewInstance;
      if (el) viewContainer.appendChild(el);
    }

    // Append mobile footer
    const footerInstance = createMobileFooter({
      clockAnomaly,
      onResetSeed: handleResetSeed,
    });
    const footerEl = footerInstance?.element || footerInstance;
    if (footerEl) viewContainer.appendChild(footerEl);
  }

  function render() {
    rootElement.innerHTML = '';

    // 1. Loading screen
    if (isLoading) {
      rootElement.innerHTML = `
        <div style="min-height: 100vh; background-color: var(--si-nav-bg); color: #ffffff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px;">
          <div style="width: 40px; height: 40px; border: 4px solid var(--si-primary-container); border-top-color: transparent; border-radius: 50%; animation: siSpin 0.8s linear infinite;"></div>
          <p style="font-size: 14px; font-weight: 600; color: #94a3b8;">
            Initializing SmartInv Enterprise Database...
          </p>
          <style>@keyframes siSpin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }</style>
        </div>
      `;
      return;
    }

    // 2. Login View
    if (!currentUser) {
      const loginView = createLoginView({
        onLoginSuccess: (user) => {
          currentUser = user;
          triggerToast(`Welcome back, ${user.name || user.username}!`);
          render();
        },
      });
      const loginEl = loginView?.element || loginView;
      if (loginEl) rootElement.appendChild(loginEl);
      return;
    }

    // 3. Main App Layout
    const appLayout = document.createElement('div');
    appLayout.className = 'si-app-layout';

    // Sidebar
    const sidebar = createSidebar({
      activeTab,
      setActiveTab: (tab) => {
        activeTab = tab;
        render();
      },
      lastBackupTime,
      clockAnomaly,
      onResetSeed: handleResetSeed,
      currentUser,
      onOpenQuickAddStock: () => {
        if (products.length > 0) {
          quickRestockSKU = products[0].sku_code;
          quickRestockQty = 50;
          render();
        }
      },
    });
    const sidebarEl = sidebar?.element || sidebar;
    if (sidebarEl) appLayout.appendChild(sidebarEl);

    // Main Content
    const mainContent = document.createElement('div');
    mainContent.className = 'si-main-content';

    // Top Header
    const topHeader = createTopHeader({
      activeTab,
      clockAnomaly,
      lastBackupTime,
      currentUser,
      onNavigateToRecovery: () => {
        activeTab = 'recovery';
        render();
      },
      onTriggerBackup: handleExportJSON,
      onLogout: handleLogout,
      searchTerm: globalSearch,
      onSearchChange: (val) => {
        globalSearch = val;
      },
      products,
      forecastingResults,
      recentTransactions: transactions,
    });
    const topHeaderEl = topHeader?.element || topHeader;
    if (topHeaderEl) mainContent.appendChild(topHeaderEl);

    // Toast Container
    const toastEl = document.createElement('div');
    toastEl.id = 'siGlobalToast';
    toastEl.className = 'si-toast';
    toastEl.style.display = toastMessage ? 'flex' : 'none';
    toastEl.innerHTML = `
      ${renderIcon('check-circle', { size: 18, color: 'var(--si-success)' })}
      <span class="si-toast-msg" style="font-size: 13px; font-weight: 600;">${toastMessage || ''}</span>
      <button type="button" id="siCloseToastBtn" style="color: #94a3b8; margin-left: 8px;">
        ${renderIcon('x', { size: 16 })}
      </button>
    `;
    const closeToastBtn = toastEl.querySelector('#siCloseToastBtn');
    if (closeToastBtn) {
      closeToastBtn.addEventListener('click', () => {
        toastMessage = null;
        toastEl.style.display = 'none';
      });
    }
    mainContent.appendChild(toastEl);

    // Dynamic View Area
    const viewArea = document.createElement('div');
    viewArea.id = 'siViewContainer';
    viewArea.style.flex = '1';
    viewArea.style.paddingBottom = '16px';
    mainContent.appendChild(viewArea);

    appLayout.appendChild(mainContent);

    // Bottom Navigation for Mobile
    const bottomNav = createBottomNav({
      activeTab,
      setActiveTab: (tab) => {
        activeTab = tab;
        render();
      },
      userRole: currentUser.role,
      onOpenQuickAddStock: () => {
        if (products.length > 0) {
          quickRestockSKU = products[0].sku_code;
          quickRestockQty = 50;
          render();
        }
      },
    });
    const bottomNavEl = bottomNav?.element || bottomNav;
    if (bottomNavEl) appLayout.appendChild(bottomNavEl);

    // Logout Confirmation Modal
    if (isLogoutConfirmOpen) {
      const logoutModal = document.createElement('div');
      logoutModal.className = 'si-modal-backdrop';
      logoutModal.innerHTML = `
        <div class="si-modal-content" style="max-width: 420px; animation: siFadeIn 0.2s ease;">
          <div class="si-modal-header" style="border-bottom: 1px solid var(--si-outline-variant); padding: 16px 20px;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <div style="width: 36px; height: 36px; border-radius: 50%; background-color: var(--si-error-container); color: var(--si-error); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                ${renderIcon('log-out', { size: 18 })}
              </div>
              <h3 style="font-size: 16px; font-weight: 800; color: var(--si-on-surface); margin: 0;">Sign Out Confirmation</h3>
            </div>
            <button type="button" id="closeLogoutModalBtn" style="color: var(--si-outline); background: none; border: none; cursor: pointer;">
              ${renderIcon('x', { size: 20 })}
            </button>
          </div>

          <div class="si-modal-body" style="padding: 20px;">
            <p style="font-size: 14px; color: var(--si-on-surface-variant); line-height: 1.5; margin: 0;">
              Are you sure you want to sign out of the <strong>${currentUser?.name || currentUser?.username}</strong> terminal session?
            </p>
          </div>

          <div class="si-modal-footer" style="padding: 14px 20px; border-top: 1px solid var(--si-outline-variant); display: flex; justify-content: flex-end; gap: 10px;">
            <button type="button" id="cancelLogoutBtn" class="si-btn si-btn-outline" style="font-weight: 600;">
              Cancel
            </button>
            <button type="button" id="confirmLogoutBtn" class="si-btn si-btn-error" style="font-weight: 700; display: flex; align-items: center; gap: 6px;">
              ${renderIcon('log-out', { size: 15 })}
              <span>Yes, Sign Out</span>
            </button>
          </div>
        </div>
      `;

      const closeBtn = logoutModal.querySelector('#closeLogoutModalBtn');
      const cancelBtn = logoutModal.querySelector('#cancelLogoutBtn');
      const confirmBtn = logoutModal.querySelector('#confirmLogoutBtn');

      if (closeBtn) closeBtn.addEventListener('click', () => { isLogoutConfirmOpen = false; render(); });
      if (cancelBtn) cancelBtn.addEventListener('click', () => { isLogoutConfirmOpen = false; render(); });
      if (confirmBtn) confirmBtn.addEventListener('click', () => { confirmLogout(); });

      appLayout.appendChild(logoutModal);
    }

    // Quick Restock Modal
    if (quickRestockSKU) {
      const restockModal = document.createElement('div');
      restockModal.className = 'si-modal-backdrop';
      restockModal.innerHTML = `
        <div class="si-modal-content">
          <div class="si-modal-header">
            <h3 style="display: flex; align-items: center; gap: 8px;">
              ${renderIcon('truck', { size: 20, color: '#059669' })}
              Add Delivery Stock (${quickRestockSKU})
            </h3>
            <button type="button" id="closeQuickRestockModalBtn" style="color: var(--si-outline);">
              ${renderIcon('x', { size: 20 })}
            </button>
          </div>

          <form id="quickRestockForm">
            <div class="si-modal-body">
              <div class="si-form-group">
                <label>Select Item Code</label>
                <select id="quickRestockSKUSelect" class="si-input">
                  ${products
                    .map(
                      (p) => `
                    <option value="${p.sku_code}" ${p.sku_code === quickRestockSKU ? 'selected' : ''}>
                      ${p.product_name} (${p.sku_code}) - Current: ${p.quantity_on_hand}
                    </option>
                  `
                    )
                    .join('')}
                </select>
              </div>

              <div class="si-form-group">
                <label>Number of Units Received</label>
                <input
                  type="number"
                  id="quickRestockUnitsInput"
                  min="1"
                  value="${quickRestockQty}"
                  class="si-input"
                  style="font-size: 18px; font-weight: 800;"
                  required
                />
              </div>
            </div>

            <div class="si-modal-footer">
              <button type="button" id="cancelQuickRestockBtn" class="si-btn si-btn-outline">
                Cancel
              </button>
              <button type="submit" class="si-btn si-btn-success" style="font-weight: 800;">
                ${renderIcon('plus-circle', { size: 16 })}
                <span>Add Stock</span>
              </button>
            </div>
          </form>
        </div>
      `;

      const closeBtn = restockModal.querySelector('#closeQuickRestockModalBtn');
      const cancelBtn = restockModal.querySelector('#cancelQuickRestockBtn');
      if (closeBtn) closeBtn.addEventListener('click', () => { quickRestockSKU = null; render(); });
      if (cancelBtn) cancelBtn.addEventListener('click', () => { quickRestockSKU = null; render(); });

      const form = restockModal.querySelector('#quickRestockForm');
      if (form) {
        const skuSel = form.querySelector('#quickRestockSKUSelect');
        const qtyIn = form.querySelector('#quickRestockUnitsInput');
        if (skuSel) skuSel.addEventListener('change', (e) => (quickRestockSKU = e.target.value));
        if (qtyIn) qtyIn.addEventListener('input', (e) => (quickRestockQty = parseInt(e.target.value) || 0));
        form.addEventListener('submit', handleConfirmQuickRestock);
      }

      appLayout.appendChild(restockModal);
    }

    rootElement.appendChild(appLayout);

    // Populate active view container
    updateActiveView();
  }

  // Initialize DB and lifecycle
  refreshDatabaseState();
  startForecastInterval();

  return {
    render,
    destroy() {
      if (forecastInterval) clearInterval(forecastInterval);
      if (toastTimeout) clearTimeout(toastTimeout);
    },
  };
}
