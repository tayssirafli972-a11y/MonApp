const express = require('express');
const Order   = require('../models/Order');
const Product = require('../models/Product');
const auth    = require('../middleware/auth');
const router  = express.Router();

// Créer une commande
router.post('/', auth, async (req, res) => {
  try {
    const { items } = req.body;
    let total = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product_id);
      if (!product) return res.status(404).json({ error: `Produit introuvable: ${item.product_id}` });
      if (product.stock < item.quantity) return res.status(400).json({ error: `Stock insuffisant: ${product.name}` });

      const lineTotal = product.price * item.quantity;
      total += lineTotal;

      orderItems.push({
        product: product._id,
        name: product.name,
        imageUrl: product.imageUrl,
        quantity: item.quantity,
        unitPrice: product.price,
      });
    }

    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      total,
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mes commandes
router.get('/mine', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('items.product', 'name imageUrl')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;