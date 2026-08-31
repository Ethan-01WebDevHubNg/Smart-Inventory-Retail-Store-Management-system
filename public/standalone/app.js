// Smart Inventory Management System - Screen Application Code

// Sample Shop Inventory Data (Stock, Sales Speed, Delivery Time)
let inventory = [
  {
    code: 'GRO-001',
    name: 'Peak Evaporated Milk (160g)',
    stock: 12,
    price: 650,
    salesPerDay: 8.5,
    deliveryDays: 3,
    reorderLevel: 25
  },
  {
    code: 'BEV-002',
    name: 'Milo Chocolate Drink (500g)',
    stock: 8,
    price: 2400,
    salesPerDay: 5.0,
    deliveryDays: 4,
    reorderLevel: 20
  },
  {
    code: 'GRA-003',
    name: 'Golden Penny Sugar (500g)',
    stock: 45,
    price: 900,
    salesPerDay: 4.2,
    deliveryDays: 2,
    reorderLevel: 15
  },
  {
    code: 'DRY-004',
    name: 'Indomie Instant Noodles (Box)',
    stock: 6,
    price: 7800,
    salesPerDay: 3.5,
    deliveryDays: 3,
    reorderLevel: 12
  },
  {
    code: 'CAN-005',
    name: 'Gino Tomato Paste (70g)',
    stock: 85,
    price: 350,
    salesPerDay: 12.0,
    deliveryDays: 2,
    reorderLevel: 30
  }
];

// Incoming Supplier Orders List
let supplierOrders = [
  {
    id: 'ORD-1082',
    itemCode: 'GRO-001',
    itemName: 'Peak Evaporated Milk (160g)',
    qty: 50,
    expectedInDays: 2,
    status: 'On the Way'
  },
  {
    id: 'ORD-1083',
    itemCode: 'DRY-004',
    itemName: 'Indomie Instant Noodles (Box)',
    qty: 20,
    expectedInDays: 1,
    status: 'On the Way'
  }
];

// Helper: Calculate days left before stock runs out completely
function calculateDaysLeft(stock, salesPerDay) {
  if (!salesPerDay || salesPerDay <= 0) return 999;
  return Math.max(0, Number((stock / salesPerDay).toFixed(1)));
}

// Live Clock Update
function updateLiveClock() {
  const clockElement = document.getElementById('liveClock');
  if (clockElement) {
    const now = new Date();
    clockElement.textContent = now.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    }) + ' | ' + now.toLocaleTimeString();
  }
}
setInterval(updateLiveClock, 1000);
updateLiveClock();

// Render 1: Top Urgent Warnings (Immediate view for shop owner)
function renderUrgentWarnings() {
  const container = document.getElementById('urgentAlertCards');
  const section = document.getElementById('urgentWarningsSection');
  if (!container || !section) return;

  const urgentItems = inventory.filter(item => {
    const daysLeft = calculateDaysLeft(item.stock, item.salesPerDay);
    return daysLeft <= item.deliveryDays || item.stock <= (item.salesPerDay * 1.2);
  });

  if (urgentItems.length === 0) {
    section.classList.add('hidden');
    return;
  }

  section.classList.remove('hidden');
  container.innerHTML = '';

  urgentItems.forEach(item => {
    const daysLeft = calculateDaysLeft(item.stock, item.salesPerDay);
    const card = document.createElement('div');
    card.className = 'urgent-card';

    card.innerHTML = `
      <div class="urgent-card-top">
        <div>
          <h3 class="urgent-card-title">${item.name}</h3>
          <p class="urgent-card-code">Item Code: ${item.code}</p>
        </div>
        <div class="urgent-badge">
          🚨 ${item.stock} left in shop
        </div>
      </div>
      <div class="urgent-card-body">
        <p>You have <strong>only ${daysLeft} days of stock left</strong> at your current sales speed (${item.salesPerDay} per day).</p>
        <p style="margin-top: 4px; font-size: 13px; color: #64748b;">Supplier delivery takes <strong>${item.deliveryDays} days</strong> to arrive.</p>
      </div>
      <button type="button" class="btn-urgent-action" onclick="openPlaceOrderFor('${item.code}')">
        + Order More From Supplier Now
      </button>
    `;
    container.appendChild(card);
  });
}

