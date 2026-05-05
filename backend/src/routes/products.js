const express = require('express');
const Product  = require('../models/Product');
const Category = require('../models/Category');
const router = express.Router();

// Toutes les catégories
router.get('/categories', async (req, res) => {
const cats = await Category.find().sort('name');
res.json(cats);
});

// Recherche texte
router.get('/search', async (req, res) => {
const { q } = req.query;
const products = await Product.find(
    { $text: { $search: q } },
    { score: { $meta: 'textScore' } }
)
    .populate('category', 'name slug')
    .sort({ score: { $meta: 'textScore' } });
res.json(products);
});

// Liste avec filtre catégorie
router.get('/', async (req, res) => {
try {
    const { category } = req.query;
    let filter = {};

    if (category && category !== 'all') {
    const cat = await Category.findOne({ slug: category });
    if (cat) filter.category = cat._id;
    }

    const products = await Product.find(filter)
    .populate('category', 'name slug')
    .sort({ createdAt: -1 });

    res.json(products);
} catch (err) {
    res.status(500).json({ error: err.message });
}
});

// Détail produit
router.get('/:id', async (req, res) => {
try {
    const product = await Product.findById(req.params.id).populate('category', 'name slug');
    if (!product) return res.status(404).json({ error: 'Produit introuvable' });
    res.json(product);
} catch (err) {
    res.status(500).json({ error: err.message });
}
});

module.exports = router;