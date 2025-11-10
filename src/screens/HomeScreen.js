import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  Modal,
} from 'react-native';
import {PRODUCTS} from '../data/products';
import {Storage} from '../utils/storage';
import {
  formatCurrency,
  generateTransactionId,
  calculateTax,
  calculateDiscount,
  calculateTotal,
} from '../utils/formatters';
import RNPrint from 'react-native-print';

const TAX_RATE = 10; // PPN 10%

const HomeScreen = ({navigation}) => {
  const [products, setProducts] = useState(PRODUCTS);
  const [cart, setCart] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [showCheckout, setShowCheckout] = useState(false);

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
      if (existingItem.quantity >= product.stock) {
        Alert.alert('Stok Tidak Cukup', `Stok ${product.name} hanya tersedia ${product.stock} unit`);
        return;
      }
      setCart(cart.map(item =>
        item.id === product.id
          ? {...item, quantity: item.quantity + 1}
          : item
      ));
    } else {
      setCart([...cart, {...product, quantity: 1}]);
    }
  };

  const removeFromCart = (productId) => {
    const item = cart.find(item => item.id === productId);
    if (item.quantity > 1) {
      setCart(cart.map(item =>
        item.id === productId
          ? {...item, quantity: item.quantity - 1}
          : item
      ));
    } else {
      setCart(cart.filter(item => item.id !== productId));
    }
  };

  const deleteFromCart = (productId) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = calculateTax(subtotal, TAX_RATE);
  const discount = calculateDiscount(subtotal, discountPercent);
  const total = calculateTotal(subtotal, tax, discount);

  const handleCheckout = () => {
    if (cart.length === 0) {
      Alert.alert('Keranjang Kosong', 'Tambahkan produk terlebih dahulu');
      return;
    }
    setShowCheckout(true);
  };

  const confirmCheckout = async () => {
    const transaction = {
      id: generateTransactionId(),
      date: new Date().toISOString(),
      items: cart,
      subtotal,
      tax,
      discount,
      total,
      discountPercent,
    };

    await Storage.saveTransaction(transaction);

    // Print receipt
    await printReceipt(transaction);

    // Clear cart
    setCart([]);
    setDiscountPercent(0);
    setShowCheckout(false);

    Alert.alert('Transaksi Berhasil', `Total: ${formatCurrency(total)}`, [
      {text: 'OK', onPress: () => navigation.navigate('History')}
    ]);
  };

  const printReceipt = async (transaction) => {
    const itemsHtml = transaction.items.map(item => `
      <tr>
        <td>${item.name}</td>
        <td style="text-align: center">${item.quantity}</td>
        <td style="text-align: right">${formatCurrency(item.price)}</td>
        <td style="text-align: right">${formatCurrency(item.price * item.quantity)}</td>
      </tr>
    `).join('');

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Struk ${transaction.id}</title>
          <style>
            body { font-family: monospace; padding: 20px; }
            h1 { text-align: center; margin-bottom: 5px; }
            .info { text-align: center; margin-bottom: 20px; font-size: 12px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
            th, td { padding: 8px; text-align: left; }
            th { border-bottom: 2px solid #000; }
            .totals { margin-top: 20px; }
            .totals div { display: flex; justify-content: space-between; padding: 5px 0; }
            .total-final { font-size: 18px; font-weight: bold; border-top: 2px solid #000; padding-top: 10px; margin-top: 10px; }
            .footer { text-align: center; margin-top: 30px; font-size: 12px; }
          </style>
        </head>
        <body>
          <h1>POS APP</h1>
          <div class="info">
            <div>Struk Transaksi</div>
            <div>ID: ${transaction.id}</div>
            <div>${new Date(transaction.date).toLocaleString('id-ID')}</div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th style="text-align: center">Qty</th>
                <th style="text-align: right">Harga</th>
                <th style="text-align: right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          <div class="totals">
            <div><span>Subtotal:</span><span>${formatCurrency(transaction.subtotal)}</span></div>
            <div><span>PPN (10%):</span><span>${formatCurrency(transaction.tax)}</span></div>
            ${transaction.discount > 0 ? `<div><span>Diskon (${transaction.discountPercent}%):</span><span>-${formatCurrency(transaction.discount)}</span></div>` : ''}
            <div class="total-final"><span>TOTAL:</span><span>${formatCurrency(transaction.total)}</span></div>
          </div>

          <div class="footer">
            <p>Terima kasih atas kunjungan Anda!</p>
            <p>Silakan datang kembali</p>
          </div>
        </body>
      </html>
    `;

    try {
      await RNPrint.print({html});
    } catch (error) {
      console.error('Print error:', error);
    }
  };

  const ProductCard = ({item}) => (
    <TouchableOpacity style={styles.productCard} onPress={() => addToCart(item)}>
      <Text style={styles.productImage}>{item.image}</Text>
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.productPrice}>{formatCurrency(item.price)}</Text>
        <Text style={styles.productStock}>Stok: {item.stock}</Text>
      </View>
    </TouchableOpacity>
  );

  const CartItem = ({item}) => (
    <View style={styles.cartItem}>
      <View style={styles.cartItemInfo}>
        <Text style={styles.cartItemImage}>{item.image}</Text>
        <View style={styles.cartItemDetails}>
          <Text style={styles.cartItemName}>{item.name}</Text>
          <Text style={styles.cartItemPrice}>{formatCurrency(item.price)}</Text>
        </View>
      </View>
      <View style={styles.cartItemActions}>
        <TouchableOpacity style={styles.cartButton} onPress={() => removeFromCart(item.id)}>
          <Text style={styles.cartButtonText}>-</Text>
        </TouchableOpacity>
        <Text style={styles.cartItemQuantity}>{item.quantity}</Text>
        <TouchableOpacity style={styles.cartButton} onPress={() => addToCart(item)}>
          <Text style={styles.cartButtonText}>+</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteButton} onPress={() => deleteFromCart(item.id)}>
          <Text style={styles.deleteButtonText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.productsSection}>
        <Text style={styles.sectionTitle}>Produk</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Cari produk..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#999"
        />
        <FlatList
          data={filteredProducts}
          renderItem={({item}) => <ProductCard item={item} />}
          keyExtractor={item => item.id}
          numColumns={2}
          contentContainerStyle={styles.productsList}
        />
      </View>

      <View style={styles.cartSection}>
        <Text style={styles.sectionTitle}>Keranjang ({cart.length})</Text>
        {cart.length === 0 ? (
          <View style={styles.emptyCart}>
            <Text style={styles.emptyCartText}>Keranjang masih kosong</Text>
          </View>
        ) : (
          <>
            <ScrollView style={styles.cartList}>
              {cart.map(item => <CartItem key={item.id} item={item} />)}
            </ScrollView>

            <View style={styles.discountSection}>
              <Text style={styles.discountLabel}>Diskon (%):</Text>
              <TextInput
                style={styles.discountInput}
                placeholder="0"
                keyboardType="numeric"
                value={discountPercent.toString()}
                onChangeText={(text) => {
                  const value = parseInt(text) || 0;
                  setDiscountPercent(Math.min(100, Math.max(0, value)));
                }}
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.summarySection}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal:</Text>
                <Text style={styles.summaryValue}>{formatCurrency(subtotal)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>PPN (10%):</Text>
                <Text style={styles.summaryValue}>{formatCurrency(tax)}</Text>
              </View>
              {discount > 0 && (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Diskon ({discountPercent}%):</Text>
                  <Text style={[styles.summaryValue, styles.discountValue]}>
                    -{formatCurrency(discount)}
                  </Text>
                </View>
              )}
              <View style={[styles.summaryRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>TOTAL:</Text>
                <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.checkoutButton} onPress={handleCheckout}>
              <Text style={styles.checkoutButtonText}>CHECKOUT</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      <Modal
        visible={showCheckout}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCheckout(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Konfirmasi Transaksi</Text>
            <Text style={styles.modalText}>Total Pembayaran:</Text>
            <Text style={styles.modalAmount}>{formatCurrency(total)}</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setShowCheckout(false)}>
                <Text style={styles.modalButtonText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={confirmCheckout}>
                <Text style={styles.modalButtonText}>Bayar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
  },
  productsSection: {
    flex: 2,
    padding: 15,
  },
  cartSection: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: 15,
    borderLeftWidth: 1,
    borderLeftColor: '#E0E0E0',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  searchInput: {
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#DDD',
    fontSize: 16,
    color: '#333',
  },
  productsList: {
    paddingBottom: 20,
  },
  productCard: {
    flex: 1,
    backgroundColor: '#FFF',
    margin: 5,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    elevation: 2,
  },
  productImage: {
    fontSize: 50,
    marginBottom: 10,
  },
  productInfo: {
    alignItems: 'center',
    width: '100%',
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
    textAlign: 'center',
    color: '#333',
  },
  productPrice: {
    fontSize: 14,
    color: '#4A90E2',
    fontWeight: 'bold',
    marginBottom: 3,
  },
  productStock: {
    fontSize: 12,
    color: '#666',
  },
  emptyCart: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCartText: {
    fontSize: 16,
    color: '#999',
  },
  cartList: {
    flex: 1,
    marginBottom: 15,
  },
  cartItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  cartItemInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  cartItemImage: {
    fontSize: 30,
    marginRight: 10,
  },
  cartItemDetails: {
    flex: 1,
  },
  cartItemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  cartItemPrice: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  cartItemActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cartButton: {
    backgroundColor: '#4A90E2',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cartItemQuantity: {
    marginHorizontal: 10,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  deleteButton: {
    marginLeft: 10,
  },
  deleteButtonText: {
    fontSize: 20,
  },
  discountSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
  },
  discountLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 10,
    color: '#333',
  },
  discountInput: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DDD',
    fontSize: 16,
    color: '#333',
  },
  summarySection: {
    marginBottom: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  discountValue: {
    color: '#E74C3C',
  },
  totalRow: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 2,
    borderTopColor: '#333',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  checkoutButton: {
    backgroundColor: '#27AE60',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  checkoutButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFF',
    padding: 30,
    borderRadius: 12,
    width: '80%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  modalText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
  },
  modalAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginBottom: 30,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonCancel: {
    backgroundColor: '#E0E0E0',
  },
  modalButtonConfirm: {
    backgroundColor: '#27AE60',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
});

export default HomeScreen;
