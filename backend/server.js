const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const socketIo = require('socket.io');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/inventory', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const Product = require('./models/Product');
const Order = require('./models/Order');

app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/orders', async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { productId, quantity } = req.body;
    
    if (!productId || !quantity || quantity <= 0) {
      await session.abortTransaction();
      return res.status(400).json({ 
        message: 'Invalid order data. Product ID and positive quantity are required.' 
      });
    }
    
    const product = await Product.findById(productId).session(session);
    if (!product) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.stock < quantity) {
      await session.abortTransaction();
      return res.status(400).json({ 
        message: `Insufficient stock. Available: ${product.stock}, Requested: ${quantity}` 
      });
    }

    const originalStock = product.stock;
    const originalVersion = product.version;
    
    product.stock -= quantity;
    
    const updatedProduct = await Product.findOneAndUpdate(
      { 
        _id: productId, 
        version: originalVersion 
      },
      { 
        $inc: { stock: -quantity, version: 1 },
        $set: { updatedAt: new Date() }
      },
      { 
        new: true, 
        session: session 
      }
    );

    if (!updatedProduct) {
      await session.abortTransaction();
      return res.status(409).json({ 
        message: 'Concurrency conflict: Product was modified by another transaction. Please try again.' 
      });
    }

    if (updatedProduct.stock < 0) {
      await session.abortTransaction();
      return res.status(400).json({ 
        message: `Insufficient stock due to concurrent orders. Available: ${updatedProduct.stock + quantity}, Requested: ${quantity}` 
      });
    }

    const order = new Order({
      productId,
      quantity,
      timestamp: new Date()
    });
    await order.save({ session });

    await session.commitTransaction();

    broadcastStockUpdate(updatedProduct._id, updatedProduct.stock, order._id);

    res.json({
      message: 'Order placed successfully',
      order,
      updatedStock: updatedProduct.stock,
      previousStock: originalStock,
      version: updatedProduct.version
    });
  } catch (error) {
    await session.abortTransaction();
    console.error('Order placement error:', error);
    
    if (error.name === 'VersionError') {
      return res.status(409).json({ 
        message: 'Concurrency conflict: Product was modified by another transaction. Please try again.' 
      });
    }
    
    res.status(500).json({ message: 'Failed to place order. Please try again.' });
  } finally {
    session.endSession();
  }
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('joinAdmin', () => {
    socket.join('admin');
    console.log('Admin joined:', socket.id);
  });
  
  socket.on('joinStaff', () => {
    socket.join('staff');
    console.log('Staff joined:', socket.id);
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const broadcastStockUpdate = (productId, newStock, orderId) => {
  const updateData = {
    productId,
    newStock,
    orderId,
    timestamp: new Date()
  };
  
  io.to('staff').emit('stockUpdate', updateData);
  io.to('admin').emit('adminStockUpdate', updateData);
  io.emit('globalStockUpdate', updateData);
};

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
