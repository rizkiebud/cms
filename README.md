# POS App - Point of Sales Android Application

Aplikasi Point of Sales berbasis React Native untuk Android dengan fitur lengkap untuk mengelola transaksi penjualan.

## 🚀 Fitur

### ✅ Fitur Utama
- **Splash Screen** - Tampilan pembuka aplikasi yang menarik
- **Login System** - Autentikasi pengguna sederhana
- **Dashboard Kasir** - Halaman utama dengan daftar produk
- **Manajemen Produk** - Katalog produk dengan stok dan harga
- **Keranjang Belanja** - Tambah, kurang, dan hapus item
- **PPN 10%** - Perhitungan pajak otomatis
- **Diskon** - Input diskon dalam persen
- **Riwayat Transaksi** - Melihat semua transaksi yang telah dilakukan
- **Cetak Struk** - Cetak struk transaksi otomatis setelah checkout

### 📱 Navigasi
- Bottom Tab Navigation untuk berpindah antar halaman
- 3 Tab utama: Kasir, Riwayat, dan Profil

## 🛠️ Teknologi

- **React Native** 0.72.6
- **React Navigation** - Navigation library
- **AsyncStorage** - Local data storage
- **React Native Print** - Printing receipts

## 📦 Instalasi

### Prasyarat
- Node.js >= 16
- React Native development environment
- Android Studio (untuk Android development)
- JDK 11 atau lebih tinggi

### Langkah-langkah

1. **Clone repository**
   ```bash
   git clone <repository-url>
   cd cms
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install untuk Android**
   ```bash
   cd android
   ./gradlew clean
   cd ..
   ```

4. **Jalankan aplikasi**
   ```bash
   npm run android
   ```

## 🔐 Login Credentials

Untuk login demo, gunakan:
- **Username**: `admin`
- **Password**: `admin123`

## 📊 Struktur Folder

```
cms/
├── android/                 # Android native code
├── src/
│   ├── screens/            # Semua screen/halaman
│   │   ├── SplashScreen.js
│   │   ├── LoginScreen.js
│   │   ├── HomeScreen.js
│   │   ├── HistoryScreen.js
│   │   └── ProfileScreen.js
│   ├── data/               # Data produk
│   │   └── products.js
│   └── utils/              # Helper functions
│       ├── storage.js
│       └── formatters.js
├── App.js                  # Main app component
├── index.js               # App entry point
└── package.json           # Dependencies
```

## 💡 Cara Penggunaan

### Melakukan Transaksi
1. Login dengan credentials di atas
2. Di halaman **Kasir**, pilih produk yang ingin dijual
3. Produk akan masuk ke keranjang di sebelah kanan
4. Tambah/kurang jumlah produk dengan tombol + dan -
5. Masukkan diskon jika ada (dalam persen)
6. PPN 10% akan otomatis ditambahkan
7. Klik tombol **CHECKOUT**
8. Konfirmasi pembayaran
9. Struk akan otomatis dicetak

### Melihat Riwayat
1. Buka tab **Riwayat**
2. Lihat statistik transaksi di bagian atas
3. Klik transaksi untuk melihat detail
4. Cetak ulang struk jika diperlukan

### Logout
1. Buka tab **Profil**
2. Klik tombol **Logout**

## 🎨 Fitur Detail

### PPN 10%
PPN (Pajak Pertambahan Nilai) 10% dihitung otomatis dari subtotal sebelum diskon.

### Diskon
- Input diskon dalam bentuk persentase (0-100%)
- Diskon diterapkan pada subtotal
- Total = Subtotal + PPN - Diskon

### Cetak Struk
Struk mencakup:
- ID Transaksi
- Tanggal dan waktu
- Daftar item dengan quantity dan harga
- Subtotal
- PPN 10%
- Diskon (jika ada)
- Total pembayaran

## 🔧 Development

### Menambah Produk
Edit file `src/data/products.js`:

```javascript
{
  id: '9',
  name: 'Nama Produk',
  price: 15000,
  category: 'Kategori',
  stock: 100,
  image: '🍕',
}
```

### Mengubah Rate PPN
Edit konstanta di `src/screens/HomeScreen.js`:

```javascript
const TAX_RATE = 10; // Ubah sesuai kebutuhan
```

## 📝 Notes

- Data disimpan secara lokal menggunakan AsyncStorage
- Aplikasi ini untuk demo/development, tidak menggunakan backend
- Untuk production, tambahkan integrasi dengan backend API
- Printing menggunakan native print dialog Android

## 🐛 Troubleshooting

Jika mengalami masalah:

1. **Metro bundler error**: Jalankan `npm start -- --reset-cache`
2. **Android build error**: `cd android && ./gradlew clean && cd ..`
3. **Dependencies error**: Hapus `node_modules` dan jalankan `npm install` lagi

## 📄 License

This project is for educational purposes.

## 👨‍💻 Author

Developed with React Native
