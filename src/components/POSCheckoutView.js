/**
 * POS Checkout Terminal Component (Pure Vanilla JavaScript)
 * Product catalog, barcode/search filtering, interactive cart, sound effects, receipt printing modal.
 */

import { renderIcon } from '../utils/icons.js';
import { soundFx } from '../utils/audioFeedback.js';

export function createPOSCheckoutView({ products = [], onProcessCheckout, initialSKU }) {
  const container = document.createElement('div');
  container.className = 'si-pos-layout';

  let cart = [];
  let searchTerm = '';
  let selectedCategory = 'ALL';
  let discountPercent = 0;
  let paymentMethod = 'CASH';

  let isConfirmOpen = false;
  let completedSale = null;
  let isProcessing = false;
  let errorMessage = '';

  // Auto-add initial SKU if supplied
  if (initialSKU) {
    const prod = products.find((p) => p.sku_code === initialSKU);
    if (prod && prod.quantity_on_hand > 0) {
      handleAddToCart(prod);
    }
  }

  function handleAddToCart(product) {
    if (product.quantity_on_hand <= 0) {
      soundFx.playError();
      return;
    }

    soundFx.playBeep();

    const existingIndex = cart.findIndex((item) => item.sku_code === product.sku_code);
    if (existingIndex >= 0) {
      const existing = cart[existingIndex];
      if (existing.quantity >= product.quantity_on_hand) {
        soundFx.playError();
        alert(`Cannot add more than the available ${product.quantity_on_hand} units in stock.`);
        return;
      }
      cart[existingIndex] = {
        ...existing,
        quantity: existing.quantity + 1,
        total: (existing.quantity + 1) * existing.unit_price,
      };
    } else {
      cart.push({
        sku_code: product.sku_code,
        product_name: product.product_name,
        quantity: 1,
        unit_price: product.unit_price,
        cost_price: product.cost_price,
        total: product.unit_price,
      });
    }

    render();
  }

  function handleUpdateQuantity(sku, delta) {
    soundFx.playClick();
    const itemIndex = cart.findIndex((i) => i.sku_code === sku);
    if (itemIndex === -1) return;

    const item = cart[itemIndex];
    const product = products.find((p) => p.sku_code === sku);
    const maxQty = product ? product.quantity_on_hand : 999;
    const newQty = item.quantity + delta;

    if (newQty > maxQty) {
      soundFx.playError();
      alert(`Only ${maxQty} units available in shop.`);
      return;
    }

    if (newQty <= 0) {
      cart.splice(itemIndex, 1);
    } else {
      cart[itemIndex] = {
        ...item,
        quantity: newQty,
        total: newQty * item.unit_price,
      };
    }

    render();
  }

  function handleRemoveFromCart(sku) {
    soundFx.playClick();
    cart = cart.filter((i) => i.sku_code !== sku);
    render();
  }

  function handleClearCart() {
    if (cart.length > 0 && confirm('Clear all items from the active order?')) {
      soundFx.playClick();
      cart = [];
      discountPercent = 0;
      render();
    }
  }

  function handleProceedToConfirm() {
    if (cart.length === 0) {
      soundFx.playError();
      return;
    }
    soundFx.playClick();
    errorMessage = '';
    isConfirmOpen = true;
    render();
  }

  async function handleFinalizeSale() {
    isProcessing = true;
    errorMessage = '';
    render();

    try {
      const checkoutPayload = cart.map((c) => {
        const prod = products.find((p) => p.sku_code === c.sku_code) || {
          sku_code: c.sku_code,
          product_name: c.product_name,
          category: 'Groceries',
          quantity_on_hand: c.quantity,
          safety_threshold: 5,
          lead_time_days: 2,
          weighted_velocity: 1,
          unit_price: c.unit_price,
          cost_price: c.cost_price,
          supplier_name: 'Local',
          updated_at: Date.now(),
        };
        return {
          product: prod,
          quantity: c.quantity,
        };
      });

      const res = await onProcessCheckout(checkoutPayload, 'I. Princewill');
      if (!res.success) {
        soundFx.playError();
        throw new Error(res.message);
      }

      soundFx.playCheckoutSuccess();

      const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
      const discountAmount = (subtotal * discountPercent) / 100;
      const taxableAmount = Math.max(0, subtotal - discountAmount);
      const tax = taxableAmount * 0.075;
      const grandTotal = taxableAmount + tax;

      const saleRecord = {
        transaction_id: res.transactionIds?.[0] || `TXN-${Date.now().toString().slice(-6)}`,
        timestamp: Date.now(),
        cashier: 'I. Princewill',
        payment_method: paymentMethod,
        items: [...cart],
        subtotal: subtotal,
        discount: discountAmount,
        tax: tax,
        total_amount: grandTotal,
      };

      isConfirmOpen = false;
      completedSale = saleRecord;
      cart = [];
      discountPercent = 0;
      render();
    } catch (err) {
      soundFx.playError();
      errorMessage = err instanceof Error ? err.message : 'Sale could not be processed.';
      render();
    } finally {
      isProcessing = false;
    }
  }

  function render() {
    const categories = ['ALL', ...Array.from(new Set(products.map((p) => p.category)))];

    const filteredProducts = products.filter((p) => {
      const matchesSearch =
        p.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.sku_code.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCat = selectedCategory === 'ALL' || p.category === selectedCategory;
      return matchesSearch && matchesCat;
    });

    const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
    const discountAmount = (subtotal * discountPercent) / 100;
    const taxableAmount = Math.max(0, subtotal - discountAmount);
    const tax = taxableAmount * 0.075;
    const grandTotal = taxableAmount + tax;
    const totalCartItemCount = cart.reduce((s, i) => s + i.quantity, 0);

    container.innerHTML = `
      <!-- Fixed Atop: Search & Category Filter Bar -->
      <div class="si-pos-topbar">
        <div style="display: flex; gap: 12px; align-items: center; width: 100%;">
          <div style="flex: 1; display: flex; align-items: center; background-color: var(--si-surface-low); border: 1px solid var(--si-outline-variant); border-radius: var(--si-radius-md); padding: 8px 14px; gap: 8px;">
            ${renderIcon('search', { size: 18, color: 'var(--si-outline)' })}
            <input
              type="text"
              id="posSearchInput"
              placeholder="Search products or scan barcode (F2)..."
              value="${searchTerm}"
              style="border: none; background: transparent; outline: none; width: 100%; font-size: 14px;"
            />
            ${
              searchTerm
                ? `
              <button type="button" id="posClearSearchBtn" style="color: var(--si-outline); background: none; border: none; cursor: pointer;">
                ${renderIcon('x', { size: 16 })}
              </button>
            `
                : ''
            }
          </div>
        </div>

        <!-- Category Filter Chips -->
        <div class="si-category-bar" style="display: flex; gap: 8px; overflow-x: auto; padding-top: 8px; padding-bottom: 2px;">
          ${categories
            .map(
              (cat) => `
            <button
              type="button"
              data-category="${cat}"
              class="si-pos-cat-pill"
              style="
                padding: 6px 14px;
                border-radius: var(--si-radius-full);
                font-size: 12px;
                font-weight: 700;
                white-space: nowrap;
                cursor: pointer;
                background-color: ${selectedCategory === cat ? 'var(--si-primary-container)' : 'var(--si-surface-low)'};
                color: ${selectedCategory === cat ? '#ffffff' : 'var(--si-on-surface-variant)'};
                border: 1px solid ${selectedCategory === cat ? 'var(--si-primary-container)' : 'var(--si-outline-variant)'};
              "
            >
              ${cat === 'ALL' ? 'All Items' : cat}
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      <!-- Main Split Layout (Desktop: Catalog Left, Cart Right; Mobile: Cart Top, Catalog Bottom) -->
      <div class="si-pos-main-split">
        <!-- Products Catalog -->
        <div class="si-pos-catalog">
          <div class="si-product-grid">
            ${
              filteredProducts.length === 0
                ? `
              <div style="grid-column: 1 / -1; padding: 48px 20px; text-align: center; color: var(--si-on-surface-variant);">
                ${renderIcon('package', { size: 36, color: 'var(--si-outline)', style: 'margin: 0 auto 12px;' })}
                <p style="font-weight: 700; font-size: 15px; color: var(--si-on-surface);">No Matching Products</p>
                <p style="font-size: 13px; margin-top: 4px;">Try modifying your search or select 'All Items'.</p>
              </div>
            `
                : filteredProducts
                    .map((product) => {
                      const isOutOfStock = product.quantity_on_hand <= 0;
                      const isLowStock = product.quantity_on_hand <= product.safety_threshold;

                      return `
                      <div
                        data-sku="${product.sku_code}"
                        class="si-product-card si-pos-add-product ${isOutOfStock ? 'disabled' : ''}"
                      >
                        <div class="si-product-thumb" style="overflow: hidden; position: relative;">
                          ${
                            product.image_url
                              ? `
                            <img
                              src="${product.image_url}"
                              alt="${product.product_name}"
                              class="si-product-img"
                              loading="lazy"
                            />
                          `
                              : `
                            <div style="display: flex; align-items: center; justify-content: center; width: 100%; height: 100%;">
                              ${renderIcon('package', { size: 40, color: '#3b82f6' })}
                            </div>
                          `
                          }
                          <span class="si-stock-tag ${isLowStock || isOutOfStock ? 'warning' : ''}">
                            ${isOutOfStock ? 'Out of Stock' : `${product.quantity_on_hand} in stock`}
                          </span>
                        </div>

                        <div class="si-product-info">
                          <div>
                            <div class="si-product-title">${product.product_name}</div>
                            <div class="si-product-code">${product.sku_code}</div>
                          </div>
                          <div class="si-product-price">
                            ₦${product.unit_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </div>
                        </div>
                      </div>
                    `;
                    })
                    .join('')
            }
          </div>
        </div>

        <!-- Active Current Order Cart Panel -->
        <div class="si-pos-cart-panel">
          <!-- Order Header -->
          <div
            style="
              padding: 14px 18px;
              border-bottom: 1px solid var(--si-outline-variant);
              display: flex;
              justify-content: space-between;
              align-items: center;
              background-color: var(--si-surface-bright);
              flex-shrink: 0;
            "
          >
            <div>
              <div style="display: flex; align-items: center; gap: 8px;">
                ${renderIcon('shopping-cart', { size: 18, color: 'var(--si-primary-container)' })}
                <h3 style="font-size: 15px; font-weight: 800; color: var(--si-on-surface); margin: 0;">Current Order</h3>
                <span class="si-badge si-badge-neutral">${totalCartItemCount} Items</span>
              </div>
              <div style="font-size: 11px; color: var(--si-on-surface-variant); margin-top: 2px;">
                Cashier: I. Princewill • Terminal 01
              </div>
            </div>

            <button
              type="button"
              id="posClearCartBtn"
              class="si-btn-outline"
              ${cart.length === 0 ? 'disabled' : ''}
              style="
                padding: 5px 10px;
                border-radius: var(--si-radius-md);
                font-size: 12px;
                color: var(--si-error);
                opacity: ${cart.length === 0 ? 0.4 : 1};
                display: flex;
                align-items: center;
                gap: 4px;
                background: none;
                border: 1px solid var(--si-outline-variant);
                cursor: pointer;
              "
              title="Clear Order"
            >
              ${renderIcon('trash-2', { size: 13 })} Clear
            </button>
          </div>

          <!-- Cart Itemized List -->
          <div class="si-cart-items-list">
            ${
              cart.length === 0
                ? `
              <div style="padding: 32px 16px; text-align: center; color: var(--si-on-surface-variant); margin: auto;">
                ${renderIcon('shopping-cart', { size: 32, color: 'var(--si-outline)', style: 'margin: 0 auto 8px;' })}
                <p style="font-weight: 700; font-size: 13px; color: var(--si-on-surface);">Your Cart is Empty</p>
                <p style="font-size: 11px; margin-top: 2px;">Select products or scan barcodes to begin sale.</p>
              </div>
            `
                : cart
                    .map((item) => {
                      const prodMatch = products.find((p) => p.sku_code === item.sku_code);
                      return `
                    <div class="si-cart-item-card">
                      <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px;">
                        ${
                          prodMatch?.image_url
                            ? `
                          <img
                            src="${prodMatch.image_url}"
                            alt="${item.product_name}"
                            style="width: 34px; height: 34px; border-radius: 6px; object-fit: cover; flex-shrink: 0;"
                          />
                        `
                            : ''
                        }
                        <div style="flex: 1; min-width: 0;">
                          <div style="font-weight: 700; font-size: 13px; color: var(--si-on-surface); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                            ${item.product_name}
                          </div>
                          <div style="font-size: 11px; color: var(--si-on-surface-variant); font-family: var(--si-font-mono);">
                            ${item.sku_code} • ₦${item.unit_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </div>
                        </div>
                        <div style="font-weight: 800; font-size: 13.5px; color: var(--si-on-surface); font-family: var(--si-font-data); flex-shrink: 0;">
                          ₦${item.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </div>
                      </div>

                      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 6px;">
                        <div class="si-stepper">
                          <button type="button" data-dec-sku="${item.sku_code}" class="si-cart-dec-btn">
                            ${renderIcon('minus', { size: 13 })}
                          </button>
                          <span style="font-size: 13px; font-weight: 700;">${item.quantity}</span>
                          <button type="button" data-inc-sku="${item.sku_code}" class="si-cart-inc-btn">
                            ${renderIcon('plus', { size: 13 })}
                          </button>
                        </div>

                        <button
                          type="button"
                          data-del-sku="${item.sku_code}"
                          class="si-cart-del-btn"
                          style="color: var(--si-outline); padding: 4px; background: none; border: none; cursor: pointer;"
                          title="Remove item"
                        >
                          ${renderIcon('trash-2', { size: 14 })}
                        </button>
                      </div>
                    </div>
                  `;
                    })
                    .join('')
            }
          </div>

          <!-- Checkout Calculation & Action Box -->
          <div class="si-cart-checkout-box">
            <div style="display: flex; flex-direction: column; gap: 5px; font-size: 13px;">
              <div style="display: flex; justify-content: space-between; color: var(--si-on-surface-variant);">
                <span>Subtotal</span>
                <span style="font-family: var(--si-font-data); font-weight: 600;">
                  ₦${subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>

              ${
                discountPercent > 0
                  ? `
                <div style="display: flex; justify-content: space-between; color: var(--si-success);">
                  <span>Discount (${discountPercent}%)</span>
                  <span style="font-family: var(--si-font-data); font-weight: 600;">
                    -₦${discountAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              `
                  : ''
              }

              <div style="display: flex; justify-content: space-between; color: var(--si-on-surface-variant);">
                <span>VAT / Sales Tax (7.5%)</span>
                <span style="font-family: var(--si-font-data); font-weight: 600;">
                  ₦${tax.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div
                style="
                  display: flex;
                  justify-content: space-between;
                  border-top: 1.5px dashed var(--si-outline-variant);
                  padding-top: 8px;
                  margin-top: 3px;
                  font-size: 17px;
                  font-weight: 800;
                  color: var(--si-on-surface);
                "
              >
                <span>Total Due</span>
                <span style="color: var(--si-primary-container); font-family: var(--si-font-data);">
                  ₦${grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <!-- Quick Modifiers -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
              <button
                type="button"
                id="posDiscountBtn"
                class="si-btn si-btn-outline"
                style="padding: 6px 10px; font-size: 12px;"
              >
                ${renderIcon('percent', { size: 14 })} Discount
              </button>
              <button
                type="button"
                id="posHoldOrderBtn"
                class="si-btn si-btn-outline"
                style="padding: 6px 10px; font-size: 12px;"
              >
                ${renderIcon('pause-circle', { size: 14 })} Hold Order
              </button>
            </div>

            <!-- Big Primary Checkout Button -->
            <button
              type="button"
              id="posProceedCheckoutBtn"
              ${cart.length === 0 ? 'disabled' : ''}
              class="si-btn si-btn-primary"
              style="
                padding: 13px;
                font-size: 15px;
                font-weight: 800;
                border-radius: var(--si-radius-md);
                opacity: ${cart.length === 0 ? 0.5 : 1};
              "
            >
              Sell Items (₦${grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })})
            </button>
          </div>
        </div>
      </div>

      <!-- Sale Confirmation Modal -->
      ${
        isConfirmOpen
          ? `
        <div class="si-modal-backdrop">
          <div class="si-modal-content">
            <div class="si-modal-header">
              <h3 style="display: flex; align-items: center; gap: 8px; margin: 0; font-size: 17px; font-weight: 800;">
                ${renderIcon('receipt', { size: 20, color: 'var(--si-primary-container)' })}
                Confirm Retail Sale
              </h3>
              <button type="button" id="closeConfirmModalBtn" style="color: var(--si-outline); background: none; border: none; cursor: pointer;">
                ${renderIcon('x', { size: 20 })}
              </button>
            </div>

            <div class="si-modal-body">
              ${
                errorMessage
                  ? `
                <div style="background-color: var(--si-error-container); color: var(--si-on-error-container); padding: 10px 14px; border-radius: 8px; font-size: 13px; display: flex; align-items: center; gap: 8px;">
                  ${renderIcon('alert-circle', { size: 16 })}
                  <span>${errorMessage}</span>
                </div>
              `
                  : ''
              }

              <div>
                <label style="font-size: 13px; font-weight: 700; display: block; margin-bottom: 8px;">
                  Payment Method
                </label>
                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px;">
                  ${[
                    { id: 'CASH', label: 'Cash', icon: 'banknote' },
                    { id: 'CARD', label: 'Card / POS', icon: 'credit-card' },
                    { id: 'TRANSFER', label: 'Bank Transfer', icon: 'receipt' },
                  ]
                    .map(
                      (m) => `
                    <button
                      type="button"
                      data-payment-method="${m.id}"
                      class="si-payment-method-btn"
                      style="
                        padding: 10px;
                        border-radius: 8px;
                        border: 2px solid ${paymentMethod === m.id ? 'var(--si-primary-container)' : 'var(--si-outline-variant)'};
                        background-color: ${paymentMethod === m.id ? 'var(--si-surface-low)' : '#ffffff'};
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        gap: 6px;
                        font-size: 12px;
                        font-weight: 700;
                        cursor: pointer;
                        color: ${paymentMethod === m.id ? 'var(--si-primary-container)' : 'var(--si-on-surface)'};
                      "
                    >
                      ${renderIcon(m.icon, { size: 18 })}
                      ${m.label}
                    </button>
                  `
                    )
                    .join('')}
                </div>
              </div>

              <!-- Breakdown -->
              <div style="background-color: var(--si-surface-low); padding: 14px; border-radius: 8px; font-size: 13px; display: flex; flex-direction: column; gap: 6px;">
                <div style="display: flex; justify-content: space-between;">
                  <span>Total Items to Sell:</span>
                  <strong>${totalCartItemCount} Units (${cart.length} Items)</strong>
                </div>
                <div style="display: flex; justify-content: space-between;">
                  <span>Total Amount Due:</span>
                  <strong style="color: var(--si-primary-container); font-size: 15px;">
                    ₦${grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </strong>
                </div>
              </div>
            </div>

            <div class="si-modal-footer">
              <button
                type="button"
                id="cancelConfirmModalBtn"
                class="si-btn si-btn-outline"
              >
                Cancel
              </button>
              <button
                type="button"
                id="finalizeSaleBtn"
                ${isProcessing ? 'disabled' : ''}
                class="si-btn si-btn-primary"
                style="font-weight: 800;"
              >
                ${isProcessing ? 'Recording Sale...' : 'Confirm & Print Receipt'}
              </button>
            </div>
          </div>
        </div>
      `
          : ''
      }

      <!-- Printable Receipt Modal -->
      ${
        completedSale
          ? `
        <div class="si-modal-backdrop">
          <div class="si-modal-content" style="max-width: 420px; background: #f8fafc;">
            <div class="si-receipt-card">
              <div class="si-receipt-body">
                <div style="text-align: center; border-bottom: 1px dashed #94a3b8; padding-bottom: 12px; margin-bottom: 12px;">
                  <div style="width: 32px; height: 32px; border-radius: 6px; background: #2563eb; color: #fff; margin: 0 auto 6px; display: flex; align-items: center; justify-content: center; font-weight: bold;">
                    SI
                  </div>
                  <h3 style="font-size: 16px; font-weight: 800;">SMARTINV ENTERPRISE</h3>
                  <p style="font-size: 11px; color: #64748b;">Official Sales Receipt</p>
                  <p style="font-size: 11px; color: #64748b; font-family: monospace; margin-top: 4px;">
                    Order ID: ${completedSale.transaction_id}
                  </p>
                  <p style="font-size: 10px; color: #94a3b8;">
                    ${new Date(completedSale.timestamp).toLocaleString()}
                  </p>
                </div>

                <!-- Items -->
                <div style="display: flex; flex-direction: column; gap: 6px; font-size: 12px; border-bottom: 1px dashed #94a3b8; padding-bottom: 12px; margin-bottom: 12px;">
                  ${completedSale.items
                    .map(
                      (item) => `
                    <div style="display: flex; justify-content: space-between;">
                      <div>
                        <span>${item.product_name}</span>
                        <span style="color: #64748b; font-size: 11px; margin-left: 4px;">x${item.quantity}</span>
                      </div>
                      <span style="font-family: monospace; font-weight: bold;">
                        ₦${item.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  `
                    )
                    .join('')}
                </div>

                <!-- Totals -->
                <div style="display: flex; flex-direction: column; gap: 4px; font-size: 12px; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 12px;">
                  <div style="display: flex; justify-content: space-between; color: #64748b;">
                    <span>Subtotal</span>
                    <span>₦${completedSale.subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  ${
                    completedSale.discount > 0
                      ? `
                    <div style="display: flex; justify-content: space-between; color: #16a34a;">
                      <span>Discount</span>
                      <span>-₦${completedSale.discount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                    </div>
                  `
                      : ''
                  }
                  <div style="display: flex; justify-content: space-between; color: #64748b;">
                    <span>VAT (7.5%)</span>
                    <span>₦${completedSale.tax.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div style="display: flex; justify-content: space-between; font-size: 16px; font-weight: 800; margin-top: 4px;">
                    <span>TOTAL PAID (₦)</span>
                    <span>₦${completedSale.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div style="font-size: 11px; color: #64748b; margin-top: 2px;">
                    Payment: <strong>${completedSale.payment_method}</strong> • Cashier: ${completedSale.cashier}
                  </div>
                </div>

                <div style="text-align: center; font-size: 11px; color: #94a3b8;">
                  Thank you for your patronage!
                </div>
              </div>
            </div>

            <div class="si-modal-footer" style="justify-content: space-between;">
              <button
                type="button"
                id="posPrintReceiptBtn"
                class="si-btn si-btn-outline"
                style="display: flex; align-items: center; gap: 6px;"
              >
                ${renderIcon('printer', { size: 16 })} Print Receipt
              </button>
              <button
                type="button"
                id="posDoneReceiptBtn"
                class="si-btn si-btn-primary"
              >
                ${renderIcon('check-circle', { size: 16 })} Done / Next Sale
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
    const searchInput = container.querySelector('#posSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchTerm = e.target.value;
        render();
        const input = container.querySelector('#posSearchInput');
        if (input) {
          input.focus();
          input.setSelectionRange(input.value.length, input.value.length);
        }
      });
    }

    const clearSearchBtn = container.querySelector('#posClearSearchBtn');
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', () => {
        searchTerm = '';
        render();
      });
    }

    container.querySelectorAll('.si-pos-cat-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFx.playClick();
        selectedCategory = btn.getAttribute('data-category');
        render();
      });
    });

    container.querySelectorAll('.si-pos-add-product').forEach((card) => {
      card.addEventListener('click', () => {
        const sku = card.getAttribute('data-sku');
        const prod = products.find((p) => p.sku_code === sku);
        if (prod && prod.quantity_on_hand > 0) {
          handleAddToCart(prod);
        }
      });
    });

    const clearCartBtn = container.querySelector('#posClearCartBtn');
    if (clearCartBtn) {
      clearCartBtn.addEventListener('click', handleClearCart);
    }

    container.querySelectorAll('.si-cart-inc-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sku = btn.getAttribute('data-inc-sku');
        if (sku) handleUpdateQuantity(sku, 1);
      });
    });

    container.querySelectorAll('.si-cart-dec-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sku = btn.getAttribute('data-dec-sku');
        if (sku) handleUpdateQuantity(sku, -1);
      });
    });

    container.querySelectorAll('.si-cart-del-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const sku = btn.getAttribute('data-del-sku');
        if (sku) handleRemoveFromCart(sku);
      });
    });

    const discBtn = container.querySelector('#posDiscountBtn');
    if (discBtn) {
      discBtn.addEventListener('click', () => {
        const disc = prompt('Enter discount percentage (e.g. 5 or 10):', '5');
        if (disc !== null) {
          soundFx.playClick();
          discountPercent = Math.min(100, Math.max(0, parseFloat(disc) || 0));
          render();
        }
      });
    }

    const holdBtn = container.querySelector('#posHoldOrderBtn');
    if (holdBtn) {
      holdBtn.addEventListener('click', () => {
        soundFx.playClick();
        alert('Order placed on temporary hold.');
      });
    }

    const checkoutBtn = container.querySelector('#posProceedCheckoutBtn');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', handleProceedToConfirm);
    }

    const closeConfirmBtn = container.querySelector('#closeConfirmModalBtn');
    const cancelConfirmBtn = container.querySelector('#cancelConfirmModalBtn');
    if (closeConfirmBtn) {
      closeConfirmBtn.addEventListener('click', () => {
        soundFx.playClick();
        isConfirmOpen = false;
        render();
      });
    }
    if (cancelConfirmBtn) {
      cancelConfirmBtn.addEventListener('click', () => {
        soundFx.playClick();
        isConfirmOpen = false;
        render();
      });
    }

    container.querySelectorAll('.si-payment-method-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundFx.playClick();
        paymentMethod = btn.getAttribute('data-payment-method');
        render();
      });
    });

    const finalizeBtn = container.querySelector('#finalizeSaleBtn');
    if (finalizeBtn) {
      finalizeBtn.addEventListener('click', handleFinalizeSale);
    }

    const printReceiptBtn = container.querySelector('#posPrintReceiptBtn');
    if (printReceiptBtn) {
      printReceiptBtn.addEventListener('click', () => {
        soundFx.playClick();
        window.print();
      });
    }

    const doneReceiptBtn = container.querySelector('#posDoneReceiptBtn');
    if (doneReceiptBtn) {
      doneReceiptBtn.addEventListener('click', () => {
        soundFx.playClick();
        completedSale = null;
        render();
      });
    }
  }

  render();

  return {
    element: container,
    update(props) {
      if (props.products !== undefined) products = props.products;
      if (props.initialSKU !== undefined && props.initialSKU !== initialSKU) {
        initialSKU = props.initialSKU;
        if (initialSKU) {
          const prod = products.find((p) => p.sku_code === initialSKU);
          if (prod && prod.quantity_on_hand > 0) {
            handleAddToCart(prod);
          }
        }
      }
      render();
    },
  };
}
