const db = require('../config/db');

// @desc    Get all customers
// @route   GET /api/customers
// @access  Private
const getCustomers = async (req, res, next) => {
  try {
    const customers = await db.getCustomers();
    res.status(200).json({ success: true, count: customers.length, data: customers });
  } catch (error) {
    next(error);
  }
};

// @desc    Get customer by ID
// @route   GET /api/customers/:id
// @access  Private
const getCustomerById = async (req, res, next) => {
  try {
    const customer = await db.getCustomerById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    res.status(200).json({ success: true, data: customer });
  } catch (error) {
    next(error);
  }
};

// @desc    Search customer by phone
// @route   GET /api/customers/phone/:phone
// @access  Private
const getCustomerByPhone = async (req, res, next) => {
  try {
    const customer = await db.getCustomerByPhone(req.params.phone);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer phone number not registered' });
    }
    res.status(200).json({ success: true, data: customer });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new customer
// @route   POST /api/customers
// @access  Private
const createCustomer = async (req, res, next) => {
  try {
    const { name, phone, email, loyalty_points } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ success: false, message: 'Name and Phone number are required' });
    }

    // Check if phone already registered
    const exists = await db.getCustomerByPhone(phone);
    if (exists) {
      return res.status(400).json({ success: false, message: 'Customer with this phone number is already registered' });
    }

    const customer = await db.createCustomer({
      name,
      phone,
      email: email || '',
      loyalty_points: parseInt(loyalty_points) || 0
    });

    res.status(201).json({ success: true, message: 'Customer profile registered successfully', data: customer });
  } catch (error) {
    next(error);
  }
};

// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private
const updateCustomer = async (req, res, next) => {
  try {
    const { name, phone, email, loyalty_points } = req.body;

    const existing = await db.getCustomerById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    // Check phone dupe
    if (phone && phone !== existing.phone) {
      const dupe = await db.getCustomerByPhone(phone);
      if (dupe) {
        return res.status(400).json({ success: false, message: 'Phone number already registered to another customer' });
      }
    }

    const updated = await db.updateCustomer(req.params.id, {
      name: name || existing.name,
      phone: phone || existing.phone,
      email: email || existing.email,
      loyalty_points: loyalty_points !== undefined ? loyalty_points : existing.loyalty_points
    });

    res.status(200).json({ success: true, message: 'Customer profile updated successfully', data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete customer
// @route   DELETE /api/customers/:id
// @access  Private
const deleteCustomer = async (req, res, next) => {
  try {
    const existing = await db.getCustomerById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    await db.deleteCustomer(req.params.id);

    res.status(200).json({ success: true, message: `Customer profile for "${existing.name}" deleted successfully` });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCustomers,
  getCustomerById,
  getCustomerByPhone,
  createCustomer,
  updateCustomer,
  deleteCustomer
};
