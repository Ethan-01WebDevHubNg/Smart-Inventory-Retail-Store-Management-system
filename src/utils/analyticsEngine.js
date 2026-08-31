/**
 * Predictive Analytics & Stock Depletion Engine (Pure Vanilla JavaScript)
 * Offline-compatible statistical calculation using Weighted Moving Average (WMA) & Cold-Start Heuristics.
 */

export const PredictiveAnalyticsEngine = {
  /**
   * Group sales transactions by day string (YYYY-MM-DD) for the past N days.
   */
  binTransactionsByDay(transactions, daysCount = 14) {
    const dailyBins = {};
    const today = new Date();

    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      dailyBins[dateStr] = 0;
    }

    if (transactions && Array.isArray(transactions)) {
      transactions.forEach((tx) => {
        const txDate = new Date(tx.tx_timestamp);
        const dateStr = txDate.toISOString().split('T')[0];
        if (dailyBins[dateStr] !== undefined) {
          dailyBins[dateStr] += tx.quantity_sold;
        }
      });
    }

    return Object.keys(dailyBins)
      .sort()
      .map((dateStr) => ({
        dateStr,
        volume: dailyBins[dateStr],
      }));
  },

  /**
   * Weighted Moving Average (WMA) calculation with Cold-Start Heuristic Fallback.
   * Linear weights: Day 1 (3), Day 2 (2), Day 3 (1).
   */
  calculateWeightedVelocity(dailyVolumes) {
    const volumes = dailyVolumes.map((b) => b.volume);
    const activeDaysCount = volumes.filter((v) => v >= 0).length;

    if (activeDaysCount < 3) {
      return {
        velocity: 1.0,
        isColdStart: true,
      };
    }

    const d1 = volumes[volumes.length - 1] || 0;
    const d2 = volumes[volumes.length - 2] || 0;
    const d3 = volumes[volumes.length - 3] || 0;

    const totalWeight = 3 + 2 + 1;
    const weightedSum = d1 * 3 + d2 * 2 + d3 * 1;
    const computedVelocity = weightedSum / totalWeight;

    return {
      velocity: Math.max(0.1, Number(computedVelocity.toFixed(2))),
      isColdStart: false,
    };
  },

  /**
   * Evaluates dynamic SKU depletion risk, days remaining, and projects stock curve.
   */
  evaluateSKUDepletion(product, transactions = []) {
    const dailyBins = this.binTransactionsByDay(transactions, 14);
    const { velocity, isColdStart } = this.calculateWeightedVelocity(dailyBins);

    const currentStock = Math.max(0, product.quantity_on_hand);
    const daysToDepletion = Math.ceil(currentStock / velocity);

    const depDate = new Date();
    depDate.setDate(depDate.getDate() + daysToDepletion);
    const estimatedDepletionDate = depDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    const requiresRestock =
      daysToDepletion <= product.lead_time_days || currentStock <= product.safety_threshold;

    let riskLevel = 'HEALTHY';
    if (daysToDepletion <= product.lead_time_days || currentStock <= product.safety_threshold / 2) {
      riskLevel = 'CRITICAL';
    } else if (
      daysToDepletion <= product.lead_time_days + 3 ||
      currentStock <= product.safety_threshold
    ) {
      riskLevel = 'WARNING';
    }

    const projectedPoints = [];
    const startDate = new Date();
    for (let day = 0; day <= 14; day++) {
      const futureDate = new Date(startDate);
      futureDate.setDate(startDate.getDate() + day);
      const dateStr = futureDate.toISOString().split('T')[0];
      const projStock = Math.max(0, Math.round(currentStock - velocity * day));
      projectedPoints.push({
        dateStr,
        projectedStock: projStock,
      });
    }

    return {
      sku_code: product.sku_code,
      product_name: product.product_name,
      current_stock: currentStock,
      weighted_velocity: velocity,
      days_to_depletion: daysToDepletion,
      estimated_depletion_date: estimatedDepletionDate,
      requires_restock: requiresRestock,
      risk_level: riskLevel,
      lead_time_days: product.lead_time_days,
      safety_threshold: product.safety_threshold,
      daily_volumes: dailyBins,
      projected_points: projectedPoints,
      isColdStart,
    };
  },

  /**
   * Automaton background process loop that evaluates all products.
   */
  runAutomatonEvaluation(products, transactionsMap = {}) {
    return products.map((product) => {
      const skuTxs = transactionsMap[product.sku_code] || [];
      return this.evaluateSKUDepletion(product, skuTxs);
    });
  },
};
