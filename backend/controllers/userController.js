const bcrypt = require('bcryptjs');
const db = require('../config/db');

// @desc    Get all employees
// @route   GET /api/users
// @access  Private (Admin only)
const getUsers = async (req, res, next) => {
  try {
    const users = await db.getUsers();
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new employee
// @route   POST /api/users
// @access  Private (Admin only)
const createUser = async (req, res, next) => {
  try {
    const { username, password, name, email, phone, role } = req.body;

    if (!username || !password || !name) {
      return res.status(400).json({ success: false, message: 'Username, Password and Name are required' });
    }

    // Check duplicate username
    const exists = await db.getUserByUsername(username);
    if (exists) {
      return res.status(400).json({ success: false, message: 'Username already taken' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await db.createUser({
      username,
      password: hashedPassword,
      name,
      email: email || '',
      phone: phone || '',
      role: role || 'cashier',
      status: 'active'
    });

    res.status(201).json({ success: true, message: 'Employee user profile registered successfully', data: newUser });
  } catch (error) {
    next(error);
  }
};

// @desc    Update employee
// @route   PUT /api/users/:id
// @access  Private (Admin only)
const updateUser = async (req, res, next) => {
  try {
    const { name, email, phone, role, status, password } = req.body;

    const existing = await db.getUserById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const updateData = {
      name: name || existing.name,
      email: email || existing.email,
      phone: phone || existing.phone,
      role: role || existing.role,
      status: status || existing.status
    };

    // If password provided, hash it
    if (password && password.trim() !== '') {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    const updated = await db.updateUser(req.params.id, updateData);
    res.status(200).json({ success: true, message: 'User profile updated successfully', data: updated });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  createUser,
  updateUser
};
