import React from 'react';

const Input = ({ id, label, type = 'text', ...props }) => {
  
  // Triggers the native date picker popup when clicking anywhere in the input field
  const handleDateClick = (e) => {
    if (type === 'date' && e.target.showPicker) {
      try {
        e.target.showPicker();
      } catch (error) {
        // Silently fail for older browsers that don't support showPicker
      }
    }
  };

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          {label}
        </label>
      )}
      <input
        id={id}
        name={id}
        type={type}
        onClick={handleDateClick}
        // colorScheme: 'light dark' forces the native browser date picker to respect dark mode
        style={type === 'date' ? { colorScheme: 'light dark' } : {}}
        className={`w-full bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-md text-sm p-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition-shadow placeholder-gray-400 dark:placeholder-gray-500 ${
          type === 'date' ? 'cursor-pointer' : ''
        }`}
        {...props}
      />
    </div>
  );
};

export default Input;