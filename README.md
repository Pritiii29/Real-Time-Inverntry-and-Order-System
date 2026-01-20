# Real-Time Inventory & Order Management System

A complete full-stack application with real-time inventory management, supporting concurrent users and preventing race conditions.

## 🏗️ Architecture

### Backend (Node.js + Express + MongoDB)
- **Stock Control**: All stock calculations happen only in the backend
- **Concurrency Handling**: Optimistic locking with version control prevents race conditions
- **Real-time Updates**: Socket.IO for instant stock synchronization
- **Transaction Safety**: MongoDB transactions ensure data integrity

### Applications
1. **Staff Mobile App** (React Native) - For placing orders
2. **Admin Web App** (React) - For monitoring inventory

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- MongoDB (running on localhost:27017)
- React Native development environment (for mobile app)

### Setup Steps

1. **Start MongoDB**
```bash
mongod
```

2. **Setup Backend**
```bash
cd backend
npm install
npm run seed  # Initialize database with sample products
npm start     # Start backend server on port 5000
```

3. **Setup Admin Web App**
```bash
cd admin
npm install
npm start     # Opens http://localhost:3000
```

4. **Setup Mobile App**
```bash
cd mobile
npm install
npm start     # Start Metro bundler
# Then run on Android/iOS:
npm run android  # or npm run ios
```

## 📋 Modules Completed

### ✅ Module 1: Inventory & Place Order
- Backend with product and order management
- Staff mobile app with product listing and order placement
- Stock reduction handled entirely in backend

### ✅ Module 2: Prevent Wrong Orders
- Enhanced backend validation for insufficient stock
- Clear error messages in mobile app
- Invalid orders never affect stock values

### ✅ Module 3: Real-Time Stock Updates
- Socket.IO implementation for instant updates
- Stock updates appear within 1 second
- No page refresh required
- Responsive admin web app with real-time monitoring

### ✅ Module 4: Handle Multiple Users
- Optimistic locking prevents race conditions
- Concurrent order handling with proper transaction management
- Stock integrity maintained under high concurrency

## 🔧 Key Features

### Stock Control System
- **Backend-only calculations**: No frontend stock manipulation
- **Atomic operations**: Stock updates are transactional
- **Version control**: Prevents concurrent modification conflicts
- **Real-time synchronization**: Instant updates across all clients

### Concurrency Handling
- **Optimistic locking**: Uses version numbers to detect conflicts
- **Transaction safety**: MongoDB transactions ensure ACID properties
- **Conflict resolution**: Clear error messages for concurrent operations
- **Stock integrity**: Never allows negative stock values

### Real-Time Features
- **Socket.IO integration**: Bidirectional communication
- **Room-based broadcasting**: Separate channels for staff and admin
- **Connection monitoring**: Status indicators and reconnection
- **Instant updates**: Stock changes reflected immediately

## 🧪 Testing

### Concurrency Test
Run the built-in concurrency test to verify race condition prevention:
```bash
cd backend
node test-concurrency.js
```

This test simulates 5 concurrent orders and verifies stock integrity.

### Manual Testing
1. Open multiple mobile app instances
2. Open admin web dashboard
3. Place orders simultaneously from different devices
4. Verify stock updates in real-time
5. Check that stock never goes negative

## 📱 Application URLs

- **Backend API**: http://localhost:5000
- **Admin Dashboard**: http://localhost:3000
- **Mobile App**: Runs on device/emulator

## 🔌 API Endpoints

### Products
- `GET /api/products` - Get all products with current stock

### Orders
- `POST /api/orders` - Place an order
  ```json
  {
    "productId": "product_id",
    "quantity": 5
  }
  ```

## 🎯 System Behavior

### When Two Users Act Simultaneously
1. **First user** places order successfully
2. **Second user** gets clear error if insufficient stock
3. **Stock values** remain accurate and never negative
4. **Real-time updates** reflect changes instantly
5. **No race conditions** due to optimistic locking

### Error Handling
- **Insufficient stock**: Clear message with available/required quantities
- **Concurrent conflicts**: User-friendly explanation of simultaneous orders
- **Network issues**: Graceful handling with reconnection attempts

## 🛡️ Safety Features

- **Input validation**: All inputs validated on backend
- **Transaction rollback**: Failed operations don't affect data
- **Version checking**: Prevents lost updates
- **Stock boundaries**: Enforces non-negative stock values
- **Error isolation**: One failed order doesn't affect others

## 📊 Monitoring

The admin dashboard provides:
- Real-time stock levels
- Connection status indicators
- Last update timestamps
- Stock level categorization (Good/Medium/Low/Out)
- Statistics overview

## 🔄 Real-Time Communication

Socket.IO events:
- `joinAdmin` - Admin joins admin room
- `joinStaff` - Staff joins staff room
- `stockUpdate` - Stock update to staff
- `adminStockUpdate` - Stock update to admin
- `globalStockUpdate` - Global stock update

## 📝 Final Explanation

### How Stock is Controlled
All stock calculations happen exclusively in the backend using MongoDB transactions. The frontend only displays stock levels and sends order requests. Backend validates stock availability, updates values atomically, and broadcasts changes via Socket.IO.

### How Real-Time Updates Work
Socket.IO maintains persistent connections with all clients. When stock changes, the backend broadcasts updates to relevant rooms (staff/admin). Clients receive these updates and refresh their UI instantly without page reload.

### How System Behaves with Multiple Users
The system uses optimistic locking with version numbers. When two users place orders simultaneously:
1. First transaction succeeds and increments version
2. Second transaction detects version mismatch and fails gracefully
3. Users get clear error messages explaining the conflict
4. Stock integrity is always maintained
5. Real-time updates ensure all users see current stock levels

This architecture ensures data consistency, prevents race conditions, and provides excellent user experience under concurrent load.
