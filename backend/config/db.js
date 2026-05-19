const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

let pool = null;
let useMySQL = false;

const JSON_DB_DIR = path.join(__dirname, '../database/data');

// Ensure JSON directory exists
if (!fs.existsSync(JSON_DB_DIR)) {
  fs.mkdirSync(JSON_DB_DIR, { recursive: true });
}

// JSON Database Helper paths
const jsonPaths = {
  users: path.join(JSON_DB_DIR, 'users.json'),
  categories: path.join(JSON_DB_DIR, 'categories.json'),
  products: path.join(JSON_DB_DIR, 'products.json'),
  customers: path.join(JSON_DB_DIR, 'customers.json'),
  sales: path.join(JSON_DB_DIR, 'sales.json'),
  sale_items: path.join(JSON_DB_DIR, 'sale_items.json'),
  payments: path.join(JSON_DB_DIR, 'payments.json'),
  inventory_logs: path.join(JSON_DB_DIR, 'inventory_logs.json'),
  settings: path.join(JSON_DB_DIR, 'settings.json')
};

// Seed JSON data helper
const seedJSON = () => {
  const adminHash = bcrypt.hashSync('ashraf123', 10);
  const cashierHash = bcrypt.hashSync('arham123', 10);

  if (!fs.existsSync(jsonPaths.users)) {
    fs.writeFileSync(jsonPaths.users, JSON.stringify([
      { id: 1, username: 'ashraf', password: adminHash, name: 'Mohamed Ashraf', email: 'mohamedatheef823@gmail.com', phone: '0786121250', role: 'admin', status: 'active', created_at: new Date() },
      { id: 2, username: 'arham', password: cashierHash, name: 'Mohamed arham', email: 'mohamedatheef823@gmail.com', phone: '0786121250', role: 'cashier', status: 'active', created_at: new Date() }
    ], null, 2));
  }
  if (!fs.existsSync(jsonPaths.categories)) {
    fs.writeFileSync(jsonPaths.categories, JSON.stringify([
      { id: 1, name: 'Gents Wear', description: 'Mens Shirts, Trousers, T-shirts and Denim' },
      { id: 2, name: 'Ladies Wear', description: 'Dresses, Frocks, Skirts, Tops and Sarees' },
      { id: 3, name: 'Kids Wear', description: 'Clothing items for children of all ages' },
      { id: 4, name: 'Accessories', description: 'Belts, Wallets, Bags, and Jewelry' },
      { id: 5, name: 'Footwear', description: 'Shoes, Sandals, and Socks' }
    ], null, 2));
  }
  if (!fs.existsSync(jsonPaths.products)) {
    fs.writeFileSync(jsonPaths.products, JSON.stringify([
      { id: 1, barcode: '8801234567890', name: 'Gents Linen Long Sleeve Shirt', category_id: 1, brand: 'Emerald', size: 'L', color: 'Sky Blue', price: 4200.00, quantity: 25, image_url: '', description: 'Premium quality linen shirt for casual and semi-formal wear.', date_added: new Date() },
      { id: 2, barcode: '8801234567891', name: 'Gents Slim Fit Office Trouser', category_id: 1, brand: 'Signature', size: '32', color: 'Black', price: 4800.00, quantity: 15, image_url: '', description: 'Tailored fit formal trouser made with high durability fabric.', date_added: new Date() },
      { id: 3, barcode: '8801234567892', name: 'Ladies Floral Summer Dress', category_id: 2, brand: 'LuvEsence', size: 'M', color: 'Floral Red', price: 3800.00, quantity: 8, image_url: '', description: 'Lightweight, breathable floral dress, perfect for Sri Lankan summers.', date_added: new Date() },
      { id: 4, barcode: '8801234567893', name: 'Ladies Crop Top Cotton', category_id: 2, brand: 'GFlock', size: 'S', color: 'White', price: 2400.00, quantity: 30, image_url: '', description: 'Minimalistic white crop top made with 100% organic cotton.', date_added: new Date() },
      { id: 5, barcode: '8801234567894', name: 'Kids Denim Dungaree', category_id: 3, brand: 'Velona', size: '4-5 Yrs', color: 'Blue Denim', price: 3200.00, quantity: 12, image_url: '', description: 'Sturdy denim dungaree set with a colorful inner cotton t-shirt.', date_added: new Date() },
      { id: 6, barcode: '8801234567895', name: 'Gents Leather Belt', category_id: 4, brand: 'PG Martin', size: 'Regular', color: 'Brown Leather', price: 2900.00, quantity: 5, image_url: '', description: 'Genuine cowhide leather belt with chrome buckle.', date_added: new Date() },
      { id: 7, barcode: '8801234567896', name: 'Ladies Evening Handbag', category_id: 4, brand: 'Leather Collection', size: 'Medium', color: 'Beige', price: 6500.00, quantity: 3, image_url: '', description: 'Elegant beige evening handbag with golden chain strap. Low stock warning!', date_added: new Date() },
      { id: 8, barcode: '8801234567897', name: 'Gents Casual Loafers', category_id: 5, brand: 'DSI Ranpa', size: '8', color: 'Navy Blue', price: 5500.00, quantity: 10, image_url: '', description: 'Comfortable slip-on canvas shoes.', date_added: new Date() }
    ], null, 2));
  }
  if (!fs.existsSync(jsonPaths.customers)) {
    fs.writeFileSync(jsonPaths.customers, JSON.stringify([
      { id: 1, name: 'Kamal Silva', phone: '0714567890', email: 'kamal@gmail.com', loyalty_points: 120, created_at: new Date() },
      { id: 2, name: 'Priyanthi Fernando', phone: '0771234567', email: 'priyanthi@yahoo.com', loyalty_points: 45, created_at: new Date() },
      { id: 3, name: 'Anura Ratnayake', phone: '0769876543', email: 'anura@outlook.com', loyalty_points: 310, created_at: new Date() }
    ], null, 2));
  }
  if (!fs.existsSync(jsonPaths.settings)) {
    fs.writeFileSync(jsonPaths.settings, JSON.stringify({
      shop_name: 'NEW MALLIKAS',
      shop_address: 'Main Street, Manana, Kalawana, Ratnapura, Sri Lanka',
      shop_phone: '+94 45 225 5588',
      tax_percentage: '8.00',
      currency: 'Rs.',
      receipt_footer: 'Thank you for shopping with NEW MALLIKAS! Come again.'
    }, null, 2));
  }
  if (!fs.existsSync(jsonPaths.sales)) {
    fs.writeFileSync(jsonPaths.sales, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(jsonPaths.sale_items)) {
    fs.writeFileSync(jsonPaths.sale_items, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(jsonPaths.payments)) {
    fs.writeFileSync(jsonPaths.payments, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(jsonPaths.inventory_logs)) {
    fs.writeFileSync(jsonPaths.inventory_logs, JSON.stringify([], null, 2));
  }
};

// Seed JSON tables
seedJSON();

// JSON operations helpers
const readJSON = (table) => {
  const raw = fs.readFileSync(jsonPaths[table]);
  return JSON.parse(raw);
};

const writeJSON = (table, data) => {
  fs.writeFileSync(jsonPaths[table], JSON.stringify(data, null, 2));
};

// Initialize database
const initDB = async () => {
  try {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'new_mallikas_pos',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // Test connection
    const conn = await pool.getConnection();
    console.log('\x1b[32m%s\x1b[0m', '[DATABASE] Connected to MySQL database successfully!');
    conn.release();
    useMySQL = true;
  } catch (err) {
    console.log('\x1b[33m%s\x1b[0m', `[DATABASE] Failed to connect to MySQL: ${err.message}`);
    console.log('\x1b[36m%s\x1b[0m', '[DATABASE] Falling back to local JSON File Database adapter.');
    useMySQL = false;
  }
};

// Export unified db layer
module.exports = {
  initDB,
  isMySQL: () => useMySQL,

  // General raw SQL utility (only works in MySQL mode, or logs warning in JSON mode)
  query: async (sql, params) => {
    if (useMySQL) {
      const [results] = await pool.query(sql, params);
      return results;
    } else {
      console.warn(`[DATABASE WARNING] RAW SQL run in JSON Fallback mode: "${sql}"`);
      return [];
    }
  },

  // USERS
  getUsers: async () => {
    if (useMySQL) {
      const [rows] = await pool.query('SELECT id, username, name, email, phone, role, status, created_at FROM users');
      return rows;
    } else {
      const users = readJSON('users');
      return users.map(({ password, ...u }) => u);
    }
  },

  getUserById: async (id) => {
    if (useMySQL) {
      const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
      return rows[0] || null;
    } else {
      const users = readJSON('users');
      return users.find(u => u.id === parseInt(id)) || null;
    }
  },

  getUserByUsername: async (username) => {
    if (useMySQL) {
      const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
      return rows[0] || null;
    } else {
      const users = readJSON('users');
      return users.find(u => u.username.toLowerCase() === username.toLowerCase()) || null;
    }
  },

  createUser: async (user) => {
    if (useMySQL) {
      const [res] = await pool.query(
        'INSERT INTO users (username, password, name, email, phone, role, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [user.username, user.password, user.name, user.email, user.phone, user.role || 'cashier', user.status || 'active']
      );
      return { id: res.insertId, ...user };
    } else {
      const users = readJSON('users');
      const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
      const newUser = { id: newId, ...user, status: user.status || 'active', role: user.role || 'cashier', created_at: new Date() };
      users.push(newUser);
      writeJSON('users', users);
      const { password, ...safeUser } = newUser;
      return safeUser;
    }
  },

  updateUser: async (id, data) => {
    if (useMySQL) {
      let query = 'UPDATE users SET name=?, email=?, phone=?, role=?, status=?';
      const params = [data.name, data.email, data.phone, data.role, data.status];
      if (data.password) {
        query += ', password=?';
        params.push(data.password);
      }
      query += ' WHERE id=?';
      params.push(id);
      await pool.query(query, params);
      return { id, ...data };
    } else {
      const users = readJSON('users');
      const idx = users.findIndex(u => u.id === parseInt(id));
      if (idx !== -1) {
        const updated = { ...users[idx], ...data };
        if (!data.password) delete updated.password; // don't override if empty
        users[idx] = updated;
        writeJSON('users', users);
        const { password, ...safeUser } = updated;
        return safeUser;
      }
      return null;
    }
  },

  // PRODUCTS
  getProducts: async () => {
    if (useMySQL) {
      const [rows] = await pool.query(`
        SELECT p.*, c.name as category_name 
        FROM products p 
        LEFT JOIN categories c ON p.category_id = c.id
      `);
      return rows;
    } else {
      const products = readJSON('products');
      const categories = readJSON('categories');
      return products.map(p => ({
        ...p,
        category_name: categories.find(c => c.id === p.category_id)?.name || null
      }));
    }
  },

  getProductById: async (id) => {
    if (useMySQL) {
      const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
      return rows[0] || null;
    } else {
      const products = readJSON('products');
      return products.find(p => p.id === parseInt(id)) || null;
    }
  },

  getProductByBarcode: async (barcode) => {
    if (useMySQL) {
      const [rows] = await pool.query('SELECT * FROM products WHERE barcode = ?', [barcode]);
      return rows[0] || null;
    } else {
      const products = readJSON('products');
      return products.find(p => p.barcode === barcode) || null;
    }
  },

  createProduct: async (product) => {
    if (useMySQL) {
      const [res] = await pool.query(
        'INSERT INTO products (barcode, name, category_id, brand, size, color, price, quantity, image_url, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [product.barcode, product.name, product.category_id, product.brand, product.size, product.color, product.price, product.quantity || 0, product.image_url || '', product.description || '']
      );
      return { id: res.insertId, ...product };
    } else {
      const products = readJSON('products');
      const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
      const newProd = {
        id: newId,
        barcode: product.barcode,
        name: product.name,
        category_id: parseInt(product.category_id),
        brand: product.brand,
        size: product.size,
        color: product.color,
        price: parseFloat(product.price),
        quantity: parseInt(product.quantity) || 0,
        image_url: product.image_url || '',
        description: product.description || '',
        date_added: new Date()
      };
      products.push(newProd);
      writeJSON('products', products);
      return newProd;
    }
  },

  updateProduct: async (id, data) => {
    if (useMySQL) {
      await pool.query(
        'UPDATE products SET barcode=?, name=?, category_id=?, brand=?, size=?, color=?, price=?, quantity=?, image_url=?, description=? WHERE id=?',
        [data.barcode, data.name, data.category_id, data.brand, data.size, data.color, data.price, data.quantity, data.image_url, data.description, id]
      );
      return { id, ...data };
    } else {
      const products = readJSON('products');
      const idx = products.findIndex(p => p.id === parseInt(id));
      if (idx !== -1) {
        const updated = {
          ...products[idx],
          barcode: data.barcode,
          name: data.name,
          category_id: parseInt(data.category_id),
          brand: data.brand,
          size: data.size,
          color: data.color,
          price: parseFloat(data.price),
          quantity: parseInt(data.quantity),
          image_url: data.image_url,
          description: data.description
        };
        products[idx] = updated;
        writeJSON('products', products);
        return updated;
      }
      return null;
    }
  },

  deleteProduct: async (id) => {
    if (useMySQL) {
      await pool.query('DELETE FROM products WHERE id = ?', [id]);
      return true;
    } else {
      let products = readJSON('products');
      products = products.filter(p => p.id !== parseInt(id));
      writeJSON('products', products);
      return true;
    }
  },

  // CATEGORIES
  getCategories: async () => {
    if (useMySQL) {
      const [rows] = await pool.query('SELECT * FROM categories');
      return rows;
    } else {
      return readJSON('categories');
    }
  },

  createCategory: async (category) => {
    if (useMySQL) {
      const [res] = await pool.query(
        'INSERT INTO categories (name, description) VALUES (?, ?)',
        [category.name, category.description || '']
      );
      return { id: res.insertId, ...category };
    } else {
      const categories = readJSON('categories');
      const newId = categories.length > 0 ? Math.max(...categories.map(c => c.id)) + 1 : 1;
      const newCat = { id: newId, name: category.name, description: category.description || '' };
      categories.push(newCat);
      writeJSON('categories', categories);
      return newCat;
    }
  },

  // CUSTOMERS
  getCustomers: async () => {
    if (useMySQL) {
      const [rows] = await pool.query('SELECT * FROM customers');
      return rows;
    } else {
      return readJSON('customers');
    }
  },

  getCustomerById: async (id) => {
    if (useMySQL) {
      const [rows] = await pool.query('SELECT * FROM customers WHERE id = ?', [id]);
      return rows[0] || null;
    } else {
      const customers = readJSON('customers');
      return customers.find(c => c.id === parseInt(id)) || null;
    }
  },

  getCustomerByPhone: async (phone) => {
    if (useMySQL) {
      const [rows] = await pool.query('SELECT * FROM customers WHERE phone = ?', [phone]);
      return rows[0] || null;
    } else {
      const customers = readJSON('customers');
      return customers.find(c => c.phone === phone) || null;
    }
  },

  createCustomer: async (cust) => {
    if (useMySQL) {
      const [res] = await pool.query(
        'INSERT INTO customers (name, phone, email, loyalty_points) VALUES (?, ?, ?, ?)',
        [cust.name, cust.phone, cust.email, cust.loyalty_points || 0]
      );
      return { id: res.insertId, ...cust };
    } else {
      const customers = readJSON('customers');
      const newId = customers.length > 0 ? Math.max(...customers.map(c => c.id)) + 1 : 1;
      const newCust = { id: newId, name: cust.name, phone: cust.phone, email: cust.email, loyalty_points: parseInt(cust.loyalty_points) || 0, created_at: new Date() };
      customers.push(newCust);
      writeJSON('customers', customers);
      return newCust;
    }
  },

  updateCustomer: async (id, data) => {
    if (useMySQL) {
      await pool.query(
        'UPDATE customers SET name=?, phone=?, email=?, loyalty_points=? WHERE id=?',
        [data.name, data.phone, data.email, data.loyalty_points, id]
      );
      return { id, ...data };
    } else {
      const customers = readJSON('customers');
      const idx = customers.findIndex(c => c.id === parseInt(id));
      if (idx !== -1) {
        const updated = { ...customers[idx], ...data, loyalty_points: parseInt(data.loyalty_points) };
        customers[idx] = updated;
        writeJSON('customers', customers);
        return updated;
      }
      return null;
    }
  },

  deleteCustomer: async (id) => {
    if (useMySQL) {
      await pool.query('DELETE FROM customers WHERE id = ?', [id]);
      return true;
    } else {
      let customers = readJSON('customers');
      customers = customers.filter(c => c.id !== parseInt(id));
      writeJSON('customers', customers);
      return true;
    }
  },

  // SALES & CHECKOUT
  getSales: async () => {
    if (useMySQL) {
      const [rows] = await pool.query(`
        SELECT s.*, c.name as customer_name, u.name as cashier_name 
        FROM sales s 
        LEFT JOIN customers c ON s.customer_id = c.id
        JOIN users u ON s.user_id = u.id
        ORDER BY s.created_at DESC
      `);
      return rows;
    } else {
      const sales = readJSON('sales');
      const customers = readJSON('customers');
      const users = readJSON('users');
      return sales.map(s => ({
        ...s,
        customer_name: customers.find(c => c.id === s.customer_id)?.name || null,
        cashier_name: users.find(u => u.id === s.user_id)?.name || 'Unknown Cashier'
      })).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
  },

  getSaleById: async (id) => {
    if (useMySQL) {
      const [sales] = await pool.query(`
        SELECT s.*, c.name as customer_name, c.phone as customer_phone, u.name as cashier_name 
        FROM sales s
        LEFT JOIN customers c ON s.customer_id = c.id
        JOIN users u ON s.user_id = u.id
        WHERE s.id = ?
      `, [id]);
      if (sales.length === 0) return null;

      const [items] = await pool.query(`
        SELECT si.*, p.name as product_name, p.barcode, p.size, p.color
        FROM sale_items si
        LEFT JOIN products p ON si.product_id = p.id
        WHERE si.sale_id = ?
      `, [id]);

      const [payments] = await pool.query('SELECT * FROM payments WHERE sale_id = ?', [id]);

      return {
        ...sales[0],
        items,
        payments
      };
    } else {
      const sales = readJSON('sales');
      const sale = sales.find(s => s.id === parseInt(id));
      if (!sale) return null;

      const customers = readJSON('customers');
      const users = readJSON('users');
      const items = readJSON('sale_items');
      const products = readJSON('products');
      const payments = readJSON('payments');

      const customerObj = customers.find(c => c.id === sale.customer_id);
      const userObj = users.find(u => u.id === sale.user_id);

      const saleItems = items.filter(si => si.sale_id === sale.id).map(si => {
        const prod = products.find(p => p.id === si.product_id);
        return {
          ...si,
          product_name: prod ? prod.name : 'Unknown Product',
          barcode: prod ? prod.barcode : '',
          size: prod ? prod.size : '',
          color: prod ? prod.color : ''
        };
      });

      const salePayments = payments.filter(p => p.sale_id === sale.id);

      return {
        ...sale,
        customer_name: customerObj ? customerObj.name : null,
        customer_phone: customerObj ? customerObj.phone : null,
        cashier_name: userObj ? userObj.name : 'Unknown Cashier',
        items: saleItems,
        payments: salePayments
      };
    }
  },

  createSale: async (saleData) => {
    // saleData contains: customer_id, user_id, items (array of {product_id, price, quantity}), total_amount, discount_amount, tax_amount, net_amount, payment_method, amount_paid
    const invoiceNo = 'NM-' + Date.now();

    if (useMySQL) {
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();

        // 1. Insert into sales
        const [saleRes] = await conn.query(
          'INSERT INTO sales (invoice_no, customer_id, user_id, total_amount, discount_amount, tax_amount, net_amount, payment_method) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [invoiceNo, saleData.customer_id || null, saleData.user_id, saleData.total_amount, saleData.discount_amount || 0, saleData.tax_amount || 0, saleData.net_amount, saleData.payment_method]
        );
        const saleId = saleRes.insertId;

        // 2. Insert items and update product stock
        for (const item of saleData.items) {
          const subtotal = item.price * item.quantity;
          await conn.query(
            'INSERT INTO sale_items (sale_id, product_id, price, quantity, subtotal) VALUES (?, ?, ?, ?, ?)',
            [saleId, item.product_id, item.price, item.quantity, subtotal]
          );

          // Decrement product stock
          await conn.query(
            'UPDATE products SET quantity = quantity - ? WHERE id = ?',
            [item.quantity, item.product_id]
          );

          // Log stock reduction
          await conn.query(
            'INSERT INTO inventory_logs (product_id, user_id, type, quantity, note) VALUES (?, ?, ?, ?, ?)',
            [item.product_id, saleData.user_id, 'sale', -item.quantity, `Sold in Invoice #${invoiceNo}`]
          );
        }

        // 3. Save Payment
        const changeAmount = Math.max(0, saleData.amount_paid - saleData.net_amount);
        await conn.query(
          'INSERT INTO payments (sale_id, payment_method, amount_paid, change_amount, transaction_id) VALUES (?, ?, ?, ?, ?)',
          [saleId, saleData.payment_method, saleData.amount_paid, changeAmount, saleData.transaction_id || '']
        );

        // 4. Update Loyalty Points (100 Rs = 1 point)
        if (saleData.customer_id) {
          const pointsEarned = Math.floor(saleData.net_amount / 100);
          await conn.query(
            'UPDATE customers SET loyalty_points = loyalty_points + ? WHERE id = ?',
            [pointsEarned, saleData.customer_id]
          );
        }

        await conn.commit();
        conn.release();
        return { id: saleId, invoice_no: invoiceNo };
      } catch (err) {
        await conn.rollback();
        conn.release();
        throw err;
      }
    } else {
      // JSON Mode Transaction
      const sales = readJSON('sales');
      const saleItems = readJSON('sale_items');
      const products = readJSON('products');
      const payments = readJSON('payments');
      const inventoryLogs = readJSON('inventory_logs');
      const customers = readJSON('customers');

      const saleId = sales.length > 0 ? Math.max(...sales.map(s => s.id)) + 1 : 1;
      const newSale = {
        id: saleId,
        invoice_no: invoiceNo,
        customer_id: saleData.customer_id ? parseInt(saleData.customer_id) : null,
        user_id: parseInt(saleData.user_id),
        total_amount: parseFloat(saleData.total_amount),
        discount_amount: parseFloat(saleData.discount_amount) || 0,
        tax_amount: parseFloat(saleData.tax_amount) || 0,
        net_amount: parseFloat(saleData.net_amount),
        payment_method: saleData.payment_method,
        created_at: new Date()
      };

      // Process items
      for (const item of saleData.items) {
        const itemId = saleItems.length > 0 ? Math.max(...saleItems.map(si => si.id)) + 1 : 1;
        const subtotal = parseFloat(item.price) * parseInt(item.quantity);
        const newItm = {
          id: itemId,
          sale_id: saleId,
          product_id: parseInt(item.product_id),
          price: parseFloat(item.price),
          quantity: parseInt(item.quantity),
          subtotal
        };
        saleItems.push(newItm);

        // Decrease stock
        const pIdx = products.findIndex(p => p.id === parseInt(item.product_id));
        if (pIdx !== -1) {
          products[pIdx].quantity = Math.max(0, products[pIdx].quantity - parseInt(item.quantity));
        }

        // Add inventory log
        const logId = inventoryLogs.length > 0 ? Math.max(...inventoryLogs.map(l => l.id)) + 1 : 1;
        inventoryLogs.push({
          id: logId,
          product_id: parseInt(item.product_id),
          user_id: parseInt(saleData.user_id),
          type: 'sale',
          quantity: -parseInt(item.quantity),
          note: `Sold in Invoice #${invoiceNo}`,
          created_at: new Date()
        });
      }

      // Process payment
      const payId = payments.length > 0 ? Math.max(...payments.map(p => p.id)) + 1 : 1;
      const changeAmount = Math.max(0, parseFloat(saleData.amount_paid) - parseFloat(saleData.net_amount));
      payments.push({
        id: payId,
        sale_id: saleId,
        payment_method: saleData.payment_method,
        amount_paid: parseFloat(saleData.amount_paid),
        change_amount: changeAmount,
        transaction_id: saleData.transaction_id || '',
        created_at: new Date()
      });

      // Update loyalty points
      if (saleData.customer_id) {
        const cIdx = customers.findIndex(c => c.id === parseInt(saleData.customer_id));
        if (cIdx !== -1) {
          const pointsEarned = Math.floor(parseFloat(saleData.net_amount) / 100);
          customers[cIdx].loyalty_points = (customers[cIdx].loyalty_points || 0) + pointsEarned;
        }
      }

      // Save files
      writeJSON('sales', sales.concat(newSale));
      writeJSON('sale_items', saleItems);
      writeJSON('products', products);
      writeJSON('payments', payments);
      writeJSON('inventory_logs', inventoryLogs);
      writeJSON('customers', customers);

      return { id: saleId, invoice_no: invoiceNo };
    }
  },

  returnSale: async (id, userId) => {
    if (useMySQL) {
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();

        // 1. Fetch sale and items
        const [sales] = await conn.query('SELECT * FROM sales WHERE id = ?', [id]);
        if (sales.length === 0) {
          throw new Error('Sale not found');
        }
        const sale = sales[0];

        const [items] = await conn.query('SELECT * FROM sale_items WHERE sale_id = ?', [id]);

        // 2. Add product stock back and log
        for (const item of items) {
          await conn.query(
            'UPDATE products SET quantity = quantity + ? WHERE id = ?',
            [item.quantity, item.product_id]
          );

          await conn.query(
            'INSERT INTO inventory_logs (product_id, user_id, type, quantity, note) VALUES (?, ?, ?, ?, ?)',
            [item.product_id, userId, 'adjustment', item.quantity, `Returned from voided Invoice #${sale.invoice_no}`]
          );
        }

        // 3. Deduct loyalty points if customer linked
        if (sale.customer_id) {
          const pointsDeducted = Math.floor(sale.net_amount / 100);
          await conn.query(
            'UPDATE customers SET loyalty_points = GREATEST(0, loyalty_points - ?) WHERE id = ?',
            [pointsDeducted, sale.customer_id]
          );
        }

        // 4. Delete sale (cascades payments and items)
        await conn.query('DELETE FROM sales WHERE id = ?', [id]);

        await conn.commit();
        conn.release();
        return true;
      } catch (err) {
        await conn.rollback();
        conn.release();
        throw err;
      }
    } else {
      // JSON mode
      const sales = readJSON('sales');
      const saleIdx = sales.findIndex(s => s.id === parseInt(id));
      if (saleIdx === -1) {
        throw new Error('Sale not found');
      }
      const sale = sales[saleIdx];

      const saleItems = readJSON('sale_items');
      const products = readJSON('products');
      const payments = readJSON('payments');
      const inventoryLogs = readJSON('inventory_logs');
      const customers = readJSON('customers');

      const items = saleItems.filter(si => si.sale_id === sale.id);

      // Restore product stock & log
      for (const item of items) {
        const pIdx = products.findIndex(p => p.id === item.product_id);
        if (pIdx !== -1) {
          products[pIdx].quantity += item.quantity;
        }

        const logId = inventoryLogs.length > 0 ? Math.max(...inventoryLogs.map(l => l.id)) + 1 : 1;
        inventoryLogs.push({
          id: logId,
          product_id: item.product_id,
          user_id: parseInt(userId),
          type: 'adjustment',
          quantity: item.quantity,
          note: `Returned from voided Invoice #${sale.invoice_no}`,
          created_at: new Date()
        });
      }

      // Deduct loyalty points
      if (sale.customer_id) {
        const cIdx = customers.findIndex(c => c.id === sale.customer_id);
        if (cIdx !== -1) {
          const pointsDeducted = Math.floor(sale.net_amount / 100);
          customers[cIdx].loyalty_points = Math.max(0, (customers[cIdx].loyalty_points || 0) - pointsDeducted);
        }
      }

      // Filter out deleted items
      const updatedSales = sales.filter(s => s.id !== sale.id);
      const updatedSaleItems = saleItems.filter(si => si.sale_id !== sale.id);
      const updatedPayments = payments.filter(p => p.sale_id !== sale.id);

      writeJSON('sales', updatedSales);
      writeJSON('sale_items', updatedSaleItems);
      writeJSON('products', products);
      writeJSON('payments', updatedPayments);
      writeJSON('inventory_logs', inventoryLogs);
      writeJSON('customers', customers);

      return true;
    }
  },

  // INVENTORY LOGS
  getInventoryLogs: async () => {
    if (useMySQL) {
      const [rows] = await pool.query(`
        SELECT l.*, p.name as product_name, p.barcode, u.name as user_name
        FROM inventory_logs l
        JOIN products p ON l.product_id = p.id
        JOIN users u ON l.user_id = u.id
        ORDER BY l.created_at DESC
      `);
      return rows;
    } else {
      const logs = readJSON('inventory_logs');
      const products = readJSON('products');
      const users = readJSON('users');
      return logs.map(l => {
        const prod = products.find(p => p.id === l.product_id);
        const usr = users.find(u => u.id === l.user_id);
        return {
          ...l,
          product_name: prod ? prod.name : 'Unknown Product',
          barcode: prod ? prod.barcode : '',
          user_name: usr ? usr.name : 'System'
        };
      }).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
  },

  addStockLog: async (log) => {
    // log: product_id, user_id, type ('stock-in', 'stock-out', 'adjustment'), quantity, note
    if (useMySQL) {
      await pool.query(
        'INSERT INTO inventory_logs (product_id, user_id, type, quantity, note) VALUES (?, ?, ?, ?, ?)',
        [log.product_id, log.user_id, log.type, log.quantity, log.note]
      );
      // Update actual product stock
      await pool.query(
        'UPDATE products SET quantity = quantity + ? WHERE id = ?',
        [log.quantity, log.product_id]
      );
      return true;
    } else {
      const logs = readJSON('inventory_logs');
      const products = readJSON('products');
      const logId = logs.length > 0 ? Math.max(...logs.map(l => l.id)) + 1 : 1;

      const newLog = {
        id: logId,
        product_id: parseInt(log.product_id),
        user_id: parseInt(log.user_id),
        type: log.type,
        quantity: parseInt(log.quantity),
        note: log.note,
        created_at: new Date()
      };
      logs.push(newLog);

      const pIdx = products.findIndex(p => p.id === parseInt(log.product_id));
      if (pIdx !== -1) {
        products[pIdx].quantity = Math.max(0, products[pIdx].quantity + parseInt(log.quantity));
      }

      writeJSON('inventory_logs', logs);
      writeJSON('products', products);
      return true;
    }
  },

  // SETTINGS
  getSettings: async () => {
    if (useMySQL) {
      const [rows] = await pool.query('SELECT * FROM settings');
      const setObj = {};
      rows.forEach(r => {
        setObj[r.key] = r.value;
      });
      return setObj;
    } else {
      return readJSON('settings');
    }
  },

  updateSettings: async (settingsData) => {
    if (useMySQL) {
      for (const [key, value] of Object.entries(settingsData)) {
        await pool.query(
          'INSERT INTO settings (`key`, `value`) VALUES (?, ?) ON DUPLICATE KEY UPDATE `value` = ?',
          [key, String(value), String(value)]
        );
      }
      return settingsData;
    } else {
      const settings = readJSON('settings');
      const updated = { ...settings, ...settingsData };
      writeJSON('settings', updated);
      return updated;
    }
  }
};
