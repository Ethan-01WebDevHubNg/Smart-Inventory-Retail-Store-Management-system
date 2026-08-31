/**
 * SmartInv Mock & Initial Prototype Seed Data (Pure Vanilla JavaScript)
 * Realistic Nigerian retail catalog in Nigerian Naira (₦).
 */

export const INITIAL_USERS = [
  {
    user_id: 'usr_admin',
    name: 'I. Princewill',
    username: 'Admin',
    password: 'Admin',
    default_password: 'Admin',
    password_hash: '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918',
    role: 'Administrator',
    status: 'Active',
    email: 'admin@smartinv.local',
    created_at: Date.now() - 60 * 86400000,
    last_active: Date.now(),
  },
  {
    user_id: 'usr_staff_1',
    name: 'Staff Member 1',
    username: 'Staff 1',
    password: 'Staff 1',
    default_password: 'Staff 1',
    password_hash: '04f8996da763b7a969b1028ee3007569eaf3a635486ddab211d512c85b9df8fb',
    role: 'Store Operator',
    status: 'Active',
    email: 'staff1@smartinv.local',
    created_at: Date.now() - 30 * 86400000,
    last_active: Date.now() - 3600000,
  },
];

export const INITIAL_PRODUCTS = [
  {
    sku_code: 'SKU-GRO-001',
    product_name: 'Premium Basmati Rice 5kg',
    category: 'Grains & Staple',
    quantity_on_hand: 14,
    safety_threshold: 15,
    lead_time_days: 4,
    weighted_velocity: 3.5,
    unit_price: 18500,
    cost_price: 13000,
    supplier_name: 'Golden Grain Distributors',
    image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
    updated_at: Date.now() - 3600000,
  },
  {
    sku_code: 'SKU-BEV-002',
    product_name: 'Pure Natural Spring Water 1.5L (Case of 6)',
    category: 'Beverages',
    quantity_on_hand: 8,
    safety_threshold: 20,
    lead_time_days: 3,
    weighted_velocity: 5.2,
    unit_price: 3600,
    cost_price: 2400,
    supplier_name: 'Crystal Springs Bottlers',
    image_url: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=600&q=80',
    updated_at: Date.now() - 1800000,
  },
  {
    sku_code: 'SKU-CAN-003',
    product_name: 'Organic Whole Tomato Paste 400g',
    category: 'Canned Goods',
    quantity_on_hand: 45,
    safety_threshold: 12,
    lead_time_days: 5,
    weighted_velocity: 2.1,
    unit_price: 1200,
    cost_price: 800,
    supplier_name: 'SunRipe Foods Ltd',
    image_url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
    updated_at: Date.now() - 7200000,
  },
  {
    sku_code: 'SKU-GRO-004',
    product_name: 'Refined Granulated Sugar 2kg',
    category: 'Grains & Staple',
    quantity_on_hand: 5,
    safety_threshold: 10,
    lead_time_days: 2,
    weighted_velocity: 4.0,
    unit_price: 3800,
    cost_price: 2600,
    supplier_name: 'SweetValley Sugar Co',
    image_url: 'https://images.unsplash.com/photo-1587735243615-c03f25aaff15?auto=format&fit=crop&w=600&q=80',
    updated_at: Date.now() - 900000,
  },
  {
    sku_code: 'SKU-DAI-005',
    product_name: 'Full Cream Powdered Milk 900g',
    category: 'Dairy',
    quantity_on_hand: 22,
    safety_threshold: 8,
    lead_time_days: 3,
    weighted_velocity: 1.8,
    unit_price: 12900,
    cost_price: 9200,
    supplier_name: 'Alpine Dairy Supplies',
    image_url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80',
    updated_at: Date.now() - 14400000,
  },
  {
    sku_code: 'SKU-OIL-006',
    product_name: 'Vegetable Cooking Oil 5L',
    category: 'Oil & Condiments',
    quantity_on_hand: 3,
    safety_threshold: 10,
    lead_time_days: 5,
    weighted_velocity: 2.8,
    unit_price: 15000,
    cost_price: 10500,
    supplier_name: 'Harvest Oil Processing',
    image_url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80',
    updated_at: Date.now() - 400000,
  },
  {
    sku_code: 'SKU-HOU-007',
    product_name: 'Concentrated Laundry Detergent 2.5kg',
    category: 'Household',
    quantity_on_hand: 38,
    safety_threshold: 15,
    lead_time_days: 4,
    weighted_velocity: 1.5,
    unit_price: 9500,
    cost_price: 6200,
    supplier_name: 'CleanHome Chemicals',
    image_url: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=600&q=80',
    updated_at: Date.now() - 86400000,
  },
  {
    sku_code: 'SKU-BEV-008',
    product_name: 'Fresh Roast Coffee Beans 500g',
    category: 'Beverages',
    quantity_on_hand: 12,
    safety_threshold: 6,
    lead_time_days: 7,
    weighted_velocity: 0.9,
    unit_price: 14200,
    cost_price: 8800,
    supplier_name: 'Highland Coffee Roasters',
    image_url: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=600&q=80',
    updated_at: Date.now() - 43200000,
  },
  {
    sku_code: 'SKU-GRO-009',
    product_name: 'Instant Noodles Chicken Flavor (Pack of 12)',
    category: 'Grains & Staple',
    quantity_on_hand: 60,
    safety_threshold: 25,
    lead_time_days: 3,
    weighted_velocity: 6.5,
    unit_price: 7200,
    cost_price: 4500,
    supplier_name: 'Express Noodle Corp',
    image_url: 'https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=600&q=80',
    updated_at: Date.now() - 2000000,
  },
  {
    sku_code: 'SKU-PER-010',
    product_name: 'Antibacterial Bar Soap 4x100g',
    category: 'Personal Care',
    quantity_on_hand: 50,
    safety_threshold: 15,
    lead_time_days: 2,
    weighted_velocity: 2.0,
    unit_price: 2500,
    cost_price: 1800,
    supplier_name: 'CarePlus Hygiene',
    image_url: 'https://images.unsplash.com/photo-1607006314644-b0409a805bf5?auto=format&fit=crop&w=600&q=80',
    updated_at: Date.now() - 5000000,
  },
  {
    sku_code: 'SKU-NEW-011',
    product_name: 'Olive Oil Extra Virgin 750ml',
    category: 'Oil & Condiments',
    quantity_on_hand: 25,
    safety_threshold: 8,
    lead_time_days: 4,
    weighted_velocity: 1.0,
    unit_price: 11000,
    cost_price: 7500,
    supplier_name: 'Mediterranean Imports',
    image_url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80',
    updated_at: Date.now() - 100000,
  },
];

