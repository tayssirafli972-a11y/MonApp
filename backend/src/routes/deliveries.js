const express  = require('express');
const Delivery = require('../models/Delivery');
const Order    = require('../models/Order');
const User     = require('../models/User');
const auth     = require('../middleware/auth');
const agentAuth = require('../middleware/agentAuth');
const { sendNotification } = require('../services/onesignal');
const router   = express.Router();

// Client : voir sa livraison
router.get('/my/:order_id', auth, async (req, res) => {
  try {
    const delivery = await Delivery.findOne({ order: req.params.order_id })
      .populate('agent', 'name phone');
    if (!delivery) return res.status(404).json({ error: 'Livraison introuvable' });
    res.json(delivery);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin : créer une livraison
router.post('/', auth, async (req, res) => {
  try {
    const { order_id, address, recipientName, recipientPhone, notes } = req.body;
    const order = await Order.findOne({ _id: order_id, status: 'paid' });
    if (!order) return res.status(400).json({ error: 'Commande non payée' });

    const delivery = await Delivery.create({
      order: order_id,
      address,
      recipientName,
      recipientPhone,
      notes,
      events: [{ status: 'pending', message: 'Livraison créée, en attente d\'assignation' }],
    });

    res.status(201).json(delivery);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin : assigner un livreur
router.post('/:id/assign', async (req, res) => {
  try {
    const { agent_id } = req.body;
    const delivery = await Delivery.findByIdAndUpdate(
      req.params.id,
      {
        agent: agent_id,
        status: 'assigned',
        $push: { events: { status: 'assigned', message: 'Livreur assigné à votre commande' } },
      },
      { new: true }
    ).populate('order');

    // Notifier le client
    const order = await Order.findById(delivery.order);
    const user  = await User.findById(order.user);
    if (user?.onesignalPlayerId) {
      await sendNotification(user.onesignalPlayerId, '🚴 Livreur assigné', 'Un livreur a été assigné à votre commande !');
    }

    res.json(delivery);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Livreur : ses livraisons
router.get('/agent/mine', agentAuth, async (req, res) => {
  try {
    const deliveries = await Delivery.find({
      agent: req.agent.id,
      status: { $nin: ['delivered', 'failed'] },
    }).populate('order');
    res.json(deliveries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Livreur : mettre à jour le statut
router.patch('/:id/status', agentAuth, async (req, res) => {
  try {
    const { status, message } = req.body;
    const validStatuses = ['picked_up', 'in_transit', 'delivered', 'failed'];
    if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Statut invalide' });

    const update = {
      status,
      $push: { events: { status, message: message || statusMessage(status) } },
    };
    if (status === 'delivered') update.deliveredAt = new Date();

    const delivery = await Delivery.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('order');

    // Notifier le client
    const order = await Order.findById(delivery.order);
    const user  = await User.findById(order.user);
    if (user?.onesignalPlayerId) {
      await sendNotification(user.onesignalPlayerId, notifTitle(status), message || statusMessage(status));
    }

    res.json({ success: true, status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function statusMessage(status) {
  const m = {
    picked_up:  'Le livreur a récupéré votre colis',
    in_transit: 'Votre colis est en route',
    delivered:  'Votre colis a été livré !',
    failed:     'Tentative de livraison échouée',
  };
  return m[status] || status;
}

function notifTitle(status) {
  const t = {
    picked_up:  '📦 Colis récupéré',
    in_transit: '🚗 En route vers vous',
    delivered:  '✅ Livré !',
    failed:     '❌ Livraison échouée',
  };
  return t[status] || 'Mise à jour';
}

module.exports = router;