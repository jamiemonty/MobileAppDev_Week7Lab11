// ProductBrowserScreen
// - Purpose: Allows users to browse products and add them to their basket.
// - Key inputs: none (uses useProducts hook to fetch product list)
// - Key outputs: displays product list with "Add to Basket" buttons, shows basket item count
// - Notes: Read-only view - no editing/deleting products. Basket management delegated to basketApi.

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

import useProducts from '../hooks/useProducts';
import basketApi from '../api/basketApi';

const USER_ID = 'default-user'; // Temporary user ID 

export default function ProductBrowserScreen({ navigation }) {
  const { products, loading, fetchProducts } = useProducts();
  const [basketCount, setBasketCount] = useState(0);
  const [addingToBasket, setAddingToBasket] = useState(false);

  useEffect(() => {
    fetchProducts();
    loadBasketCount();
  }, []);

  // Load current basket count
  async function loadBasketCount() {
    try {
      const basket = await basketApi.getBasket(USER_ID);
      const count = basket.items.reduce((sum, item) => sum + item.quantity, 0);
      setBasketCount(count);
    } catch (err) {
      console.error('Error loading basket count:', err);
    }
  }

  // Add product to basket via backend API
  async function addToBasket(product) {
    try {
      setAddingToBasket(true);
      await basketApi.addToBasket(USER_ID, product._id || product.id, 1);
      
      setBasketCount(prev => prev + 1);
      Alert.alert('Success', `${product.name} added to basket!`);
    } catch (err) {
      Alert.alert('Error', String(err));
    } finally {
      setAddingToBasket(false);
    }
  }

  function viewBasket() {
    navigation.navigate('ProductBasket');
  }

  function renderProduct({ item }) {
    return (
      <View style={styles.productCard}>
        {item.image ? (
          <Image source={{ uri: item.image }} style={styles.productImage} />
        ) : (
          <View style={styles.placeholderImage}>
            <Text style={styles.placeholderText}>No Image</Text>
          </View>
        )}
        
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{item.name}</Text>
          {item.description ? (
            <Text style={styles.productDescription} numberOfLines={2}>
              {item.description}
            </Text>
          ) : null}
          <Text style={styles.productPrice}>
            ${item.price !== undefined ? item.price.toFixed(2) : '0.00'}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => addToBasket(item)}
          disabled={addingToBasket}
        >
          <Text style={styles.addButtonText}>Add to Basket</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with basket button */}
      <View style={styles.headerRow}>
        <Text style={styles.header}>Browse Products</Text>
        <TouchableOpacity style={styles.basketButton} onPress={viewBasket}>
          <Text style={styles.basketButtonText}>
            Basket ({basketCount})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Product List */}
      {loading ? (
        <ActivityIndicator size="large" style={styles.loader} />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item, idx) => item._id || item.id || String(idx)}
          renderItem={renderProduct}
          ListEmptyComponent={
            <Text style={styles.empty}>No products available.</Text>
          }
          contentContainerStyle={products.length === 0 ? styles.emptyContainer : styles.listContent}
        />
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff',
  },
  header: {
    fontSize: 20,
    fontWeight: '700',
  },
  basketButton: {
    backgroundColor: '#093cc9',
    paddingHorizontal: 55,
    paddingVertical: 10,
    borderRadius: 10,
  },
  basketButtonText: {
    color: '#fcfcfc',
    fontWeight: '600',
    fontSize: 14,
  },
  listContent: {
    padding: 16,
  },
  productCard: {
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
  productImage: {
    width: '100%',
    height: 150,
    borderRadius: 6,
    marginBottom: 8,
  },
  placeholderImage: {
    width: '100%',
    height: 150,
    backgroundColor: '#e0e0e0',
    borderRadius: 6,
    marginBottom: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#999',
    fontSize: 14,
  },
  productInfo: {
    marginBottom: 12,
  },
  productName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  productDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#007AFF',
  },
  addButton: {
    backgroundColor: '#51d34d',
    paddingVertical: 12,
    borderRadius: 0,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  loader: {
    marginTop: 40,
  },
  empty: {
    textAlign: 'center',
    color: '#666',
    marginTop: 40,
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
  },
});