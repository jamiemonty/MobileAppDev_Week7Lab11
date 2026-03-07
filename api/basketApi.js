// basketApi
// - Purpose: Centralized basket-related HTTP calls to the backend REST API.
// - Exports:
//    - getBasket(userId): GET /basket -> returns user's basket
//    - addToBasket(userId, productId, quantity): POST /basket/add -> adds product to basket
//    - removeFromBasket(userId, productId): DELETE /basket/:productId -> removes product from basket
//    - updateQuantity(userId, productId, quantity): PUT /basket/:productId -> updates item quantity
//    - clearBasket(userId): DELETE /basket -> clears entire basket
// - Notes: All functions throw on non-OK responses. BASE_URL should point to backend server.

import { BASE_URL as CONFIG_BASE_URL } from '../config.example';
const BASE_URL = CONFIG_BASE_URL || 'https://theda-unstylized-kyoko.ngrok-free.dev';

// Fetch user's basket from the backend
// Throws an Error if the response is not ok.
async function getBasket(userId = 'default-user') {
  const res = await fetch(`${BASE_URL}/basket?userId=${userId}`, {
    headers: { 
      'Content-Type': 'application/json', 
      'ngrok-skip-browser-warning': 'true',
      'x-user-id': userId
    }
  });
  if (!res.ok) throw new Error(`Server responded ${res.status}`);
  return res.json();
}

// Add a product to the basket
// Returns parsed JSON response when available; throws on non-OK responses.
async function addToBasket(userId = 'default-user', productId, quantity = 1) {
  const res = await fetch(`${BASE_URL}/basket/add`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json', 
      'ngrok-skip-browser-warning': 'true',
      'x-user-id': userId
    },
    body: JSON.stringify({ productId, quantity, userId }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Server: ${res.status} ${text}`);
  }
  return res.json();
}

// Remove a product from the basket by productId
// Throws on non-OK responses and returns parsed JSON.
async function removeFromBasket(userId = 'default-user', productId) {
  const res = await fetch(`${BASE_URL}/basket/${productId}?userId=${userId}`, {
    method: 'DELETE',
    headers: { 
      'ngrok-skip-browser-warning': 'true',
      'x-user-id': userId
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Server: ${res.status} ${text}`);
  }
  return res.json();
}

// Update the quantity of a product in the basket
// Throws on non-OK responses and returns parsed JSON.
async function updateQuantity(userId = 'default-user', productId, quantity) {
  const res = await fetch(`${BASE_URL}/basket/${productId}`, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json', 
      'ngrok-skip-browser-warning': 'true',
      'x-user-id': userId
    },
    body: JSON.stringify({ quantity, userId }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Server: ${res.status} ${text}`);
  }
  return res.json();
}

// Clear entire basket
// Returns updated (empty) basket on success, throws on failure.
async function clearBasket(userId = 'default-user') {
  const res = await fetch(`${BASE_URL}/basket?userId=${userId}`, {
    method: 'DELETE',
    headers: { 
      'ngrok-skip-browser-warning': 'true',
      'x-user-id': userId
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Server: ${res.status} ${text}`);
  }
  return res.json();
}

export default {
  getBasket,
  addToBasket,
  removeFromBasket,
  updateQuantity,
  clearBasket,
};
