const mongoose = require('mongoose');
const Product = require('./models/Product');

mongoose.connect('mongodb://localhost:27017/inventory', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const seedProducts = async () => {
  try {
    await Product.deleteMany({});
    
    const products = [
      { name: 'Laptop', stock: 50 },
      { name: 'Mouse', stock: 100 },
      { name: 'Keyboard', stock: 75 },
      { name: 'Monitor', stock: 30 },
      { name: 'USB Cable', stock: 200 }
    ];

    await Product.insertMany(products);
    console.log('Products seeded successfully');
    mongoose.connection.close();
  } catch (error) {
    console.error('Error seeding products:', error);
    mongoose.connection.close();
  }
};

seedProducts();
