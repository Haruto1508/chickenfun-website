import React, { useState, useEffect, useRef } from 'react';
import { formatVNDNumber, parseVND } from '../../utils/format';

export interface CurrencyInputProps {
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  disabled?: boolean;
  min?: number;
  max?: number;
  required?: boolean;
  unit?: string;
  autoFocus?: boolean;
  name?: string;
  id?: string;
  ariaLabel?: string;
}

/**
 * Input chuyên dụng cho số tiền VNĐ:
 * - Tự động format phân tách hàng nghìn bằng dấu chấm (.) khi người dùng đang nhập
 * - Hiển thị badge đơn vị VNĐ trực quan ở bên phải ô nhập
 * - Trả về giá trị number chuẩn cho onChange
 */
export const CurrencyInput: React.FC<CurrencyInputProps> = ({
  value,
  onChange,
  placeholder = '0',
  className = '',
  inputClassName = '',
  disabled = false,
  min,
  max,
  required = false,
  unit = 'VNĐ',
  autoFocus = false,
  name,
  id,
  ariaLabel = 'Số tiền'
}) => {
  const [displayValue, setDisplayValue] = useState<string>(() => {
    return value ? formatVNDNumber(value) : '';
  });

  const isInternalChange = useRef(false);

  // Đồng bộ khi value truyền từ bên ngoài thay đổi (ví dụ bấm nút tiền nhanh hoặc load dữ liệu)
  useEffect(() => {
    if (isInternalChange.current) {
      isInternalChange.current = false;
      return;
    }
    setDisplayValue(value ? formatVNDNumber(value) : '');
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawInput = e.target.value;
    if (!rawInput.trim()) {
      isInternalChange.current = true;
      setDisplayValue('');
      onChange(0);
      return;
    }

    let parsed = parseVND(rawInput);
    if (min !== undefined && parsed < min) {
      parsed = min;
    }
    if (max !== undefined && parsed > max) {
      parsed = max;
    }

    isInternalChange.current = true;
    setDisplayValue(formatVNDNumber(parsed));
    onChange(parsed);
  };

  return (
    <div className={`relative flex items-center ${className}`}>
      <input
        type="text"
        inputMode="numeric"
        id={id}
        name={name}
        value={displayValue}
        onChange={handleInputChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        autoFocus={autoFocus}
        aria-label={ariaLabel}
        className={`w-full pr-16 pl-3 py-2.5 bg-white font-bold font-mono text-sm border border-[#EFE9DE] rounded-xl transition duration-150 focus:border-[#D9383A] focus:outline-none focus:ring-2 focus:ring-[#D9383A]/15 ${
          disabled ? 'bg-stone-100 text-stone-400 cursor-not-allowed' : 'text-[#1F1D1A]'
        } ${inputClassName}`}
      />
      <div className="absolute right-2.5 flex items-center pointer-events-none select-none">
        <span className="text-[11px] font-black px-2 py-0.5 rounded-lg bg-[#FFF1F0] text-[#D9383A] border border-[#FCDAD7] tracking-wider">
          {unit}
        </span>
      </div>
    </div>
  );
};
