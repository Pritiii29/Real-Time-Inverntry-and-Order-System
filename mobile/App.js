import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  StyleSheet,
  Modal,
  Button
} from 'react-native';
import io from 'socket.io-client';

const API_URL = 'http://192.168.1.25:5000'; // Your actual IP address

const App = () => {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [orderQuantity, setOrderQuantity] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    fetchProducts();
    
    const newSocket = io(API_URL);
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Connected to server');
      newSocket.emit('joinStaff');
    });

    newSocket.on('stockUpdate', (data) => {
      console.log('Stock update received:', data);
      setProducts(prevProducts => 
        prevProducts.map(product => 
          product._id === data.productId 
            ? { ...product, stock: data.newStock }
            : product
        )
      );
    });

    newSocket.on('globalStockUpdate', (data) => {
      console.log('Global stock update received:', data);
      setProducts(prevProducts => 
        prevProducts.map(product => 
          product._id === data.productId 
            ? { ...product, stock: data.newStock }
            : product
        )
      );
    });

    newSocket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  const fetchProducts = async () => {
    try {
      console.log('Fetching products from:', `${API_URL}/api/products`);
      const response = await fetch(`${API_URL}/api/products`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Products fetched successfully:', data.length);
      setProducts(data);
    } catch (error) {
      console.error('Fetch products error:', error);
      Alert.alert('Error', `Failed to fetch products: ${error.message}`);
    }
  };

  const placeOrder = async () => {
    if (!selectedProduct || !orderQuantity || parseInt(orderQuantity) <= 0) {
      Alert.alert('Validation Error', 'Please enter a valid quantity greater than 0');
      return;
    }

    const requestedQuantity = parseInt(orderQuantity);
    
    if (requestedQuantity > selectedProduct.stock) {
      Alert.alert(
        'Insufficient Stock', 
        `Only ${selectedProduct.stock} units available. You requested ${requestedQuantity} units.`
      );
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId: selectedProduct._id,
          quantity: requestedQuantity
        })
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert(
          'Order Successful', 
          `Order placed successfully! ${requestedQuantity} units of ${selectedProduct.name} ordered.\nRemaining stock: ${data.updatedStock}`
        );
        setModalVisible(false);
        setOrderQuantity('');
        setSelectedProduct(null);
      } else {
        if (data.message && data.message.includes('Insufficient stock')) {
          Alert.alert('Order Failed', data.message);
        } else if (data.message && data.message.includes('Concurrency conflict')) {
          Alert.alert(
            'Concurrent Order Detected', 
            'Another user placed an order for this product at the same time. Please try again with the updated stock.'
          );
        } else {
          Alert.alert('Order Failed', data.message || 'Failed to place order. Please try again.');
        }
      }
    } catch (error) {
      Alert.alert('Network Error', 'Unable to connect to server. Please check your connection and try again.');
    }
  };

  const openOrderModal = (product) => {
    setSelectedProduct(product);
    setModalVisible(true);
  };

  const renderProduct = ({ item }) => (
    <View style={styles.productCard}>
      <View style={styles.productInfo}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.stockText}>Available: {item.stock}</Text>
      </View>
      <TouchableOpacity 
        style={styles.orderButton}
        onPress={() => openOrderModal(item)}
      >
        <Text style={styles.orderButtonText}>Order</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Inventory Management</Text>
      </View>
      
      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={item => item._id}
        style={styles.productList}
      />

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => {
          setModalVisible(!modalVisible);
        }}
      >
        <View style={styles.modalView}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Place Order</Text>
            {selectedProduct && (
              <>
                <Text style={styles.modalProduct}>Product: {selectedProduct.name}</Text>
                <Text style={styles.modalStock}>Available: {selectedProduct.stock}</Text>
                <TextInput
                  style={styles.quantityInput}
                  placeholder="Enter quantity"
                  keyboardType="numeric"
                  value={orderQuantity}
                  onChangeText={setOrderQuantity}
                />
                <View style={styles.modalButtons}>
                  <Button title="Cancel" onPress={() => setModalVisible(false)} />
                  <Button title="Place Order" onPress={placeOrder} />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#007bff',
    padding: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  productList: {
    flex: 1,
    padding: 10,
  },
  productCard: {
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 10,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  stockText: {
    fontSize: 14,
    color: '#666',
  },
  orderButton: {
    backgroundColor: '#28a745',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
  },
  orderButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  modalView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  modalProduct: {
    fontSize: 16,
    marginBottom: 10,
  },
  modalStock: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  quantityInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 10,
    borderRadius: 5,
    marginBottom: 15,
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
});

export default App;
