# Inventory Management Admin Dashboard

Responsive web application for administrators to monitor inventory in real-time.

## Features

- Real-time stock updates using Socket.IO
- Responsive design (desktop, tablet, mobile)
- Product inventory overview
- Stock level indicators (Good, Medium, Low, Out of Stock)
- Connection status monitoring
- Statistics dashboard

## Setup Instructions

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Open http://localhost:3000 in your browser

## Requirements

- Backend server running on http://localhost:5000
- MongoDB running on localhost:27017
- Node.js and npm installed

## Real-time Features

- Stock updates appear instantly when orders are placed
- Connection status indicator
- Last update timestamp
- Automatic reconnection on connection loss

## Responsive Design

- Desktop: Multi-column grid layout
- Tablet: Optimized 2-column layout  
- Mobile: Single column layout with touch-friendly interface