// Render 2: Fill Sale Item Dropdown
function populateSaleItemDropdown() {
  const select = document.getElementById('saleItemSelect');
  if (!select) return;

  const currentSelection = select.value;
  select.innerHTML = '<option value="">-- Tap to select an item --</option>';

  inventory.forEach(item => {
    const option = document.createElement('option');
    option.value = item.code;
    option.textContent = `${item.name} — ₦${item.price.toLocaleString()} (${item.stock} in stock)`;
    if (item.code === currentSelection) {
      option.selected = true;
    }
    select.appendChild(option);
  });

  updateSaleCalculations();
}

// Update Sale Screen Calculations & Button State
function updateSaleCalculations() {
  const select = document.getElementById('saleItemSelect');
  const qtyInput = document.getElementById('saleQtyInput');
  const totalAmountElem = document.getElementById('saleTotalAmount');
  const noteElem = document.getElementById('selectedItemStockNote');
  const sellButton = document.getElementById('btnSellItem');

  if (!select || !qtyInput || !totalAmountElem || !sellButton) return;

  const itemCode = select.value;
  const qty = parseInt(qtyInput.value, 10) || 0;
  const selectedItem = inventory.find(i => i.code === itemCode);

  if (!selectedItem) {
    totalAmountElem.textContent = '₦0.00';
    if (noteElem) noteElem.textContent = '';
    sellButton.disabled = true;
    return;
  }

  const totalPrice = selectedItem.price * qty;
  totalAmountElem.textContent = '₦' + totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  if (qty <= 0) {
    if (noteElem) noteElem.textContent = 'Please enter a quantity greater than 0.';
    noteElem.style.color = '#dc2626';
    sellButton.disabled = true;
  } else if (qty > selectedItem.stock) {
    if (noteElem) noteElem.textContent = `Warning: You only have ${selectedItem.stock} units in stock.`;
    noteElem.style.color = '#dc2626';
    sellButton.disabled = true;
  } else {
    if (noteElem) noteElem.textContent = `✓ In Stock: ${selectedItem.stock} available. ${selectedItem.stock - qty} will remain after sale.`;
    noteElem.style.color = '#16a34a';
    sellButton.disabled = false;
  }
}

