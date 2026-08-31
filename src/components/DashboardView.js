/**
 * Command Dashboard Component (Pure Vanilla JavaScript)
 * KPI cards, Priority Action Inventory table with multi-select comparison, interactive multi-line stock exhaustion SVG curves with tracers.
 */

import { renderIcon } from '../utils/icons.js';

const LINE_COLORS = [
  '#2563eb', // Blue
  '#dc2626', // Red
  '#059669', // Green
  '#d97706', // Amber
  '#9333ea', // Purple
  '#0891b2', // Cyan
];

export function createDashboardView({
  products = [],
  forecastingResults = [],
  onOpenRestockModal,
  onNavigateToPOS,
}) {
  const container = document.createElement('div');
  container.className = 'si-canvas';

  let selectedSKUs = [
    forecastingResults[0]?.sku_code || products[0]?.sku_code || 'SKU-GRO-001',
  ];
  let sortBy = 'days';
  let hoveredDay = null;

  function handleToggleSKU(sku) {
    if (selectedSKUs.includes(sku)) {
      if (selectedSKUs.length > 1) {
        selectedSKUs = selectedSKUs.filter((s) => s !== sku);
      }
    } else {
      if (selectedSKUs.length >= 4) {
        selectedSKUs = [...selectedSKUs.slice(1), sku];
      } else {
        selectedSKUs = [...selectedSKUs, sku];
      }
    }
    render();
  }

  function handleExportDashboard() {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [
        'Item Code,Product Name,Current Stock,Daily Sales Pace,Days Left,Risk Level',
        ...forecastingResults.map(
          (f) =>
            `${f.sku_code},"${f.product_name}",${f.current_stock},${f.weighted_velocity},${f.days_to_depletion},${f.risk_level}`
        ),
      ].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `command_dashboard_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function render() {
    // Summary Metrics in Naira (₦)
    const totalValuation = products.reduce(
      (sum, p) => sum + p.quantity_on_hand * p.unit_price,
      0
    );
    const totalDailySalesUnits = Math.round(
      products.reduce((sum, p) => sum + p.weighted_velocity, 0)
    );
    const criticalItems = forecastingResults.filter((f) => f.risk_level === 'CRITICAL');
    const healthyItems = forecastingResults.filter((f) => f.risk_level === 'HEALTHY');
    const healthyRatio =
      products.length > 0
        ? ((healthyItems.length / products.length) * 100).toFixed(1)
        : '100.0';

    const mostUrgent = criticalItems[0] || forecastingResults[0];
    const urgentProduct = products.find((p) => p.sku_code === mostUrgent?.sku_code);

    const sortedForecasts = [...forecastingResults].sort((a, b) => {
      if (sortBy === 'days') return a.days_to_depletion - b.days_to_depletion;
      if (sortBy === 'qty') return a.current_stock - b.current_stock;
      const prodA = products.find((p) => p.sku_code === a.sku_code)?.unit_price || 0;
      const prodB = products.find((p) => p.sku_code === b.sku_code)?.unit_price || 0;
      return prodB * b.current_stock - prodA * a.current_stock;
    });

    const activeForecasts = selectedSKUs
      .map((sku) => {
        const forecast = forecastingResults.find((f) => f.sku_code === sku);
        const product = products.find((p) => p.sku_code === sku);
        if (!forecast || !product) return null;
        return { forecast, product };
      })
      .filter(Boolean);

    // SVG Geometry
    const timelineDays = Array.from({ length: 15 }, (_, i) => i);
    const maxStockVal = Math.max(
      ...activeForecasts.map((af) =>
        Math.max(af.product.quantity_on_hand, af.product.safety_threshold * 2)
      ),
      20
    );

    const chartWidth = 1000;
    const chartHeight = 300;
    const padLeft = 60;
    const padRight = 35;
    const padTop = 28;
    const padBottom = 45;
    const plotWidth = chartWidth - padLeft - padRight;
    const plotHeight = chartHeight - padTop - padBottom;

    const getX = (day) => padLeft + (day / 14) * plotWidth;
    const getY = (units) =>
      padTop + plotHeight - (Math.max(0, units) / maxStockVal) * plotHeight;

    // Build SVG Inner markup
    let svgDefs = '';
    let svgGrid = '';
    let svgXAxis = '';
    let svgCurves = '';

    activeForecasts.forEach(({ forecast }, idx) => {
      const col = LINE_COLORS[idx % LINE_COLORS.length];
      svgDefs += `
        <linearGradient id="grad-${idx}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${col}" stop-opacity="0.25" />
          <stop offset="100%" stop-color="${col}" stop-opacity="0.0" />
        </linearGradient>
      `;
    });

    [0, 0.25, 0.5, 0.75, 1].forEach((ratio, i) => {
      const y = padTop + plotHeight * (1 - ratio);
      const val = Math.round(maxStockVal * ratio);
      svgGrid += `
        <g>
          <line
            x1="${padLeft}"
            y1="${y}"
            x2="${chartWidth - padRight}"
            y2="${y}"
            stroke="#e2e8f0"
            ${ratio === 0 ? '' : 'stroke-dasharray="3 3"'}
            stroke-width="${ratio === 0 ? '1.5' : '1'}"
          />
          <text
            x="${padLeft - 8}"
            y="${y + 4}"
            font-size="10"
            fill="#64748b"
            text-anchor="end"
            font-family="Inter"
            font-weight="600"
          >
            ${val}
          </text>
        </g>
      `;
    });

    timelineDays.forEach((day) => {
      const x = getX(day);
      svgXAxis += `
        <g>
          <line
            x1="${x}"
            y1="${padTop + plotHeight}"
            x2="${x}"
            y2="${padTop + plotHeight + 5}"
            stroke="#94a3b8"
          />
          <text
            x="${x}"
            y="${padTop + plotHeight + 18}"
            font-size="10"
            fill="${day === 0 ? '#2563eb' : '#64748b'}"
            text-anchor="middle"
            font-family="Inter"
            font-weight="${day === 0 ? '800' : '500'}"
          >
            ${day === 0 ? 'Today' : `+${day}d`}
          </text>
        </g>
      `;
    });

    activeForecasts.forEach(({ forecast, product }, idx) => {
      const color = LINE_COLORS[idx % LINE_COLORS.length];
      const velocity = Math.max(0.2, forecast.weighted_velocity);
      const currentStock = product.quantity_on_hand;
      const daysToDeplete = Math.max(0, currentStock / velocity);

      const pts = [];
      for (let d = 0; d <= 14; d++) {
        const projectedQty = Math.max(0, currentStock - velocity * d);
        pts.push({
          day: d,
          qty: projectedQty,
          x: getX(d),
          y: getY(projectedQty),
        });
      }

      const pathData = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
      const areaData = `${pathData} L ${getX(14)} ${padTop + plotHeight} L ${getX(0)} ${padTop + plotHeight} Z`;

      const exDay = Math.min(14, daysToDeplete);
      const exX = getX(exDay);
      const exY = getY(0);

      let dotsHtml = pts
        .map(
          (p) => `
          <circle
            cx="${p.x}"
            cy="${p.y}"
            r="${hoveredDay === p.day ? 6 : 3}"
            fill="${color}"
            style="cursor: pointer;"
          />
        `
        )
        .join('');

      svgCurves += `
        <g>
          <path d="${areaData}" fill="url(#grad-${idx})" />
          <path
            d="${pathData}"
            fill="none"
            stroke="${color}"
            stroke-width="3.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="si-chart-line"
          />
          <line
            x1="${padLeft}"
            y1="${getY(product.safety_threshold)}"
            x2="${chartWidth - padRight}"
            y2="${getY(product.safety_threshold)}"
            stroke="${color}"
            stroke-width="1"
            stroke-dasharray="2 2"
            opacity="0.4"
          />
          <circle
            cx="${getX(0)}"
            cy="${getY(currentStock)}"
            r="5"
            fill="#ffffff"
            stroke="${color}"
            stroke-width="2.5"
          />
          <g>
            <circle r="11" fill="none" stroke="${color}" stroke-width="1.5" opacity="0.6">
              <animateMotion path="${pathData}" dur="3.8s" repeatCount="indefinite" />
              <animate attributeName="r" values="7;14;7" dur="1.9s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.8;0.15;0.8" dur="1.9s" repeatCount="indefinite" />
            </circle>
            <circle r="5.5" fill="${color}" stroke="#ffffff" stroke-width="2.5">
              <animateMotion path="${pathData}" dur="3.8s" repeatCount="indefinite" />
            </circle>
          </g>
          <circle cx="${exX}" cy="${exY}" r="6" fill="${color}" stroke="#ffffff" stroke-width="2" />
          <text
            x="${exX}"
            y="${exY - 10}"
            font-size="10"
            fill="${color}"
            font-weight="800"
            text-anchor="middle"
          >
            ${forecast.days_to_depletion <= 14 ? `Depleted (Day ${forecast.days_to_depletion})` : '>14 Days'}
          </text>
          ${dotsHtml}
        </g>
      `;
    });

    container.innerHTML = `
      <!-- Top Header -->
      <div class="si-page-header">
        <div>
          <h1>Command Dashboard</h1>
          <p>Real-time retail inventory pulse with predictive exhaustion tracking.</p>
        </div>
        <div style="display: flex; gap: 12px;">
          <button type="button" id="exportDashboardCsvBtn" class="si-btn si-btn-outline">
            ${renderIcon('download', { size: 16 })}
            <span>Export CSV Report</span>
          </button>
          <button type="button" id="launchPosBtn" class="si-btn si-btn-primary">
            ${renderIcon('shopping-cart', { size: 16 })}
            <span>Launch POS Register</span>
          </button>
        </div>
      </div>

      <!-- Urgent Warning / Healthy Status Banner -->
      ${
        criticalItems.length > 0 && urgentProduct
          ? `
        <div class="si-urgent-banner" style="display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;">
          <div style="display: flex; align-items: flex-start; gap: 12px; flex: 1; min-width: 280px;">
            <div class="si-urgent-icon" style="width: 38px; height: 38px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; border-radius: 50%; background-color: var(--si-error); color: #ffffff; margin-top: 1px;">
              ${renderIcon('alert-triangle', { size: 20 })}
            </div>
            <div class="si-urgent-content" style="flex: 1;">
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <h3 style="margin: 0; font-size: 16px; font-weight: 800; color: var(--si-error); display: flex; align-items: center; gap: 6px;">
                  Critical Stock Warning:
                </h3>
                <span style="font-size: 14px; font-weight: 700; color: var(--si-on-surface);">${urgentProduct.product_name} (${urgentProduct.sku_code})</span>
              </div>
              <p style="margin-top: 4px; font-size: 13px; color: var(--si-on-surface-variant); line-height: 1.45;">
                Only <strong style="color: var(--si-error);">${urgentProduct.quantity_on_hand} units</strong> remaining. Complete exhaustion predicted in
                <strong>${mostUrgent.days_to_depletion} days</strong> at current run velocity (~${mostUrgent.weighted_velocity} units/day).
              </p>
            </div>
          </div>
          <button
            type="button"
            data-restock-sku="${urgentProduct.sku_code}"
            class="si-btn si-btn-error si-urgent-restock-btn"
            style="font-weight: 700; white-space: nowrap; padding: 10px 16px; display: flex; align-items: center; gap: 6px;"
          >
            ${renderIcon('truck', { size: 16 })}
            <span>Reorder Stock Now</span>
          </button>
        </div>
      `
          : `
        <div
          style="
            background-color: var(--si-success-container);
            border: 1px solid #a7f3d0;
            border-radius: var(--si-radius-lg);
            padding: 16px 20px;
            display: flex;
            align-items: center;
            gap: 14px;
            color: var(--si-on-success-container);
          "
        >
          ${renderIcon('check-circle', { size: 24, color: 'var(--si-success)' })}
          <div>
            <strong style="font-size: 15px; display: block;">All Stock Levels Fully Safeguarded</strong>
            <span style="font-size: 13px;">Every item in shop maintains sufficient buffer to comfortably cover vendor delivery cycles.</span>
          </div>
        </div>
      `
      }

      <!-- KPI Bento Grid -->
      <div class="si-bento-grid">
        <div class="si-bento-card">
          <div class="si-bento-top">
            <div
              style="
                width: 40px;
                height: 40px;
                border-radius: 8px;
                background-color: var(--si-surface-high);
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--si-primary-container);
              "
            >
              ${renderIcon('credit-card', { size: 20 })}
            </div>
            <span class="si-bento-tag">Total Valuation</span>
          </div>
          <div>
            <span class="si-bento-label">Shop Inventory Value</span>
            <div class="si-bento-value">
              ₦${totalValuation.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        <div class="si-bento-card">
          <div class="si-bento-top">
            <div
              style="
                width: 40px;
                height: 40px;
                border-radius: 8px;
                background-color: #d1fae5;
                display: flex;
                align-items: center;
                justify-content: center;
                color: #059669;
              "
            >
              ${renderIcon('trending-up', { size: 20 })}
            </div>
            <span class="si-bento-tag success">Active Velocity</span>
          </div>
          <div>
            <span class="si-bento-label">Daily Sales Volume</span>
            <div class="si-bento-value">
              ${totalDailySalesUnits} Units / Day
            </div>
          </div>
        </div>

        <div class="si-bento-card" style="${criticalItems.length > 0 ? 'border-color: rgba(186, 26, 26, 0.3);' : ''}">
          <div class="si-bento-top">
            <div
              style="
                width: 40px;
                height: 40px;
                border-radius: 8px;
                background-color: var(--si-error-container);
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--si-error);
              "
            >
              ${renderIcon('trending-down', { size: 20 })}
            </div>
            <span class="si-bento-tag error">Urgent Attention</span>
          </div>
          <div>
            <span class="si-bento-label">Critical Depletion Items</span>
            <div class="si-bento-value error">
              ${criticalItems.length} Items
            </div>
          </div>
        </div>

        <div class="si-bento-card">
          <div class="si-bento-top">
            <div
              style="
                width: 40px;
                height: 40px;
                border-radius: 8px;
                background-color: #dcfce7;
                display: flex;
                align-items: center;
                justify-content: center;
                color: #16a34a;
              "
            >
              ${renderIcon('package', { size: 20 })}
            </div>
            <span class="si-bento-tag success">Optimal Buffer</span>
          </div>
          <div>
            <span class="si-bento-label">Healthy Stock Ratio</span>
            <div class="si-bento-value success">
              ${healthyRatio}%
            </div>
          </div>
        </div>
      </div>

      <!-- Priority Action Inventory Table -->
      <div class="si-card">
        <div class="si-card-header">
          <div>
            <h3 style="display: flex; align-items: center; gap: 8px;">
              ${renderIcon('package', { size: 20, color: 'var(--si-primary-container)' })}
              Priority Action Inventory
            </h3>
            <p>Immediate replenishment queue ranked by stockout imminence.</p>
          </div>
          <div style="display: flex; gap: 8px; align-items: center;">
            <select
              id="dashboardSortSelect"
              style="
                padding: 6px 12px;
                border-radius: var(--si-radius-md);
                border: 1px solid var(--si-outline-variant);
                font-size: 13px;
                font-weight: 600;
                background-color: #ffffff;
              "
            >
              <option value="days" ${sortBy === 'days' ? 'selected' : ''}>Sort by: Days to Empty</option>
              <option value="qty" ${sortBy === 'qty' ? 'selected' : ''}>Sort by: Units on Hand</option>
              <option value="value" ${sortBy === 'value' ? 'selected' : ''}>Sort by: Total Value (₦)</option>
            </select>
          </div>
        </div>

        <div class="si-table-container">
          <table class="si-table">
            <thead>
              <tr>
                <th style="width: 40px;">Select</th>
                <th>Item & Category</th>
                <th style="text-align: right;">Units in Shop</th>
                <th style="text-align: right;">Daily Run Rate</th>
                <th style="text-align: center;">Status</th>
                <th>Days Left Before Run-Out</th>
                <th style="text-align: right;">Cost Basis (₦)</th>
                <th style="text-align: right;">Action</th>
              </tr>
            </thead>
            <tbody>
              ${sortedForecasts
                .slice(0, 7)
                .map((item) => {
                  const isCritical = item.risk_level === 'CRITICAL';
                  const isLow = item.risk_level === 'WARNING';
                  const isSelected = selectedSKUs.includes(item.sku_code);
                  const matchingProduct = products.find((p) => p.sku_code === item.sku_code);

                  return `
                  <tr class="${isCritical ? 'row-critical' : ''}">
                    <td>
                      <button
                        type="button"
                        data-toggle-sku="${item.sku_code}"
                        class="si-toggle-sku-btn"
                        style="color: ${isSelected ? 'var(--si-primary-container)' : 'var(--si-outline)'};"
                        title="Toggle in Exhaustion Chart"
                      >
                        ${renderIcon(isSelected ? 'check-square' : 'square', { size: 18 })}
                      </button>
                    </td>

                    <td>
                      <div style="display: flex; align-items: center; gap: 10px;">
                        ${
                          matchingProduct?.image_url
                            ? `
                          <img
                            src="${matchingProduct.image_url}"
                            alt="${item.product_name}"
                            class="si-ledger-thumb"
                            loading="lazy"
                          />
                        `
                            : `
                          <div
                            class="si-ledger-thumb"
                            style="display: flex; align-items: center; justify-content: center; color: var(--si-primary-container);"
                          >
                            ${renderIcon('package', { size: 20 })}
                          </div>
                        `
                        }
                        <div>
                          <div style="font-weight: 700; color: var(--si-on-surface);">${item.product_name}</div>
                          <div style="font-size: 12px; color: var(--si-on-surface-variant); font-family: var(--si-font-mono);">
                            ${item.sku_code}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td style="text-align: right; font-weight: 700; font-family: var(--si-font-data); font-size: 15px;">
                      <span style="color: ${isCritical ? 'var(--si-error)' : 'var(--si-on-surface)'};">
                        ${item.current_stock}
                      </span>
                    </td>

                    <td style="text-align: right; font-family: var(--si-font-data); color: var(--si-on-surface-variant);">
                      ~${item.weighted_velocity}/day
                    </td>

                    <td style="text-align: center;">
                      ${
                        isCritical
                          ? `<span class="si-badge si-badge-critical">Critical</span>`
                          : isLow
                          ? `<span class="si-badge si-badge-low">Low Warning</span>`
                          : `<span class="si-badge si-badge-healthy">Healthy</span>`
                      }
                    </td>

                    <td>
                      <div style="display: flex; align-items: center; gap: 10px;">
                        <div
                          style="
                            flex: 1;
                            min-width: 80px;
                            height: 8px;
                            background-color: var(--si-surface-variant);
                            border-radius: 9999px;
                            overflow: hidden;
                          "
                        >
                          <div
                            style="
                              height: 100%;
                              width: ${Math.min(100, Math.max(6, item.days_to_depletion * 5))}%;
                              background-color: ${isCritical ? 'var(--si-error)' : isLow ? 'var(--si-warning)' : 'var(--si-success)'};
                              border-radius: 9999px;
                              transition: width 0.4s ease;
                            "
                          ></div>
                        </div>
                        <span
                          style="
                            font-size: 13px;
                            font-weight: 700;
                            min-width: 60px;
                            color: ${isCritical ? 'var(--si-error)' : 'var(--si-on-surface)'};
                          "
                        >
                          ${item.days_to_depletion} days
                        </span>
                      </div>
                    </td>

                    <td style="text-align: right; font-family: var(--si-font-data); font-weight: 600;">
                      ₦${((matchingProduct?.cost_price || 0) * item.current_stock).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>

                    <td style="text-align: right;">
                      <div style="display: flex; justify-content: flex-end; gap: 6px;">
                        <button
                          type="button"
                          data-restock-sku="${item.sku_code}"
                          class="si-btn si-btn-outline si-table-restock-btn"
                          style="padding: 4px 10px; font-size: 12px;"
                        >
                          + Restock
                        </button>
                        <button
                          type="button"
                          data-sell-sku="${item.sku_code}"
                          class="si-btn si-btn-primary si-table-sell-btn"
                          style="padding: 4px 10px; font-size: 12px;"
                        >
                          Sell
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

      <!-- Stock Exhaustion Trends Block with Multi-Item Compounded SVG Curve -->
      <div class="si-card">
        <div class="si-card-header">
          <div>
            <h3 style="display: flex; align-items: center; gap: 8px;">
              ${renderIcon('trending-down', { size: 20, color: 'var(--si-primary-container)' })}
              Stock Exhaustion Trends & Depletion Trajectory
            </h3>
            <p>
              Interactive predictive run-out curve based on weighted sales automaton. Select multiple items above or below to generate compounded trajectory forecasts.
            </p>
          </div>

          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <span style="font-size: 12px; font-weight: 700; color: var(--si-on-surface-variant);">
              Compare Items:
            </span>
            <div class="si-category-bar" style="display: flex; gap: 6px;">
              ${products
                .slice(0, 6)
                .map((p, idx) => {
                  const isSelected = selectedSKUs.includes(p.sku_code);
                  const color = LINE_COLORS[idx % LINE_COLORS.length];
                  return `
                  <button
                    type="button"
                    data-compare-sku="${p.sku_code}"
                    class="si-compare-pill-btn"
                    style="
                      padding: 4px 10px;
                      border-radius: var(--si-radius-full);
                      font-size: 12px;
                      font-weight: 700;
                      display: flex;
                      align-items: center;
                      gap: 6px;
                      background-color: ${isSelected ? color : 'var(--si-surface-low)'};
                      color: ${isSelected ? '#ffffff' : 'var(--si-on-surface)'};
                      border: 1px solid ${isSelected ? color : 'var(--si-outline-variant)'};
                      transition: all 0.15s ease;
                    "
                  >
                    <span
                      style="
                        width: 8px;
                        height: 8px;
                        border-radius: 50%;
                        background-color: ${isSelected ? '#ffffff' : color};
                      "
                    ></span>
                    ${p.product_name.split(' ')[0]}
                  </button>
                `;
                })
                .join('')}
            </div>
          </div>
        </div>

        <div style="padding: 24px; display: flex; flexDirection: column; gap: 20px;">
          <!-- Active Comparison Status Badges -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px;">
            ${activeForecasts
              .map(({ forecast, product }, idx) => {
                const color = LINE_COLORS[idx % LINE_COLORS.length];
                const depletionDate = new Date(Date.now() + forecast.days_to_depletion * 86400000);
                const isCrit = forecast.risk_level === 'CRITICAL';

                return `
                <div
                  style="
                    background-color: var(--si-surface-low);
                    border: 2px solid ${color};
                    border-radius: var(--si-radius-md);
                    padding: 12px 16px;
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                    position: relative;
                    overflow: hidden;
                  "
                >
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-weight: 800; font-size: 13px; color: var(--si-on-surface);">
                      ${product.product_name}
                    </span>
                    <span
                      class="si-badge ${isCrit ? 'si-badge-critical' : 'si-badge-healthy'}"
                      style="font-size: 11px;"
                    >
                      ${forecast.days_to_depletion} Days Left
                    </span>
                  </div>

                  <div style="font-size: 12px; color: var(--si-on-surface-variant); display: flex; justify-content: space-between; margin-top: 4px;">
                    <span>Current: <strong>${product.quantity_on_hand} units</strong></span>
                    <span>Pace: <strong>~${forecast.weighted_velocity}/day</strong></span>
                  </div>

                  <div style="font-size: 11px; color: ${isCrit ? 'var(--si-error)' : 'var(--si-on-surface-variant)'}; display: flex; align-items: center; gap: 4px; margin-top: 2px;">
                    ${renderIcon('calendar', { size: 12 })}
                    <span>Target Exhaustion: <strong>${depletionDate.toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}</strong></span>
                  </div>
                </div>
              `;
              })
              .join('')}
          </div>

          <!-- SVG Canvas -->
          <div
            style="
              background-color: #f8fafc;
              border: 1px solid var(--si-outline-subtle);
              border-radius: var(--si-radius-lg);
              padding: 16px;
              position: relative;
              box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);
            "
          >
            <svg
              viewBox="0 0 ${chartWidth} ${chartHeight}"
              style="width: 100%; height: auto; max-height: 340px; overflow: visible;"
            >
              <defs>
                ${svgDefs}
              </defs>
              ${svgGrid}
              ${svgXAxis}
              <line
                x1="${padLeft}"
                y1="${padTop + plotHeight}"
                x2="${chartWidth - padRight}"
                y2="${padTop + plotHeight}"
                stroke="#ba1a1a"
                stroke-width="1.5"
                stroke-dasharray="4 4"
              />
              ${svgCurves}
            </svg>
          </div>
        </div>
      </div>
    `;

    attachEvents();
  }

  function attachEvents() {
    const exportBtn = container.querySelector('#exportDashboardCsvBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', handleExportDashboard);
    }

    const launchPosBtn = container.querySelector('#launchPosBtn');
    if (launchPosBtn && onNavigateToPOS) {
      launchPosBtn.addEventListener('click', () => onNavigateToPOS());
    }

    const sortSelect = container.querySelector('#dashboardSortSelect');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        sortBy = e.target.value;
        render();
      });
    }

    container.querySelectorAll('.si-urgent-restock-btn, .si-table-restock-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sku = btn.getAttribute('data-restock-sku');
        if (sku && onOpenRestockModal) onOpenRestockModal(sku);
      });
    });

    container.querySelectorAll('.si-table-sell-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sku = btn.getAttribute('data-sell-sku');
        if (sku && onNavigateToPOS) onNavigateToPOS(sku);
      });
    });

    container.querySelectorAll('.si-toggle-sku-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sku = btn.getAttribute('data-toggle-sku');
        if (sku) handleToggleSKU(sku);
      });
    });

    container.querySelectorAll('.si-compare-pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sku = btn.getAttribute('data-compare-sku');
        if (sku) handleToggleSKU(sku);
      });
    });

    const wholesaleBtn = container.querySelector('#dashboardWholesaleOrderBtn');
    if (wholesaleBtn && onOpenRestockModal) {
      wholesaleBtn.addEventListener('click', () => {
        onOpenRestockModal(selectedSKUs[0] || 'SKU-GRO-001');
      });
    }
  }

  render();

  return {
    element: container,
    update(props) {
      if (props.products !== undefined) products = props.products;
      if (props.forecastingResults !== undefined) forecastingResults = props.forecastingResults;
      render();
    },
  };
}
