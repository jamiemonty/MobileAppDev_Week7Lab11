// ProductBasketScreen
// - Purpose: Displays user's basket with items, quantities, and total price
// - Key inputs: none (fetches basket from backend on mount)
// - Key outputs: displays basket items with remove/update quantity controls, shows total
// - Notes: Communicates with backend via basketApi

import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  Image,
} from 'react-native';

import basketApi from '../api/basketApi';

const USER_ID = 'default-user'; // Temporary user ID until authentication is implemented

export default function ProductBasketScreen({ navigation }) {
  const [basket, setBasket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState(null);

  useEffect(() => {
    loadBasket();
  }, []);

  // Load basket from backend
  async function loadBasket() {
    try {
      setLoading(true);
      const basketData = await basketApi.getBasket(USER_ID);
      setBasket(basketData);
    } catch (err) {
      console.error('Error loading basket:', err);
      Alert.alert('Error', 'Failed to load basket');
    } finally {
      setLoading(false);
    }
  }

  // Remove item from basket
  async function removeItem(productId) {
    try {
      setRemoving(productId);
      const updatedBasket = await basketApi.removeFromBasket(USER_ID, productId);
      setBasket(updatedBasket);
      Alert.alert('Success', 'Item removed from basket');
    } catch (err) {
      Alert.alert('Error', String(err));
    } finally {
      setRemoving(null);
    }
  }

  // Update quantity of item
  async function updateQuantity(productId, newQuantity) {
    if (newQuantity < 1) {
      // If quantity becomes 0, remove the item
      removeItem(productId);
      return;
    }

    try {
      const updatedBasket = await basketApi.updateQuantity(USER_ID, productId, newQuantity);
      setBasket(updatedBasket);
    } catch (err) {
      Alert.alert('Error', String(err));
    }
  }

  // Clear entire basket
  async function clearBasket() {
    Alert.alert(
      'Clear Basket',
      'Are you sure you want to remove all items?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedBasket = await basketApi.clearBasket(USER_ID);
              setBasket(updatedBasket);
              Alert.alert('Success', 'Basket cleared');
            } catch (err) {
              Alert.alert('Error', String(err));
            }
          },
        },
      ]
    );
  }

  function renderBasketItem({ item }) {
    const product = item.product;
    const isRemoving = removing === (product._id || product.id);

    return (
      <View style={styles.itemCard}>
        <View style={styles.itemRow}>
          {product.image ? (
            <Image source={{ uri: product.image }} style={styles.itemImage} />
          ) : (
            <View style={styles.placeholderImage}>
              <Text style={styles.placeholderText}>No Image</Text>
            </View>
          )}

          <View style={styles.itemInfo}>
            <Text style={styles.itemName}>{product.name}</Text>
            <Text style={styles.itemPrice}>
              ${item.priceAtAdd ? item.priceAtAdd.toFixed(2) : '0.00'}
            </Text>

            {/* Quantity controls */}
            <View style={styles.quantityRow}>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => updateQuantity(product._id || product.id, item.quantity - 1)}
              >
                <Text style={styles.quantityButtonText}>−</Text>
              </TouchableOpacity>
              
              <Text style={styles.quantityText}>{item.quantity}</Text>
              
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => updateQuantity(product._id || product.id, item.quantity + 1)}
              >
                <Text style={styles.quantityButtonText}>+</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.itemTotal}>
              Total: ${(item.priceAtAdd * item.quantity).toFixed(2)}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => removeItem(product._id || product.id)}
            disabled={isRemoving}
          >
            {isRemoving ? (
              <ActivityIndicator size="small" color="#FF3B30" />
            ) : (
              <Text style={styles.removeButtonText}>✕</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading basket...</Text>
      </View>
    );
  }

  const isEmpty = !basket || basket.items.length === 0;

  return (
    <View style={styles.container}>
      {isEmpty ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Your basket is empty</Text>
          <TouchableOpacity
            style={styles.shopButton}
            onPress={() => navigation.navigate('ProductBrowser')}
          >
            <Text style={styles.shopButtonText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={basket.items}
            keyExtractor={(item, idx) => item.product._id || item.product.id || String(idx)}
            renderItem={renderBasketItem}
            contentContainerStyle={styles.listContent}
          />

          {/* Basket summary */}
          <View style={styles.summaryContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Items:</Text>
              <Text style={styles.summaryValue}>
                {basket.items.reduce((sum, item) => sum + item.quantity, 0)}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total Price:</Text>
              <Text style={styles.totalValue}>
                ${basket.totalPrice ? basket.totalPrice.toFixed(2) : '0.00'}
              </Text>
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.clearButton}
                onPress={clearBasket}
              >
                <Text style={styles.clearButtonText}>Clear Basket</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.checkoutButton}
                onPress={() => Alert.alert('Checkout')}
              >
                <Text style={styles.checkoutButtonText}>Checkout</Text>
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  shopButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  shopButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
  },
  itemCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 6,
    marginRight: 12,
  },
  placeholderImage: {
    width: 80,
    height: 80,
    backgroundColor: '#e0e0e0',
    borderRadius: 6,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#999',
    fontSize: 10,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  quantityButton: {
    width: 32,
    height: 32,
    backgroundColor: '#007AFF',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  quantityText: {
    marginHorizontal: 16,
    fontSize: 16,
    fontWeight: '600',
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: '700',
    color: '#007AFF',
  },
  removeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#FF3B30',
    fontSize: 24,
    fontWeight: '600',
  },
  summaryContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '700',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#007AFF',
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 12,
  },
  clearButton: {
    flex: 1,
    backgroundColor: '#FF3B30',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  checkoutButton: {
    flex: 2,
    backgroundColor: '#34C759',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  checkoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
