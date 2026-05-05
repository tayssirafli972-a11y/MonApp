const express = require('express');
const jwt = require('jsonwebtoken');
const DeliveryAgent = require('../models/DeliveryAgent');
const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, phone, email, password } = req.body;
    const agent = await DeliveryAgent.create({ name, phone, email, password });
    res.status(201).json({ id: agent._id, name: agent.name, email: agent.email });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const agent = await DeliveryAgent.findOne({ email });
    if (!agent || !(await agent.comparePassword(password))) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }
    const token = jwt.sign(
      { id: agent._id, email: agent.email, isAgent: true },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({ token, agent: { id: agent._id, name: agent.name } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/available', async (req, res) => {
  const agents = await DeliveryAgent.find({ isAvailable: true }, 'name phone currentLocation');
  res.json(agents);
});

module.exports = router;