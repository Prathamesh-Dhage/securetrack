const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const logActivity = require('../utils/logActivity');

/**
 * POST /api/auth/register
 * Registers a new Security Analyst user.
 */
async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'Security Analyst',
    });

    await logActivity({
      user,
      action: 'USER_REGISTER',
      entityType: 'Auth',
      entityId: user._id,
      details: `Registered new ${user.role} account (${user.email})`,
      ipAddress: req.ip,
    });

    const token = generateToken(user);

    return res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/auth/login
 * Authenticates user credentials and returns a JWT token.
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    await logActivity({
      user,
      action: 'USER_LOGIN',
      entityType: 'Auth',
      entityId: user._id,
      details: `${user.name} (${user.role}) signed in`,
      ipAddress: req.ip,
    });

    const token = generateToken(user);

    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile.
 */
async function getProfile(req, res) {
  return res.status(200).json({ user: req.user });
}

/**
 * GET /api/auth/analysts
 * Returns all users for analyst assignment dropdowns.
 */
async function getAnalysts(req, res, next) {
  try {
    const users = await User.find().select('name email role').sort({ name: 1 });
    return res.status(200).json({ analysts: users });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  getProfile,
  getAnalysts,
};