export function generateInitialTransactions() {
  const transactions = [];
  const now = Date.now();
  const dayMs = 86400000;

  INITIAL_PRODUCTS.forEach((p) => {
    if (p.sku_code === 'SKU-NEW-011') {
      transactions.push({
        transaction_id: `tx_cold_${Date.now()}_011`,
        sku_code: 'SKU-NEW-011',
        quantity_sold: 2,
        tx_timestamp: now - dayMs * 1,
        unit_price: p.unit_price,
        total_amount: p.unit_price * 2,
        operator_username: 'cashier1',
      });
      return;
    }

    for (let day = 25; day >= 0; day--) {
      let dailyQty = Math.floor(Math.random() * 3) + 1;
      if (p.sku_code === 'SKU-GRO-001') {
        dailyQty = day <= 3 ? 4 + Math.floor(Math.random() * 3) : 2;
      } else if (p.sku_code === 'SKU-BEV-002') {
        dailyQty = 4 + Math.floor(Math.random() * 3);
      } else if (p.sku_code === 'SKU-OIL-006') {
        dailyQty = day <= 3 ? 3 + Math.floor(Math.random() * 2) : 1;
      } else if (p.sku_code === 'SKU-GRO-004') {
        dailyQty = day <= 2 ? 5 : 2;
      }

      if (dailyQty > 0) {
        const timestamp = now - day * dayMs - (Math.floor(Math.random() * 28000000) + 3600000);
        transactions.push({
          transaction_id: `tx_init_${p.sku_code}_d${day}`,
          sku_code: p.sku_code,
          quantity_sold: dailyQty,
          tx_timestamp: timestamp,
          unit_price: p.unit_price,
          total_amount: p.unit_price * dailyQty,
          operator_username: 'cashier1',
        });
      }
    }
  });

  return transactions.sort((a, b) => a.tx_timestamp - b.tx_timestamp);
}

export function generateInitialHistory(products) {
  const history = [];
  const now = Date.now();
  const dayMs = 86400000;

  products.forEach((p) => {
    history.push({
      sku_code: p.sku_code,
      update_type: 'RESTOCK',
      quantity_changed: p.quantity_on_hand + 50,
      log_timestamp: now - 30 * dayMs,
      notes: 'Initial warehouse stock ingestion',
      operator: 'admin',
    });
  });

  return history;
}
