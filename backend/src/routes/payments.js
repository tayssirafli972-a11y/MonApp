const express = require('express');
const checkoutNodeJssdk = require('@paypal/checkout-server-sdk');
const Order   = require('../models/Order');
const User    = require('../models/User');
const auth    = require('../middleware/auth');
const { sendNotification } = require('../services/onesignal');
const router  = express.Router();

function paypalClient() {
const env = new checkoutNodeJssdk.core.SandboxEnvironment(
    process.env.PAYPAL_CLIENT_ID,
    process.env.PAYPAL_CLIENT_SECRET
);
return new checkoutNodeJssdk.core.PayPalHttpClient(env);
}

router.post('/create', auth, async (req, res) => {
try {
    const order = await Order.findOne({ _id: req.body.order_id, user: req.user.id });
    if (!order) return res.status(404).json({ error: 'Commande introuvable' });

    const request = new checkoutNodeJssdk.orders.OrdersCreateRequest();
    request.prefer('return=representation');
    request.requestBody({
    intent: 'CAPTURE',
    purchase_units: [{
        amount: { currency_code: 'USD', value: order.total.toFixed(2) },
        reference_id: order._id.toString(),
    }],
    });

    const response = await paypalClient().execute(request);
    const paypalOrderId = response.result.id;
    const approvalUrl   = response.result.links.find(l => l.rel === 'approve').href;

    await Order.findByIdAndUpdate(order._id, { paypalOrderId });

    res.json({ paypal_order_id: paypalOrderId, approval_url: approvalUrl });
} catch (err) {
    res.status(500).json({ error: err.message });
}
});

router.post('/capture', auth, async (req, res) => {
try {
    const { paypal_order_id } = req.body;
    const request = new checkoutNodeJssdk.orders.OrdersCaptureRequest(paypal_order_id);
    request.requestBody({});

    const response = await paypalClient().execute(request);

    if (response.result.status === 'COMPLETED') {
    const order = await Order.findOneAndUpdate(
        { paypalOrderId: paypal_order_id },
        { status: 'paid' },
        { new: true }
    );

    const user = await User.findById(order.user);
    if (user?.onesignalPlayerId) {
        await sendNotification(user.onesignalPlayerId, '✅ Paiement confirmé', 'Votre commande a été payée !');
    }

    res.json({ success: true, order_id: order._id });
    } else {
    res.status(400).json({ error: 'Paiement non complété' });
    }
} catch (err) {
    res.status(500).json({ error: err.message });
}
});

module.exports = router;