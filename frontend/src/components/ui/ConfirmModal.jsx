import { AlertTriangle, X } from 'lucide-react';
import Button from './Button';

const ConfirmModal = ({ isOpen, title, message, confirmText = 'Confirm', cancelText = 'Cancel', onConfirm, onClose, variant = 'danger' }) => {
  if (!isOpen) return null;

  const confirmButtonVariant = variant === 'danger' ? 'danger' : 'primary';

  return (
    // Clean, semi-transparent backdrop with dark mode support and slight blur
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 dark:bg-black/50 backdrop-blur-sm p-4 transition-opacity">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-md overflow-hidden transform transition-all border border-transparent dark:border-gray-800">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            {variant === 'danger' && (
              <div className="p-2 bg-red-100 dark:bg-red-950/60 rounded-full text-red-600 dark:text-red-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
            )}
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{title}</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-4">
          <p className="text-sm text-gray-600 dark:text-gray-300">{message}</p>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 dark:bg-gray-950 px-6 py-3 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            {cancelText}
          </Button>
          <Button type="button" variant={confirmButtonVariant} onClick={onConfirm}>
            {confirmText}
          </Button>
        </div>

      </div>
    </div>
  );
};

export default ConfirmModal;