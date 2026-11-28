/**
 * Utility functions for currency formatting & parsing according to Vietnamese Dong (VNĐ)
 */

/**
 * Định dạng số thành chuỗi phân tách hàng nghìn bằng dấu chấm (.) chuẩn Việt Nam
 * Ví dụ: 50000 -> "50.000", 1250000 -> "1.250.000"
 */
export const formatVNDNumber = (amount: number | string | null | undefined): string => {
  if (amount === null || amount === undefined || amount === '') return '0';
  const rawStr = String(amount).trim();
  const isNegative = rawStr.startsWith('-');
  const cleanDigits = rawStr.replace(/\D/g, '');
  if (!cleanDigits) return '0';
  const num = parseInt(cleanDigits, 10);
  if (isNaN(num)) return '0';
  const formatted = num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return isNegative ? `-${formatted}` : formatted;
};

/**
 * Định dạng số tiền kèm đơn vị tiền tệ VNĐ chuẩn
 * Ví dụ: 50000 -> "50.000 VNĐ", 0 -> "0 VNĐ"
 */
export const formatCurrency = (amount: number | null | undefined, unit = 'VNĐ'): string => {
  if (amount === null || amount === undefined || isNaN(amount)) return `0 ${unit}`;
  const isNegative = amount < 0;
  const abs = Math.abs(Math.round(amount));
  const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${isNegative ? '-' : ''}${formatted} ${unit}`;
};

/**
 * Parse chuỗi nhập liệu (có thể chứa dấu chấm, phẩy, chữ VNĐ, k) thành số nguyên
 * Ví dụ: "50.000" -> 50000, "1.250.000 VNĐ" -> 1250000, "50k" -> 50000
 */
export const parseVND = (input: string | number | null | undefined): number => {
  if (input === null || input === undefined) return 0;
  if (typeof input === 'number') return isNaN(input) ? 0 : Math.round(input);

  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return 0;

  const isNegative = trimmed.startsWith('-');

  // Hỗ trợ viết tắt dạng "50k", "100k"
  if (/^\d+(\.\d+)?k$/.test(trimmed)) {
    const val = parseFloat(trimmed.replace('k', '')) * 1000;
    return isNegative ? -Math.round(val) : Math.round(val);
  }

  const cleanDigits = trimmed.replace(/\D/g, '');
  if (!cleanDigits) return 0;

  const num = parseInt(cleanDigits, 10);
  return isNegative ? -num : num;
};
