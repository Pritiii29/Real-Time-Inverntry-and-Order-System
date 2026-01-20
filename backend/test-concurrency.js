const mongoose = require('mongoose');
const Product = require('./models/Product');

mongoose.connect('mongodb://localhost:27017/inventory', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const testConcurrentOrders = async () => {
  try {
    console.log('Starting concurrency test...');
    
    // Reset a test product to have exactly 10 units
    await Product.deleteMany({});
    await Product.create({ name: 'Test Product', stock: 10 });
    
    const product = await Product.findOne({ name: 'Test Product' });
    console.log(`Test product created with ${product.stock} units`);
    
    // Simulate 5 concurrent orders for 3 units each (total 15, but only 10 available)
    const orders = [];
    for (let i = 0; i < 5; i++) {
      orders.push(
        fetch('http://localhost:5000/api/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            productId: product._id,
            quantity: 3
          })
        })
      );
    }
    
    console.log('Placing 5 concurrent orders for 3 units each...');
    
    const results = await Promise.allSettled(orders);
    
    let successCount = 0;
    let failureCount = 0;
    
    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        console.log(`Order ${index + 1}: Success`);
        successCount++;
      } else {
        console.log(`Order ${index + 1}: Failed - ${result.reason}`);
        failureCount++;
      }
    });
    
    // Check final stock
    const finalProduct = await Product.findOne({ name: 'Test Product' });
    console.log(`\nFinal stock: ${finalProduct.stock}`);
    console.log(`Successful orders: ${successCount}`);
    console.log(`Failed orders: ${failureCount}`);
    console.log(`Total units ordered: ${successCount * 3}`);
    console.log(`Expected stock: ${10 - (successCount * 3)}`);
    
    if (finalProduct.stock === 10 - (successCount * 3) && finalProduct.stock >= 0) {
      console.log('\n✅ Concurrency test PASSED - Stock integrity maintained');
    } else {
      console.log('\n❌ Concurrency test FAILED - Stock integrity compromised');
    }
    
    mongoose.connection.close();
  } catch (error) {
    console.error('Test error:', error);
    mongoose.connection.close();
  }
};

// Only run if this file is executed directly
if (require.main === module) {
  testConcurrentOrders();
}

module.exports = testConcurrentOrders;
