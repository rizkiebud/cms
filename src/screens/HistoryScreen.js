import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import {Storage} from '../utils/storage';
import {formatCurrency, formatDate} from '../utils/formatters';
import RNPrint from 'react-native-print';

const HistoryScreen = () => {
  const [transactions, setTransactions] = useState([]);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    loadTransactions();
    const interval = setInterval(loadTransactions, 2000);
    return () => clearInterval(interval);
  }, []);

  const loadTransactions = async () => {
    const data = await Storage.getTransactions();
    setTransactions(data);
  };

  const viewDetails = (transaction) => {
    setSelectedTransaction(transaction);
    setModalVisible(true);
  };

  const reprintReceipt = async (transaction) => {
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

  const TransactionCard = ({item}) => (
    <TouchableOpacity style={styles.card} onPress={() => viewDetails(item)}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardId}>{item.id}</Text>
        <Text style={styles.cardTotal}>{formatCurrency(item.total)}</Text>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardDate}>{formatDate(item.date)}</Text>
        <Text style={styles.cardItems}>
          {item.items.length} item{item.items.length > 1 ? 's' : ''}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const calculateStats = () => {
    const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0);
    const totalTransactions = transactions.length;
    const totalItems = transactions.reduce((sum, t) =>
      sum + t.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
    );
    return {totalRevenue, totalTransactions, totalItems};
  };

  const stats = calculateStats();

  return (
    <View style={styles.container}>
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.totalTransactions}</Text>
          <Text style={styles.statLabel}>Total Transaksi</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.totalItems}</Text>
          <Text style={styles.statLabel}>Total Item</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, styles.statValueMoney]}>
            {formatCurrency(stats.totalRevenue)}
          </Text>
          <Text style={styles.statLabel}>Total Pendapatan</Text>
        </View>
      </View>

      <Text style={styles.title}>Riwayat Transaksi</Text>

      {transactions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Belum ada transaksi</Text>
        </View>
      ) : (
        <FlatList
          data={transactions}
          renderItem={({item}) => <TransactionCard item={item} />}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
        />
      )}

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedTransaction && (
              <>
                <Text style={styles.modalTitle}>Detail Transaksi</Text>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalId}>{selectedTransaction.id}</Text>
                  <Text style={styles.modalDate}>
                    {formatDate(selectedTransaction.date)}
                  </Text>
                </View>

                <ScrollView style={styles.modalBody}>
                  <Text style={styles.itemsTitle}>Item Pembelian:</Text>
                  {selectedTransaction.items.map((item, index) => (
                    <View key={index} style={styles.itemRow}>
                      <Text style={styles.itemEmoji}>{item.image}</Text>
                      <View style={styles.itemDetails}>
                        <Text style={styles.itemName}>{item.name}</Text>
                        <Text style={styles.itemPrice}>
                          {item.quantity} x {formatCurrency(item.price)}
                        </Text>
                      </View>
                      <Text style={styles.itemTotal}>
                        {formatCurrency(item.price * item.quantity)}
                      </Text>
                    </View>
                  ))}

                  <View style={styles.modalSummary}>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>Subtotal:</Text>
                      <Text style={styles.summaryValue}>
                        {formatCurrency(selectedTransaction.subtotal)}
                      </Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>PPN (10%):</Text>
                      <Text style={styles.summaryValue}>
                        {formatCurrency(selectedTransaction.tax)}
                      </Text>
                    </View>
                    {selectedTransaction.discount > 0 && (
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>
                          Diskon ({selectedTransaction.discountPercent}%):
                        </Text>
                        <Text style={[styles.summaryValue, styles.discountValue]}>
                          -{formatCurrency(selectedTransaction.discount)}
                        </Text>
                      </View>
                    )}
                    <View style={[styles.summaryRow, styles.totalRow]}>
                      <Text style={styles.totalLabel}>TOTAL:</Text>
                      <Text style={styles.totalValue}>
                        {formatCurrency(selectedTransaction.total)}
                      </Text>
                    </View>
                  </View>
                </ScrollView>

                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.printButton]}
                    onPress={() => {
                      reprintReceipt(selectedTransaction);
                      setModalVisible(false);
                    }}>
                    <Text style={styles.modalButtonText}>🖨️ Cetak Ulang</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.closeButton]}
                    onPress={() => setModalVisible(false)}>
                    <Text style={styles.modalButtonText}>Tutup</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 15,
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    elevation: 2,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginBottom: 5,
  },
  statValueMoney: {
    fontSize: 16,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
  list: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#FFF',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardId: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  cardTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#27AE60',
  },
  cardBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardDate: {
    fontSize: 13,
    color: '#666',
  },
  cardItems: {
    fontSize: 13,
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    width: '90%',
    maxHeight: '80%',
    padding: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: '#333',
  },
  modalHeader: {
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  modalId: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  modalDate: {
    fontSize: 14,
    color: '#666',
  },
  modalBody: {
    maxHeight: 300,
  },
  itemsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  itemEmoji: {
    fontSize: 30,
    marginRight: 10,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 3,
  },
  itemPrice: {
    fontSize: 12,
    color: '#666',
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  modalSummary: {
    marginTop: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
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
  modalButtons: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 10,
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  printButton: {
    backgroundColor: '#4A90E2',
  },
  closeButton: {
    backgroundColor: '#E0E0E0',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
});

export default HistoryScreen;
