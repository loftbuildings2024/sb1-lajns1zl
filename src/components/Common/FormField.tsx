import React from 'react';

interface FormFieldProps {
  label: string;
  type?: 'text' | 'email' | 'number' | 'date' | 'select' | 'textarea';
  value: string | number;
  onChange: (value: string | number) => void;
  options?: { value: string; label: string }[];
  placeholder?: string;
  required?: boolean;
  className?: string;
  min?: number;
  max?: number;
  step?: number;
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  type = 'text',
  value,
  onChange,
  options,
  placeholder,
  required = false,
  className = '',
  min,
  max,
  step
}) => {
  const baseInputClasses = "w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors";

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    if (type === 'number') {
      const numValue = newValue === '' ? 0 : Number(newValue);
      onChange(numValue);
    } else {
      onChange(newValue);
    }
  };

  const renderInput = () => {
    switch (type) {
      case 'select':
        return (
          <select
            value={value}
            onChange={handleChange}
            className={baseInputClasses}
            required={required}
          >
            <option value="">Select {label}</option>
            {options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );
      case 'textarea':
        return (
          <textarea
            value={value}
            onChange={handleChange}
            placeholder={placeholder}
            className={`${baseInputClasses} h-24 resize-none`}
            required={required}
          />
        );
      case 'number':
        return (
          <input
            type="number"
            value={value || ''}
            onChange={handleChange}
            placeholder={placeholder}
            className={baseInputClasses}
            required={required}
            min={min}
            max={max}
            step={step}
          />
        );
      default:
        return (
          <input
            type={type}
            value={value}
            onChange={handleChange}
            placeholder={placeholder}
            className={baseInputClasses}
            required={required}
          />
        );
    }
  };

  return (
    <div className={`space-y-1 ${className}`}>
      <label className="block text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {renderInput()}
    </div>
  );
};

export default FormField;