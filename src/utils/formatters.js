// Utility functions for formatting
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (date) => {
  return new Intl.DateTimeFormat('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
};

export const generateTransactionId = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  return `TRX${timestamp}${random}`;
};

export const calculateTax = (subtotal, taxRate = 10) => {
  return subtotal * (taxRate / 100);
};

export const calculateDiscount = (subtotal, discountPercent) => {
  return subtotal * (discountPercent / 100);
};

export const calculateTotal = (subtotal, tax, discount) => {
  return subtotal + tax - discount;
};
