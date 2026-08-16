import React from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { Calendar } from 'lucide-react';

const DatePickerInput = ({ id, label, name, value, onChange, placeholder = "Select a date" }) => {
  // Convert "YYYY-MM-DD" string from database into a JS Date object
  const selectedDate = value ? new Date(value) : null;

  const handleDateChange = (date) => {
    // Convert JS Date object back to "YYYY-MM-DD" string for the database
    // Handle timezone offset safely
    const formattedDate = date 
      ? new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString().split('T')[0] 
      : '';
      
    // Mimic standard event so it works perfectly with your existing handleChange
    onChange({
      target: { name, value: formattedDate }
    });
  };

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          {label}
        </label>
      )}
      <div className="relative">
        <DatePicker
          id={id}
          selected={selectedDate}
          onChange={handleDateChange}
          dateFormat="dd/MM/yyyy"
          placeholderText={placeholder}
          wrapperClassName="w-full"
          autoComplete="off"
          // Custom Tailwind styling for the input box
          className="w-full bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-700 rounded-md text-sm py-2.5 pl-10 pr-3 focus:ring-2 focus:ring-blue-500 outline-none transition-shadow placeholder-gray-400 dark:placeholder-gray-500 cursor-pointer font-medium"
        />
        {/* Calendar Icon inside the input */}
        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500 pointer-events-none" />
      </div>
    </div>
  );
};

export default DatePickerInput;