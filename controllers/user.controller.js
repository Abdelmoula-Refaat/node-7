const { User } = require('../models');

async function signup(req, res) {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: 'Email already exists.' });
    }

    const user = User.build({ name, email, password, role });
    await user.save();

    return res.status(201).json({ message: 'User added successfully.' });
  } catch (error) {
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({ message: error.errors.map((e) => e.message) });
    }
    return res.status(400).json({ message: error.message });
  }
}

async function createOrUpdate(req, res) {
  try {
    const id = req.params.id;
    await User.upsert({ id, ...req.body }, { validate: false });
    return res.status(200).json({ message: 'User created or updated successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Something went wrong.', error: error.message });
  }
}

async function getUserByEmail(req, res) {
  try {
    const { email } = req.query;
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ message: 'no user found' });
    }

    return res.status(200).json({ user });
  } catch (error) {
    return res.status(500).json({ message: 'Something went wrong.', error: error.message });
  }
}

async function getUserById(req, res) {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['role'] },
    });

    if (!user) {
      return res.status(404).json({ message: 'no user found' });
    }

    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: 'Something went wrong.', error: error.message });
  }
}

module.exports = {
  signup,
  createOrUpdate,
  getUserByEmail,
  getUserById,
};
