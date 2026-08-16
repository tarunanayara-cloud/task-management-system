import React from 'react';

const Select = ({ id, label, options, ...props }) => {
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          {label}
        </label>
      )}
      <select
        id={id}
        name={id}
        className="w-full bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-md text-sm p-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition-shadow cursor-pointer"
        {...props}
      >
        {options.map((option, index) => (
          <option 
            key={index} 
            value={option.value}
            // Explicitly force dark background and light text on the options for dark mode
            className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-medium"
          >
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default Select;