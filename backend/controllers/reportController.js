const db = require('../config/db');

// Helper to filter sales by date range
const getSalesInDateRange = (sales, startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  return sales.filter(s => {
    const d = new Date(s.created_at);
    return d >= start && d <= end;
  });
};

// @desc    Get dashboard metrics & stats
// @route   GET /api/reports/dashboard
// @access  Private
const getDashboardStats = async (req, res, next) => {
  try {
    const isMySQL = db.isMySQL();

    let totalSalesVal = 0;
    let totalProductsCount = 0;
    let lowStockCount = 0;
    let totalCustomersCount = 0;
    let recentSales = [];
    let weeklySalesGraph = [];
    let bestSellingProducts = [];

    if (isMySQL) {
      // 1. Total Sales Revenue
      const [salesSum] = await db.query('SELECT SUM(net_amount) as total FROM sales');
      totalSalesVal = parseFloat(salesSum.total) || 0;

      // 2. Total Products Count
      const [prodCount] = await db.query('SELECT COUNT(*) as count FROM products');
      totalProductsCount = parseInt(prodCount.count) || 0;

      // 3. Low Stock Alert (quantity <= 5)
      const [lowStock] = await db.query('SELECT COUNT(*) as count FROM products WHERE quantity <= 5');
      lowStockCount = parseInt(lowStock.count) || 0;

      // 4. Total Customers
      const [custCount] = await db.query('SELECT COUNT(*) as count FROM customers');
      totalCustomersCount = parseInt(custCount.count) || 0;

      // 5. Recent 5 Transactions
      recentSales = await db.query(`
        SELECT s.*, c.name as customer_name, u.name as cashier_name 
        FROM sales s 
        LEFT JOIN customers c ON s.customer_id = c.id
        JOIN users u ON s.user_id = u.id
        ORDER BY s.created_at DESC LIMIT 5
      `);

      // 6. Weekly sales (past 7 days)
      const weeklyQuery = `
        SELECT DATE(created_at) as date, SUM(net_amount) as total 
        FROM sales 
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
        GROUP BY DATE(created_at)
        ORDER BY date ASC
      `;
      const weeklyRows = await db.query(weeklyQuery);
      
      // Populate 7 days array
      const dateMap = {};
      weeklyRows.forEach(r => {
        const dStr = new Date(r.date).toISOString().split('T')[0];
        dateMap[dStr] = parseFloat(r.total);
      });

      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dStr = d.toISOString().split('T')[0];
        weeklySalesGraph.push({
          date: d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' }),
          amount: dateMap[dStr] || 0
        });
      }

      // 7. Best selling 5 products
      bestSellingProducts = await db.query(`
        SELECT p.name, SUM(si.quantity) as sold_qty, SUM(si.subtotal) as revenue
        FROM sale_items si
        JOIN products p ON si.product_id = p.id
        GROUP BY si.product_id
        ORDER BY sold_qty DESC
        LIMIT 5
      `);

    } else {
      // JSON File Fallback aggregates
      const fs = require('fs');
      const path = require('path');
      const JSON_DB_DIR = path.join(__dirname, '../database/data');

      const load = (file) => JSON.parse(fs.readFileSync(path.join(JSON_DB_DIR, `${file}.json`)));

      const sales = load('sales');
      const products = load('products');
      const customers = load('customers');
      const users = load('users');
      const saleItems = load('sale_items');

      // 1. Total Sales
      totalSalesVal = sales.reduce((sum, s) => sum + s.net_amount, 0);

      // 2. Total Products
      totalProductsCount = products.length;

      // 3. Low stock (<= 5)
      lowStockCount = products.filter(p => p.quantity <= 5).length;

      // 4. Total Customers
      totalCustomersCount = customers.length;

      // 5. Recent Transactions
      recentSales = sales.sort((a,b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5).map(s => ({
        ...s,
        customer_name: customers.find(c => c.id === s.customer_id)?.name || null,
        cashier_name: users.find(u => u.id === s.user_id)?.name || 'System'
      }));

      // 6. Weekly sales (past 7 days)
      const weeklyMap = {};
      sales.forEach(s => {
        const dStr = new Date(s.created_at).toISOString().split('T')[0];
        weeklyMap[dStr] = (weeklyMap[dStr] || 0) + s.net_amount;
      });

      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dStr = d.toISOString().split('T')[0];
        weeklySalesGraph.push({
          date: d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' }),
          amount: weeklyMap[dStr] || 0
        });
      }

      // 7. Best selling products
      const prodSalesMap = {};
      saleItems.forEach(si => {
        prodSalesMap[si.product_id] = (prodSalesMap[si.product_id] || 0) + si.quantity;
      });

      bestSellingProducts = Object.entries(prodSalesMap).map(([pId, qty]) => {
        const pObj = products.find(p => p.id === parseInt(pId));
        return {
          name: pObj ? pObj.name : 'Unknown Product',
          sold_qty: qty,
          revenue: qty * (pObj ? pObj.price : 0)
        };
      }).sort((a,b) => b.sold_qty - a.sold_qty).slice(0, 5);
    }

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalSales: totalSalesVal,
          totalProducts: totalProductsCount,
          lowStockProducts: lowStockCount,
          totalCustomers: totalCustomersCount
        },
        weeklySales: weeklySalesGraph,
        recentTransactions: recentSales,
        bestSellers: bestSellingProducts
      }
    });

  } catch (error) {
    next(error);
  }
};

// @desc    Get custom reports
// @route   GET /api/reports/sales
// @access  Private
const getSalesReport = async (req, res, next) => {
  const { startDate, endDate } = req.query;

  try {
    if (!startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'Please provide both startDate and endDate parameters' });
    }

    const isMySQL = db.isMySQL();
    let salesReportData = [];

    if (isMySQL) {
      salesReportData = await db.query(`
        SELECT s.*, c.name as customer_name, u.name as cashier_name 
        FROM sales s
        LEFT JOIN customers c ON s.customer_id = c.id
        JOIN users u ON s.user_id = u.id
        WHERE DATE(s.created_at) BETWEEN ? AND ?
        ORDER BY s.created_at DESC
      `, [startDate, endDate]);
    } else {
      const fs = require('fs');
      const path = require('path');
      const JSON_DB_DIR = path.join(__dirname, '../database/data');

      const sales = JSON.parse(fs.readFileSync(path.join(JSON_DB_DIR, 'sales.json')));
      const customers = JSON.parse(fs.readFileSync(path.join(JSON_DB_DIR, 'customers.json')));
      const users = JSON.parse(fs.readFileSync(path.join(JSON_DB_DIR, 'users.json')));

      const filtered = getSalesInDateRange(sales, startDate, endDate);
      salesReportData = filtered.map(s => ({
        ...s,
        customer_name: customers.find(c => c.id === s.customer_id)?.name || null,
        cashier_name: users.find(u => u.id === s.user_id)?.name || 'System'
      })).sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
    }

    // Calculations
    const revenue = salesReportData.reduce((sum, s) => sum + parseFloat(s.net_amount), 0);
    const tax = salesReportData.reduce((sum, s) => sum + parseFloat(s.tax_amount), 0);
    const discounts = salesReportData.reduce((sum, s) => sum + parseFloat(s.discount_amount), 0);

    res.status(200).json({
      success: true,
      summary: {
        revenue,
        tax,
        discounts,
        transactionCount: salesReportData.length
      },
      data: salesReportData
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getSalesReport
};
