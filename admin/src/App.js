import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function App() {
  const [products, setProducts] = useState([]);
  const [socket, setSocket] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('Disconnected');
  const [lastUpdate, setLastUpdate] = useState(null);

  useEffect(() => {
    fetchProducts();
    
    const newSocket = io(API_URL);
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Admin connected to server');
      setConnectionStatus('Connected');
      newSocket.emit('joinAdmin');
    });

    newSocket.on('disconnect', () => {
      console.log('Admin disconnected from server');
      setConnectionStatus('Disconnected');
    });

    newSocket.on('adminStockUpdate', (data) => {
      console.log('Admin stock update received:', data);
      setProducts(prevProducts => 
        prevProducts.map(product => 
          product._id === data.productId 
            ? { ...product, stock: data.newStock, lastUpdated: data.timestamp }
            : product
        )
      );
      setLastUpdate(new Date(data.timestamp));
    });

    newSocket.on('globalStockUpdate', (data) => {
      console.log('Global stock update received:', data);
      setProducts(prevProducts => 
        prevProducts.map(product => 
          product._id === data.productId 
            ? { ...product, stock: data.newStock, lastUpdated: data.timestamp }
            : product
        )
      );
      setLastUpdate(new Date(data.timestamp));
    });

    newSocket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setConnectionStatus('Connection Error');
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_URL}/api/products`);
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
  };

  const getStockLevelClass = (stock) => {
    if (stock === 0) return 'stock-out';
    if (stock < 10) return 'stock-low';
    if (stock < 25) return 'stock-medium';
    return 'stock-high';
  };

  const getStockLevelText = (stock) => {
    if (stock === 0) return 'Out of Stock';
    if (stock < 10) return 'Low Stock';
    if (stock < 25) return 'Medium Stock';
    return 'Good Stock';
  };

  return (
    <div className="App">
      <header className="header">
        <h1>Inventory Management Admin</h1>
        <div className="status-bar">
          <span className={`connection-status ${connectionStatus.toLowerCase().replace(' ', '-')}`}>
            {connectionStatus}
          </span>
          {lastUpdate && (
            <span className="last-update">
              Last update: {lastUpdate.toLocaleTimeString()}
            </span>
          )}
        </div>
      </header>

      <main className="main-content">
        <div className="stats-container">
          <div className="stat-card">
            <h3>Total Products</h3>
            <span className="stat-number">{products.length}</span>
          </div>
          <div className="stat-card">
            <h3>Low Stock Items</h3>
            <span className="stat-number">
              {products.filter(p => p.stock < 10).length}
            </span>
          </div>
          <div className="stat-card">
            <h3>Out of Stock</h3>
            <span className="stat-number">
              {products.filter(p => p.stock === 0).length}
            </span>
          </div>
        </div>

        <div className="products-section">
          <h2>Product Inventory</h2>
          <div className="products-grid">
            {products.map((product) => (
              <div key={product._id} className="product-card">
                <div className="product-header">
                  <h3>{product.name}</h3>
                  <span className={`stock-badge ${getStockLevelClass(product.stock)}`}>
                    {getStockLevelText(product.stock)}
                  </span>
                </div>
                <div className="product-details">
                  <div className="stock-info">
                    <span className="stock-number">{product.stock}</span>
                    <span className="stock-label">units available</span>
                  </div>
                  {product.lastUpdated && (
                    <div className="update-info">
                      <small>
                        Updated: {new Date(product.lastUpdated).toLocaleTimeString()}
                      </small>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="footer">
        <p>Real-time Inventory Management System</p>
        <p>Stock updates are reflected instantly across all connected devices</p>
      </footer>
    </div>
  );
}

export default App;
