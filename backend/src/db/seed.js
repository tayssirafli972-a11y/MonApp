require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('../models/Category');
const Product  = require('../models/Product');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connecté');

  // Nettoyer
  await Category.deleteMany({});
  await Product.deleteMany({});

  // Catégories
  const categories = await Category.insertMany([
    { name: 'All',         slug: 'all' },
    { name: 'Electronics', slug: 'electronics' },
    { name: 'Fashion',     slug: 'fashion' },
    { name: 'Home & Living', slug: 'home' },
    { name: 'Sports',      slug: 'sports' },
  ]);

  const elec    = categories.find(c => c.slug === 'electronics')._id;
  const fashion = categories.find(c => c.slug === 'fashion')._id;
  const sports  = categories.find(c => c.slug === 'sports')._id;
  const home    = categories.find(c => c.slug === 'home')._id;

  // Produits
  await Product.insertMany([
    {
      name: 'Smart Watch Pro',
      description: 'Montre connectée élégante avec suivi santé complet.',
      price: 199.99,
      stock: 50,
      imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
      bgColor: '#F0F0F0',
      category: elec,
    },
    {
      name: 'Audio Elite',
      description: 'Casque premium sans fil avec réduction de bruit active.',
      price: 149.99,
      stock: 30,
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
      bgColor: '#F5C842',
      category: elec,
    },
    {
      name: 'Air Max Runner',
      description: 'Chaussures de sport légères et performantes.',
      price: 129.99,
      stock: 100,
      imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
      bgColor: '#E63946',
      category: sports,
    },
    {
      name: 'Leather Bag',
      description: 'Sac en cuir véritable fabriqué à la main.',
      price: 89.99,
      stock: 25,
      imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400',
      bgColor: '#C8B8A2',
      category: fashion,
    },
    {
      name: 'Wireless Earbuds',
      description: 'Écouteurs sans fil avec 30h d\'autonomie.',
      price: 79.99,
      stock: 60,
      imageUrl: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400',
      bgColor: '#E8F4FD',
      category: elec,
    },
    {
      name: 'Yoga Mat Premium',
      description: 'Tapis de yoga antidérapant et écologique.',
      price: 49.99,
      stock: 80,
      imageUrl: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400',
      bgColor: '#E8F5E9',
      category: sports,
    },
  ]);

  console.log('✅ Seed terminé !');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });