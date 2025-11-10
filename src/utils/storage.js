import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  USER: '@user',
  TRANSACTIONS: '@transactions',
  PRODUCTS: '@products',
};

export const Storage = {
  // User methods
  async saveUser(user) {
    try {
      await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
      return true;
    } catch (error) {
      console.error('Error saving user:', error);
      return false;
    }
  },

  async getUser() {
    try {
      const user = await AsyncStorage.getItem(KEYS.USER);
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  },

  async removeUser() {
    try {
      await AsyncStorage.removeItem(KEYS.USER);
      return true;
    } catch (error) {
      console.error('Error removing user:', error);
      return false;
    }
  },

  // Transaction methods
  async saveTransaction(transaction) {
    try {
      const transactions = await this.getTransactions();
      transactions.unshift(transaction);
      await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));
      return true;
    } catch (error) {
      console.error('Error saving transaction:', error);
      return false;
    }
  },

  async getTransactions() {
    try {
      const transactions = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
      return transactions ? JSON.parse(transactions) : [];
    } catch (error) {
      console.error('Error getting transactions:', error);
      return [];
    }
  },

  // Product methods
  async saveProducts(products) {
    try {
      await AsyncStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
      return true;
    } catch (error) {
      console.error('Error saving products:', error);
      return false;
    }
  },

  async getProducts() {
    try {
      const products = await AsyncStorage.getItem(KEYS.PRODUCTS);
      return products ? JSON.parse(products) : null;
    } catch (error) {
      console.error('Error getting products:', error);
      return null;
    }
  },
};

export default Storage;
