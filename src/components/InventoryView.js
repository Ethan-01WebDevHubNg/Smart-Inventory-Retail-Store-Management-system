/**
 * Master Inventory Ledger View (Pure Vanilla JavaScript)
 * Product catalog, image capture/upload, stock replenishment modal, CSV catalog export.
 */

import { renderIcon } from '../utils/icons.js';

export function createInventoryView({
  products = [],
  onSaveProduct,
  onDeleteProduct,
  onRestockProduct,
}) {
  const container = document.createElement('div');
  container.className = 'si-canvas';

  let searchTerm = '';
  let selectedCategory = 'ALL';

  // Modals
  let isAddEditOpen = false;
  let editingProduct = null;
  let isRestockOpen = false;
  let restockSKU = '';
  let restockQty = 50;
  let restockNotes = 'Supplier Stock Delivery';

  // Camera & Image
  let isCameraActive = false;
  let cameraError = '';
  let currentStream = null;

  // Form State
  let formData = {
    sku_code: '',
    product_name: '',
    category: 'Groceries',
    quantity_on_hand: 20,
    safety_threshold: 10,
    lead_time_days: 3,
    unit_price: 650,
    cost_price: 500,
    supplier_name: 'Standard Wholesale Co',
    image_url: '',
  };

  let formError = '';

  function stopCameraStream() {
    if (currentStream) {
      currentStream.getTracks().forEach((track) => track.stop());
      currentStream = null;
    }
    isCameraActive = false;
    cameraError = '';
  }

  async function handleStartCamera() {
    cameraError = '';
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access is not supported in this browser environment.');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      currentStream = stream;
      isCameraActive = true;
      render();
      const videoEl = container.querySelector('#inventoryCameraVideo');
      if (videoEl) {
        videoEl.srcObject = stream;
      }
    } catch (err) {
      cameraError = err instanceof Error ? err.message : 'Unable to access device camera.';
      isCameraActive = false;
      render();
    }
  }

  function handleCapturePhoto() {
    const videoEl = container.querySelector('#inventoryCameraVideo');
    if (!videoEl) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoEl.videoWidth || 640;
    canvas.height = videoEl.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      formData.image_url = dataUrl;
      stopCameraStream();
      render();
    }
  }

  function handleFileUpload(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPEG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      const result = loadEvt.target?.result;
      if (result) {
        formData.image_url = result;
        render();
      }
    };
    reader.readAsDataURL(file);
  }

  function handleOpenAdd() {
    stopCameraStream();
    editingProduct = null;
    formData = {
      sku_code: `ITEM-${Math.floor(100 + Math.random() * 900)}`,
      product_name: '',
      category: 'Groceries',
      quantity_on_hand: 25,
      safety_threshold: 10,
      lead_time_days: 3,
      unit_price: 1000,
      cost_price: 750,
      supplier_name: 'Local Distributor',
      image_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60',
    };
    formError = '';
    isAddEditOpen = true;
    render();
  }

  function handleOpenEdit(product) {
    stopCameraStream();
    editingProduct = product;
    formData = {
      sku_code: product.sku_code,
      product_name: product.product_name,
      category: product.category,
      quantity_on_hand: product.quantity_on_hand,
      safety_threshold: product.safety_threshold,
      lead_time_days: product.lead_time_days,
      unit_price: product.unit_price,
      cost_price: product.cost_price,
      supplier_name: product.supplier_name,
      image_url: product.image_url || '',
    };
    formError = '';
    isAddEditOpen = true;
    render();
  }

  function handleOpenRestock(sku) {
    restockSKU = sku;
    restockQty = 50;
    restockNotes = 'Supplier Stock Delivery';
    isRestockOpen = true;
    render();
  }

  function handleExportCSV() {
    const headers = [
      'Item Code',
      'Item Name',
      'Category',
      'Units in Shop',
      'Low Stock Level',
      'Supplier Delivery Days',
      'Selling Price (NGN)',
      'Cost Price (NGN)',
      'Supplier Name',
    ];
    const rows = products.map((p) => [
      p.sku_code,
      `"${p.product_name.replace(/"/g, '""')}"`,
      p.category,
      p.quantity_on_hand,
      p.safety_threshold,
      p.lead_time_days,
      p.unit_price,
      p.cost_price,
      `"${p.supplier_name.replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SmartInv_Master_Catalog_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function render() {
    const categories = ['ALL', ...Array.from(new Set(products.map((p) => p.category)))];

    const filteredProducts = products.filter((p) => {
      const matchesSearch =
        p.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.sku_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.supplier_name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCat = selectedCategory === 'ALL' || p.category === selectedCategory;
      return matchesSearch && matchesCat;
    });

    const totalSKUs = products.length;
    const totalStockUnits = products.reduce((acc, p) => acc + p.quantity_on_hand, 0);
    const lowStockCount = products.filter((p) => p.quantity_on_hand <= p.safety_threshold).length;
    const totalValuation = products.reduce((acc, p) => acc + p.quantity_on_hand * p.unit_price, 0);
    const totalCostBasis = products.reduce((acc, p) => acc + p.quantity_on_hand * p.cost_price, 0);

    const matchingRestockProduct = products.find((p) => p.sku_code === restockSKU);

    container.innerHTML = `
      <!-- Header -->
      <div class="si-page-header">
        <div>
          <h1>Master Stock Ledger</h1>
          <p>Complete product catalog, pricing in Naira (₦), vendor details, and unit records.</p>
        </div>

        <div style="display: flex; gap: 10px;">
          <button type="button" id="inventoryExportCsvBtn" class="si-btn si-btn-outline">
            ${renderIcon('download', { size: 16 })}
            <span>Export Catalog (CSV)</span>
          </button>
          <button type="button" id="inventoryOpenAddBtn" class="si-btn si-btn-primary">
            ${renderIcon('plus', { size: 16 })}
            <span>Add New Item</span>
          </button>
        </div>
      </div>

      <!-- 4 Bento Statistics Cards -->
      <div class="si-bento-grid">
        <div class="si-bento-card">
          <div class="si-bento-top">
            ${renderIcon('package', { size: 22, color: 'var(--si-primary-container)' })}
            <span class="si-bento-tag">Active Catalog</span>
          </div>
          <div>
            <span class="si-bento-label">Registered Stock Items</span>
            <div class="si-bento-value primary">${totalSKUs} Items</div>
          </div>
        </div>

        <div class="si-bento-card">
          <div class="si-bento-top">
            ${renderIcon('truck', { size: 22, color: '#059669' })}
            <span class="si-bento-tag success">In-Store Volume</span>
          </div>
          <div>
            <span class="si-bento-label">Total Units on Hand</span>
            <div class="si-bento-value success">${totalStockUnits.toLocaleString()} Units</div>
          </div>
        </div>

        <div class="si-bento-card">
          <div class="si-bento-top">
            ${renderIcon('alert-triangle', { size: 22, color: 'var(--si-error)' })}
            <span class="si-bento-tag error">Requires Action</span>
          </div>
          <div>
            <span class="si-bento-label">Low Stock Alerts</span>
            <div class="si-bento-value error">${lowStockCount} Items</div>
          </div>
        </div>

        <div class="si-bento-card">
          <div class="si-bento-top">
            ${renderIcon('credit-card', { size: 22, color: '#059669' })}
            <span class="si-bento-tag success">Cost Basis: ₦${totalCostBasis.toLocaleString()}</span>
          </div>
          <div>
            <span class="si-bento-label">Inventory Valuation</span>
            <div class="si-bento-value success">
              ₦${totalValuation.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>

      <!-- Filter and Search Controls -->
      <div class="si-card" style="padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px;">
        <div class="si-header-search" style="width: 320px;">
          ${renderIcon('search', { size: 16, color: 'var(--si-outline)' })}
          <input
            type="text"
            id="invSearchInput"
            placeholder="Search item name, code, or supplier..."
            value="${searchTerm}"
          />
          ${
            searchTerm
              ? `
            <button type="button" id="invClearSearchBtn" style="color: var(--si-outline);">
              ${renderIcon('x', { size: 14 })}
            </button>
          `
              : ''
          }
        </div>

        <div class="si-category-bar" style="display: flex; align-items: center; gap: 8px; overflow-x: auto;">
          <span style="font-size: 12px; font-weight: 700; color: var(--si-on-surface-variant); white-space: nowrap;">
            Category:
          </span>
          ${categories
            .map(
              (cat) => `
            <button
              type="button"
              data-inv-category="${cat}"
              class="si-inv-cat-pill"
              style="
                padding: 6px 12px;
                border-radius: var(--si-radius-sm);
                font-size: 12px;
                font-weight: 700;
                white-space: nowrap;
                background-color: ${selectedCategory === cat ? 'var(--si-primary-container)' : 'var(--si-surface-low)'};
                color: ${selectedCategory === cat ? '#ffffff' : 'var(--si-on-surface-variant)'};
                border: 1px solid ${selectedCategory === cat ? 'var(--si-primary-container)' : 'var(--si-outline-variant)'};
              "
            >
              ${cat}
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      <!-- Master Ledger Table -->
      <div class="si-card">
        <div class="si-table-container">
          <table class="si-table">
            <thead>
              <tr>
                <th>Item Code</th>
                <th>Photo & Item Name</th>
                <th style="text-align: right;">Units in Shop</th>
                <th style="text-align: right;">Low Stock Trigger</th>
                <th style="text-align: right;">Delivery Days</th>
                <th style="text-align: right;">Selling Price (₦)</th>
                <th style="text-align: right;">Cost Price (₦)</th>
                <th>Supplier / Vendor</th>
                <th style="text-align: center;">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filteredProducts
                .map((product) => {
                  const isBreachingSafety = product.quantity_on_hand <= product.safety_threshold;
                  return `
                  <tr class="${isBreachingSafety ? 'row-critical' : ''}">
                    <td style="font-family: var(--si-font-mono); font-weight: 700; fontSize: 13px;">
                      ${product.sku_code}
                    </td>
                    <td>
                      <div style="display: flex; align-items: center; gap: 12px;">
                        ${
                          product.image_url
                            ? `
                          <img
                            src="${product.image_url}"
                            alt="${product.product_name}"
                            class="si-ledger-thumb"
                            loading="lazy"
                          />
                        `
                            : `
                          <div
                            class="si-ledger-thumb"
                            style="display: flex; align-items: center; justify-content: center; color: var(--si-primary-container);"
                          >
                            ${renderIcon('package', { size: 22 })}
                          </div>
                        `
                        }
                        <div>
                          <div style="font-weight: 700; color: var(--si-on-surface);">${product.product_name}</div>
                          <span class="si-badge si-badge-neutral" style="font-size: 10px; margin-top: 2px;">
                            ${product.category}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td style="text-align: right;">
                      <span
                        class="si-badge ${isBreachingSafety ? 'si-badge-critical' : 'si-badge-healthy'}"
                        style="font-family: var(--si-font-data); font-size: 13px;"
                      >
                        ${product.quantity_on_hand} units
                      </span>
                    </td>
                    <td style="text-align: right; font-family: var(--si-font-data); color: var(--si-on-surface-variant);">
                      ${product.safety_threshold} units
                    </td>
                    <td style="text-align: right; font-family: var(--si-font-data); color: var(--si-on-surface-variant);">
                      ${product.lead_time_days} days
                    </td>
                    <td style="text-align: right; font-family: var(--si-font-data); font-weight: 800; color: var(--si-on-surface);">
                      ₦${product.unit_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td style="text-align: right; font-family: var(--si-font-data); color: var(--si-on-surface-variant);">
                      ₦${product.cost_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td style="font-size: 13px; color: var(--si-on-surface-variant); max-width: 160px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                      ${product.supplier_name}
                    </td>
                    <td style="text-align: center;">
                      <div style="display: flex; align-items: center; justify-content: center; gap: 6px;">
                        <button
                          type="button"
                          data-restock-sku="${product.sku_code}"
                          class="si-btn si-btn-success si-inv-restock-btn"
                          style="padding: 4px 8px; font-size: 11px; border-radius: var(--si-radius-sm);"
                          title="Add stock delivery"
                        >
                          ${renderIcon('plus-circle', { size: 13 })}
                          <span>+ Stock</span>
                        </button>
                        <button
                          type="button"
                          data-edit-sku="${product.sku_code}"
                          class="si-icon-btn si-inv-edit-btn"
                          style="width: 28px; height: 28px;"
                          title="Edit Item"
                        >
                          ${renderIcon('edit-2', { size: 14 })}
                        </button>
                        <button
                          type="button"
                          data-del-sku="${product.sku_code}"
                          class="si-icon-btn si-inv-del-btn"
                          style="width: 28px; height: 28px; color: var(--si-error);"
                          title="Delete Item"
                        >
                          ${renderIcon('trash-2', { size: 14 })}
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Add / Edit Modal -->
      ${
        isAddEditOpen
          ? `
        <div class="si-modal-backdrop">
          <div class="si-modal-content" style="max-width: 640px;">
            <div class="si-modal-header">
              <h3>${editingProduct ? 'Edit Catalog Item' : 'Add New Item to Shop'}</h3>
              <button type="button" id="closeAddEditModalBtn" style="color: var(--si-outline);">
                ${renderIcon('x', { size: 20 })}
              </button>
            </div>

            ${
              formError
                ? `
              <div style="background-color: var(--si-error-container); color: var(--si-on-error-container); padding: 10px 14px; margin: 16px 24px 0; border-radius: 8px; font-size: 12px; display: flex; align-items: center; gap: 8px;">
                ${renderIcon('alert-circle', { size: 16 })}
                <span>${formError}</span>
              </div>
            `
                : ''
            }

            <form id="inventoryProductForm">
              <div class="si-modal-body">
                <!-- Photography Section -->
                <div style="padding: 14px; border-radius: var(--si-radius-md); background-color: var(--si-surface-low); border: 1px solid var(--si-outline-variant); margin-bottom: 8px;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                    <div style="display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 700; color: var(--si-on-surface);">
                      ${renderIcon('camera', { size: 16, color: 'var(--si-primary-container)' })}
                      <span>Product Photography / Sourced Image</span>
                    </div>
                    ${
                      formData.image_url && !isCameraActive
                        ? `
                      <button
                        type="button"
                        id="invRemovePhotoBtn"
                        style="font-size: 11px; color: var(--si-error); font-weight: 700;"
                      >
                        Remove Photo
                      </button>
                    `
                        : ''
                    }
                  </div>

                  ${
                    isCameraActive
                      ? `
                    <div style="display: flex; flex-direction: column; gap: 10px;">
                      <div class="si-camera-viewfinder">
                        <video id="inventoryCameraVideo" autoplay playsinline muted class="si-camera-video"></video>
                      </div>
                      <div style="display: flex; gap: 8px;">
                        <button
                          type="button"
                          id="invCapturePhotoBtn"
                          class="si-btn si-btn-primary"
                          style="flex: 1; font-weight: 800;"
                        >
                          ${renderIcon('camera', { size: 16 })}
                          <span>Capture Photo Now</span>
                        </button>
                        <button
                          type="button"
                          id="invCancelCameraBtn"
                          class="si-btn si-btn-outline"
                        >
                          Cancel Camera
                        </button>
                      </div>
                    </div>
                  `
                      : `
                    <div>
                      ${
                        formData.image_url
                          ? `
                        <div class="si-photo-preview-box" style="margin-bottom: 10px;">
                          <img src="${formData.image_url}" alt="Product Preview" />
                        </div>
                      `
                          : `
                        <div class="si-photo-preview-box" style="margin-bottom: 10px;">
                          <div style="text-align: center; color: var(--si-on-surface-variant);">
                            ${renderIcon('image', { size: 32, color: 'var(--si-outline)', style: 'margin: 0 auto 6px;' })}
                            <p style="font-size: 12px; font-weight: 600;">No Photo Attached</p>
                            <p style="font-size: 11px; margin-top: 2px;">Take a picture with your camera or upload from device.</p>
                          </div>
                        </div>
                      `
                      }

                      ${
                        cameraError
                          ? `
                        <div style="font-size: 12px; color: var(--si-error); margin-bottom: 8px;">
                          ${cameraError}
                        </div>
                      `
                          : ''
                      }

                      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                        <button
                          type="button"
                          id="invStartCameraBtn"
                          class="si-btn si-btn-outline"
                          style="flex: 1; min-width: 130px; font-size: 12px;"
                        >
                          ${renderIcon('camera', { size: 14 })}
                          <span>Take Photo</span>
                        </button>

                        <input
                          id="invFileUploadInput"
                          type="file"
                          accept="image/*"
                          style="display: none;"
                        />
                        <button
                          type="button"
                          id="invTriggerUploadBtn"
                          class="si-btn si-btn-outline"
                          style="flex: 1; min-width: 130px; font-size: 12px;"
                        >
                          ${renderIcon('upload', { size: 14 })}
                          <span>Upload File</span>
                        </button>
                      </div>

                      <div style="margin-top: 8px;">
                        <input
                          type="url"
                          id="invImageUrlInput"
                          placeholder="Or paste image URL (https://...)"
                          value="${formData.image_url}"
                          class="si-input"
                          style="font-size: 12px; padding: 6px 10px;"
                        />
                      </div>
                    </div>
                  `
                  }
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                  <div class="si-form-group">
                    <label>Item Code (SKU)</label>
                    <input
                      type="text"
                      id="invFormSKU"
                      ${editingProduct ? 'disabled' : ''}
                      value="${formData.sku_code}"
                      class="si-input"
                      style="text-transform: uppercase; font-family: var(--si-font-mono); font-weight: 700;"
                      required
                    />
                  </div>

                  <div class="si-form-group">
                    <label>Category</label>
                    <input
                      type="text"
                      id="invFormCategory"
                      value="${formData.category}"
                      class="si-input"
                      required
                    />
                  </div>
                </div>

                <div class="si-form-group">
                  <label>Product / Item Name</label>
                  <input
                    type="text"
                    id="invFormName"
                    placeholder="e.g. Peak Evaporated Milk (160g)"
                    value="${formData.product_name}"
                    class="si-input"
                    required
                  />
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px;">
                  <div class="si-form-group">
                    <label>Units in Stock</label>
                    <input
                      type="number"
                      id="invFormQty"
                      min="0"
                      value="${formData.quantity_on_hand}"
                      class="si-input"
                      required
                    />
                  </div>
                  <div class="si-form-group">
                    <label>Low Warning</label>
                    <input
                      type="number"
                      id="invFormSafety"
                      min="0"
                      value="${formData.safety_threshold}"
                      class="si-input"
                      required
                    />
                  </div>
                  <div class="si-form-group">
                    <label>Delivery Days</label>
                    <input
                      type="number"
                      id="invFormLeadTime"
                      min="1"
                      value="${formData.lead_time_days}"
                      class="si-input"
                      required
                    />
                  </div>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                  <div class="si-form-group">
                    <label>Selling Price (₦)</label>
                    <input
                      type="number"
                      id="invFormUnitPrice"
                      step="0.01"
                      min="0"
                      value="${formData.unit_price}"
                      class="si-input"
                      style="font-weight: 700;"
                      required
                    />
                  </div>
                  <div class="si-form-group">
                    <label>Cost Price (₦)</label>
                    <input
                      type="number"
                      id="invFormCostPrice"
                      step="0.01"
                      min="0"
                      value="${formData.cost_price}"
                      class="si-input"
                      required
                    />
                  </div>
                </div>

                <div class="si-form-group">
                  <label>Supplier / Vendor Name</label>
                  <input
                    type="text"
                    id="invFormSupplier"
                    placeholder="e.g. Standard Wholesale Co"
                    value="${formData.supplier_name}"
                    class="si-input"
                    required
                  />
                </div>
              </div>

              <div class="si-modal-footer">
                <button
                  type="button"
                  id="invCancelAddEditBtn"
                  class="si-btn si-btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" class="si-btn si-btn-primary">
                  ${editingProduct ? 'Save Changes' : 'Save New Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      `
          : ''
      }

      <!-- Restock Delivery Modal -->
      ${
        isRestockOpen
          ? `
        <div class="si-modal-backdrop">
          <div class="si-modal-content">
            <div class="si-modal-header">
              <h3 style="display: flex; align-items: center; gap: 8px;">
                ${renderIcon('truck', { size: 20, color: '#059669' })}
                Add Delivered Stock (${restockSKU})
              </h3>
              <button type="button" id="closeRestockModalBtn" style="color: var(--si-outline);">
                ${renderIcon('x', { size: 20 })}
              </button>
            </div>

            <form id="restockDeliveryForm">
              <div class="si-modal-body">
                ${
                  matchingRestockProduct
                    ? `
                  <div style="display: flex; align-items: center; gap: 12px; padding: 12px; background-color: var(--si-surface-low); border-radius: var(--si-radius-md); border: 1px solid var(--si-outline-variant); margin-bottom: 14px;">
                    ${
                      matchingRestockProduct.image_url
                        ? `
                      <img
                        src="${matchingRestockProduct.image_url}"
                        alt="${matchingRestockProduct.product_name}"
                        class="si-ledger-thumb"
                      />
                    `
                        : `
                      <div class="si-ledger-thumb" style="display: flex; align-items: center; justify-content: center;">
                        ${renderIcon('package', { size: 20, color: 'var(--si-primary-container)' })}
                      </div>
                    `
                    }
                    <div>
                      <strong style="font-size: 14px; color: var(--si-on-surface);">
                        ${matchingRestockProduct.product_name}
                      </strong>
                      <div style="font-size: 12px; color: var(--si-on-surface-variant); margin-top: 2px;">
                        Current in Shop: <strong>${matchingRestockProduct.quantity_on_hand} units</strong> • Vendor: ${matchingRestockProduct.supplier_name}
                      </div>
                    </div>
                  </div>
                `
                    : ''
                }

                <div class="si-form-group">
                  <label>Units Received / Delivered</label>
                  <input
                    type="number"
                    id="restockDeliveryQty"
                    min="1"
                    value="${restockQty}"
                    class="si-input"
                    style="font-size: 18px; font-weight: 800;"
                    required
                  />
                </div>

                <div class="si-form-group">
                  <label>Delivery Note / Invoice Reference</label>
                  <input
                    type="text"
                    id="restockDeliveryNotes"
                    value="${restockNotes}"
                    class="si-input"
                    required
                  />
                </div>
              </div>

              <div class="si-modal-footer">
                <button type="button" id="cancelRestockModalBtn" class="si-btn si-btn-outline">
                  Cancel
                </button>
                <button type="submit" class="si-btn si-btn-success" style="font-weight: 800;">
                  Add to Shop Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      `
          : ''
      }
    `;

    attachEvents();
  }

  function attachEvents() {
    const exportBtn = container.querySelector('#inventoryExportCsvBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', handleExportCSV);
    }

    const openAddBtn = container.querySelector('#inventoryOpenAddBtn');
    if (openAddBtn) {
      openAddBtn.addEventListener('click', handleOpenAdd);
    }

    const searchInput = container.querySelector('#invSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchTerm = e.target.value;
        render();
        const input = container.querySelector('#invSearchInput');
        if (input) {
          input.focus();
          input.setSelectionRange(input.value.length, input.value.length);
        }
      });
    }

    const clearSearchBtn = container.querySelector('#invClearSearchBtn');
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', () => {
        searchTerm = '';
        render();
      });
    }

    container.querySelectorAll('.si-inv-cat-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedCategory = btn.getAttribute('data-inv-category');
        render();
      });
    });

    container.querySelectorAll('.si-inv-restock-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sku = btn.getAttribute('data-restock-sku');
        if (sku) handleOpenRestock(sku);
      });
    });

    container.querySelectorAll('.si-inv-edit-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sku = btn.getAttribute('data-edit-sku');
        const prod = products.find((p) => p.sku_code === sku);
        if (prod) handleOpenEdit(prod);
      });
    });

    container.querySelectorAll('.si-inv-del-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const sku = btn.getAttribute('data-del-sku');
        const prod = products.find((p) => p.sku_code === sku);
        if (prod && confirm(`Remove "${prod.product_name}" from shop records?`)) {
          await onDeleteProduct(prod.sku_code);
        }
      });
    });

    // Add / Edit Modal Events
    const closeAddEditBtn = container.querySelector('#closeAddEditModalBtn');
    const cancelAddEditBtn = container.querySelector('#invCancelAddEditBtn');
    if (closeAddEditBtn) {
      closeAddEditBtn.addEventListener('click', () => {
        stopCameraStream();
        isAddEditOpen = false;
        render();
      });
    }
    if (cancelAddEditBtn) {
      cancelAddEditBtn.addEventListener('click', () => {
        stopCameraStream();
        isAddEditOpen = false;
        render();
      });
    }

    const removePhotoBtn = container.querySelector('#invRemovePhotoBtn');
    if (removePhotoBtn) {
      removePhotoBtn.addEventListener('click', () => {
        formData.image_url = '';
        render();
      });
    }

    const startCameraBtn = container.querySelector('#invStartCameraBtn');
    if (startCameraBtn) {
      startCameraBtn.addEventListener('click', handleStartCamera);
    }

    const capturePhotoBtn = container.querySelector('#invCapturePhotoBtn');
    if (capturePhotoBtn) {
      capturePhotoBtn.addEventListener('click', handleCapturePhoto);
    }

    const cancelCameraBtn = container.querySelector('#invCancelCameraBtn');
    if (cancelCameraBtn) {
      cancelCameraBtn.addEventListener('click', () => {
        stopCameraStream();
        render();
      });
    }

    const fileInput = container.querySelector('#invFileUploadInput');
    const triggerUploadBtn = container.querySelector('#invTriggerUploadBtn');
    if (triggerUploadBtn && fileInput) {
      triggerUploadBtn.addEventListener('click', () => {
        fileInput.click();
      });
    }
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        handleFileUpload(file);
      });
    }

    const imgUrlInput = container.querySelector('#invImageUrlInput');
    if (imgUrlInput) {
      imgUrlInput.addEventListener('input', (e) => {
        formData.image_url = e.target.value;
      });
    }

    const prodForm = container.querySelector('#inventoryProductForm');
    if (prodForm) {
      const skuIn = prodForm.querySelector('#invFormSKU');
      const catIn = prodForm.querySelector('#invFormCategory');
      const nameIn = prodForm.querySelector('#invFormName');
      const qtyIn = prodForm.querySelector('#invFormQty');
      const safIn = prodForm.querySelector('#invFormSafety');
      const leadIn = prodForm.querySelector('#invFormLeadTime');
      const unitIn = prodForm.querySelector('#invFormUnitPrice');
      const costIn = prodForm.querySelector('#invFormCostPrice');
      const supIn = prodForm.querySelector('#invFormSupplier');

      if (skuIn) skuIn.addEventListener('input', (e) => (formData.sku_code = e.target.value));
      if (catIn) catIn.addEventListener('input', (e) => (formData.category = e.target.value));
      if (nameIn) nameIn.addEventListener('input', (e) => (formData.product_name = e.target.value));
      if (qtyIn) qtyIn.addEventListener('input', (e) => (formData.quantity_on_hand = parseInt(e.target.value) || 0));
      if (safIn) safIn.addEventListener('input', (e) => (formData.safety_threshold = parseInt(e.target.value) || 0));
      if (leadIn) leadIn.addEventListener('input', (e) => (formData.lead_time_days = parseInt(e.target.value) || 1));
      if (unitIn) unitIn.addEventListener('input', (e) => (formData.unit_price = parseFloat(e.target.value) || 0));
      if (costIn) costIn.addEventListener('input', (e) => (formData.cost_price = parseFloat(e.target.value) || 0));
      if (supIn) supIn.addEventListener('input', (e) => (formData.supplier_name = e.target.value));

      prodForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        formError = '';

        if (!formData.sku_code.trim()) {
          formError = 'Item Code is required.';
          render();
          return;
        }
        if (!formData.product_name.trim()) {
          formError = 'Item Name is required.';
          render();
          return;
        }
        if (formData.quantity_on_hand < 0) {
          formError = 'Stock quantity cannot be less than 0.';
          render();
          return;
        }

        try {
          const pToSave = {
            sku_code: formData.sku_code.trim().toUpperCase(),
            product_name: formData.product_name.trim(),
            category: formData.category,
            quantity_on_hand: Number(formData.quantity_on_hand),
            safety_threshold: Number(formData.safety_threshold),
            lead_time_days: Number(formData.lead_time_days),
            weighted_velocity: editingProduct ? editingProduct.weighted_velocity : 1.0,
            unit_price: Number(formData.unit_price),
            cost_price: Number(formData.cost_price),
            supplier_name: formData.supplier_name.trim(),
            image_url: formData.image_url.trim() || undefined,
            updated_at: Date.now(),
          };

          await onSaveProduct(pToSave);
          stopCameraStream();
          isAddEditOpen = false;
        } catch (err) {
          formError = err instanceof Error ? err.message : 'Failed to save item.';
          render();
        }
      });
    }

    // Restock Modal Events
    const closeRestockBtn = container.querySelector('#closeRestockModalBtn');
    const cancelRestockBtn = container.querySelector('#cancelRestockModalBtn');
    if (closeRestockBtn) {
      closeRestockBtn.addEventListener('click', () => {
        isRestockOpen = false;
        render();
      });
    }
    if (cancelRestockBtn) {
      cancelRestockBtn.addEventListener('click', () => {
        isRestockOpen = false;
        render();
      });
    }

    const restockForm = container.querySelector('#restockDeliveryForm');
    if (restockForm) {
      const qtyIn = restockForm.querySelector('#restockDeliveryQty');
      const notesIn = restockForm.querySelector('#restockDeliveryNotes');

      if (qtyIn) qtyIn.addEventListener('input', (e) => (restockQty = parseInt(e.target.value) || 0));
      if (notesIn) notesIn.addEventListener('input', (e) => (restockNotes = e.target.value));

      restockForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (restockQty <= 0) {
          alert('Delivery quantity must be greater than 0.');
          return;
        }
        await onRestockProduct(restockSKU, Number(restockQty), restockNotes);
        isRestockOpen = false;
      });
    }
  }

  render();

  return {
    element: container,
    update(props) {
      if (props.products !== undefined) products = props.products;
      render();
    },
  };
}