// Render 3: Inventory Table
function renderInventoryTable() {
  const tbody = document.getElementById('inventoryTableBody');
  const searchInput = document.getElementById('searchInput');
  if (!tbody) return;

  const filterText = searchInput ? searchInput.value.toLowerCase().trim() : '';
  tbody.innerHTML = '';

  const filteredItems = inventory.filter(item =>
    item.name.toLowerCase().includes(filterText) ||
    item.code.toLowerCase().includes(filterText)
  );

  if (filteredItems.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 24px; color: #64748b;">No items match your search.</td></tr>`;
    return;
  }

  filteredItems.forEach(item => {
    const daysLeft = calculateDaysLeft(item.stock, item.salesPerDay);
    const isUrgent = daysLeft <= item.deliveryDays;
    const isLow = item.stock <= item.reorderLevel;

    let statusBadge = '';
    if (item.stock === 0) {
      statusBadge = '<span class="badge badge-low-stock">Out of Stock</span>';
    } else if (isUrgent) {
      statusBadge = '<span class="badge badge-low-stock">⚠️ Order Now</span>';
    } else if (isLow) {
      statusBadge = '<span class="badge badge-warning">Low Stock</span>';
    } else {
      statusBadge = '<span class="badge badge-in-stock">✓ In Stock</span>';
    }

    let daysText = '';
    if (daysLeft >= 999) {
      daysText = '<span class="days-count days-ok">Plenty left</span>';
    } else if (isUrgent) {
      daysText = `<span class="days-count days-critical">${daysLeft} days left</span>`;
    } else {
      daysText = `<span class="days-count days-ok">${daysLeft} days left</span>`;
    }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${item.name}</strong></td>
      <td style="color: #64748b;">${item.code}</td>
      <td><strong>₦${item.price.toLocaleString()}</strong></td>
      <td><strong style="font-size: 16px;">${item.stock}</strong> units</td>
      <td>${daysText}</td>
      <td>${statusBadge}</td>
      <td>
        <button type="button" class="btn btn-light" style="padding: 6px 12px; font-size: 13px;" onclick="openAddStockModalFor('${item.code}')">
          + Add Stock
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// Render 4: Supplier Orders Table
function renderOrdersTable() {
  const tbody = document.getElementById('ordersTableBody');
  if (!tbody) return;

  tbody.innerHTML = '';

  if (supplierOrders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 20px; color: #64748b;">No active supplier orders right now.</td></tr>`;
    return;
  }

  supplierOrders.forEach((order, index) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${order.id}</strong></td>
      <td>${order.itemName}</td>
      <td><strong>${order.qty}</strong> units</td>
      <td>In ${order.expectedInDays} day(s)</td>
      <td>
        <span class="badge ${order.status === 'Arrived' ? 'badge-in-stock' : 'badge-warning'}">
          ${order.status === 'Arrived' ? '✓ Arrived' : '🚚 On the Way'}
        </span>
      </td>
      <td>
        ${order.status !== 'Arrived' ? `
          <button type="button" class="btn btn-primary" style="padding: 6px 12px; font-size: 13px;" onclick="markOrderReceived(${index})">
            ✓ Mark as Received
          </button>
        ` : `<span style="color: #16a34a; font-weight: bold; font-size: 13px;">Added to Stock</span>`}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// Show Plain Toast Message
function showToast(message) {
  const toast = document.getElementById('toastNotification');
  const text = document.getElementById('toastText');
  if (!toast || !text) return;

  text.textContent = message;
  toast.classList.remove('hidden');

  setTimeout(() => {
    toast.classList.add('hidden');
  }, 4000);
}

// --- SALE WORKFLOW & MISTAKE PREVENTION ---

let pendingSale = null;

function setupSaleControls() {
  const itemSelect = document.getElementById('saleItemSelect');
  const qtyInput = document.getElementById('saleQtyInput');
  const btnMinus = document.getElementById('btnQtyMinus');
  const btnPlus = document.getElementById('btnQtyPlus');
  const btnSell = document.getElementById('btnSellItem');

  if (itemSelect) itemSelect.addEventListener('change', updateSaleCalculations);

  if (qtyInput) {
    qtyInput.addEventListener('input', updateSaleCalculations);
  }

  if (btnMinus) {
    btnMinus.addEventListener('click', () => {
      const current = parseInt(qtyInput.value, 10) || 1;
      if (current > 1) {
        qtyInput.value = current - 1;
        updateSaleCalculations();
      }
    });
  }

  if (btnPlus) {
    btnPlus.addEventListener('click', () => {
      const current = parseInt(qtyInput.value, 10) || 1;
      qtyInput.value = current + 1;
      updateSaleCalculations();
    });
  }

  if (btnSell) {
    btnSell.addEventListener('click', () => {
      const code = itemSelect.value;
      const qty = parseInt(qtyInput.value, 10) || 0;
      const item = inventory.find(i => i.code === code);

      if (!item || qty <= 0 || qty > item.stock) return;

      pendingSale = { item, qty, total: item.price * qty };

      document.getElementById('confirmItemName').textContent = item.name;
      document.getElementById('confirmItemQty').textContent = `${qty} unit(s)`;
      document.getElementById('confirmItemTotal').textContent = `₦${pendingSale.total.toLocaleString()}`;

      document.getElementById('confirmSaleModal').classList.remove('hidden');
    });
  }

  document.getElementById('btnCancelSale').addEventListener('click', () => {
    document.getElementById('confirmSaleModal').classList.add('hidden');
    pendingSale = null;
  });

  document.getElementById('btnConfirmSaleFinal').addEventListener('click', () => {
    if (!pendingSale) return;

    // Deduct stock
    pendingSale.item.stock -= pendingSale.qty;

    document.getElementById('confirmSaleModal').classList.add('hidden');
    showToast(`Sale completed: ${pendingSale.qty}x ${pendingSale.item.name} sold for ₦${pendingSale.total.toLocaleString()}`);

    pendingSale = null;
    qtyInput.value = 1;

    // Refresh screens
    refreshAllScreens();
  });
}

// Add Stock Handlers
function openAddStockModalFor(itemCode) {
  const select = document.getElementById('restockItemSelect');
  select.innerHTML = '';
  inventory.forEach(i => {
    const opt = document.createElement('option');
    opt.value = i.code;
    opt.textContent = `${i.name} (Currently: ${i.stock})`;
    if (i.code === itemCode) opt.selected = true;
    select.appendChild(opt);
  });

  document.getElementById('addStockModal').classList.remove('hidden');
}

document.getElementById('btnOpenAddStockModal').addEventListener('click', () => {
  openAddStockModalFor(inventory[0]?.code);
});

document.getElementById('btnCancelAddStock').addEventListener('click', () => {
  document.getElementById('addStockModal').classList.add('hidden');
});

document.getElementById('btnSaveAddStock').addEventListener('click', () => {
  const code = document.getElementById('restockItemSelect').value;
  const qty = parseInt(document.getElementById('restockQtyInput').value, 10) || 0;
  const item = inventory.find(i => i.code === code);

  if (item && qty > 0) {
    item.stock += qty;
    document.getElementById('addStockModal').classList.add('hidden');
    showToast(`Added ${qty} units of ${item.name} to shop stock.`);
    refreshAllScreens();
  }
});

// Supplier Order Handlers
function openPlaceOrderFor(itemCode) {
  const select = document.getElementById('orderItemSelect');
  select.innerHTML = '';
  inventory.forEach(i => {
    const opt = document.createElement('option');
    opt.value = i.code;
    opt.textContent = i.name;
    if (i.code === itemCode) opt.selected = true;
    select.appendChild(opt);
  });

  document.getElementById('placeOrderModal').classList.remove('hidden');
}

document.getElementById('btnOpenPlaceOrderModal').addEventListener('click', () => {
  openPlaceOrderFor(inventory[0]?.code);
});

document.getElementById('btnCancelPlaceOrder').addEventListener('click', () => {
  document.getElementById('placeOrderModal').classList.add('hidden');
});

document.getElementById('btnSavePlaceOrder').addEventListener('click', () => {
  const code = document.getElementById('orderItemSelect').value;
  const qty = parseInt(document.getElementById('orderQtyInput').value, 10) || 1;
  const days = parseInt(document.getElementById('orderDaysInput').value, 10) || 2;
  const item = inventory.find(i => i.code === code);

  if (item) {
    const newOrderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
    supplierOrders.unshift({
      id: newOrderId,
      itemCode: item.code,
      itemName: item.name,
      qty: qty,
      expectedInDays: days,
      status: 'On the Way'
    });

    document.getElementById('placeOrderModal').classList.add('hidden');
    showToast(`Supplier order ${newOrderId} recorded for ${qty}x ${item.name}.`);
    refreshAllScreens();
  }
});

function markOrderReceived(index) {
  const order = supplierOrders[index];
  if (!order || order.status === 'Arrived') return;

  const item = inventory.find(i => i.code === order.itemCode);
  if (item) {
    item.stock += order.qty;
    order.status = 'Arrived';
    showToast(`Order arrived! Added ${order.qty} units of ${item.name} to shop stock.`);
    refreshAllScreens();
  }
}

// Search Bar Handler
const searchElem = document.getElementById('searchInput');
if (searchElem) {
  searchElem.addEventListener('input', renderInventoryTable);
}

// Master Screen Refresh
function refreshAllScreens() {
  renderUrgentWarnings();
  populateSaleItemDropdown();
  renderInventoryTable();
  renderOrdersTable();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  setupSaleControls();
  refreshAllScreens();
});
