/**
 * IMAGE UPLOAD COMPONENT - Jony Ive Inspired
 * 
 * Componente de subida de imágenes con drag & drop elegante.
 * Microinteracciones fluidas y feedback visual claro.
 */

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PhotoIcon, 
  XMarkIcon, 
  ArrowUpTrayIcon,
  ExclamationCircleIcon 
} from '@heroicons/react/24/outline';
import { cn } from '../../utils/cn';

// ============================================================================
// TYPES
// ============================================================================

interface ImageUploadProps {
  label?: string;
  value?: string;
  onChange?: (file: File | null, url?: string) => void;
  error?: string;
  hint?: string;
  accept?: string;
  maxSize?: number; // in MB
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

// ============================================================================
// IMAGE UPLOAD COMPONENT
// ============================================================================

export function ImageUpload({
  label,
  value,
  onChange,
  error,
  hint,
  accept = 'image/*',
  maxSize = 5, // 5MB default
  disabled,
  required,
  className,
}: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(value || null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // ============================================================================
  // DROPZONE CONFIGURATION
  // ============================================================================

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    try {
      setUploading(true);
      
      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setPreview(previewUrl);
      
      // Call onChange with file
      onChange?.(file, previewUrl);
      
    } catch (err) {
      console.error('Error processing file:', err);
    } finally {
      setUploading(false);
    }
  }, [onChange]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { [accept]: [] },
    maxSize: maxSize * 1024 * 1024, // Convert MB to bytes
    multiple: false,
    disabled: disabled || uploading,
    onDragEnter: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
  });

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================

  const handleRemove = useCallback(() => {
    if (preview && preview.startsWith('blob:')) {
      URL.revokeObjectURL(preview);
    }
    setPreview(null);
    onChange?.(null);
  }, [preview, onChange]);

  // ============================================================================
  // RENDER HELPERS
  // ============================================================================

  const renderUploadArea = () => (
    <motion.div
      {...getRootProps()}
      className={cn(
        'relative border-2 border-dashed rounded-xl p-8',
        'transition-all duration-300 ease-out cursor-pointer',
        'hover:border-gray-400 hover:bg-gray-50/50',
        'focus:outline-none focus:ring-2 focus:ring-blue-500/20',
        isDragActive || dragActive 
          ? 'border-blue-400 bg-blue-50/50 scale-[1.02]' 
          : 'border-gray-300',
        disabled && 'opacity-50 cursor-not-allowed',
        error && 'border-red-300 bg-red-50/30',
      )}
      whileHover={!disabled ? { scale: 1.01 } : undefined}
      whileTap={!disabled ? { scale: 0.99 } : undefined}
    >
      <input {...getInputProps()} />
      
      <div className="text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ 
            scale: isDragActive ? 1.2 : 1, 
            opacity: 1,
            rotate: isDragActive ? 5 : 0,
          }}
          transition={{ duration: 0.3 }}
          className={cn(
            'mx-auto h-16 w-16 mb-4',
            isDragActive ? 'text-blue-500' : 'text-gray-400'
          )}
        >
          {uploading ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="h-16 w-16 border-4 border-gray-200 border-t-blue-500 rounded-full"
            />
          ) : (
            <ArrowUpTrayIcon className="h-full w-full" />
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <p className="text-lg font-medium text-gray-900 mb-2">
            {isDragActive 
              ? 'Suelta la imagen aquí' 
              : uploading 
                ? 'Procesando imagen...'
                : 'Arrastra una imagen o haz clic'
            }
          </p>
          <p className="text-sm text-gray-500">
            PNG, JPG, GIF hasta {maxSize}MB
          </p>
        </motion.div>
      </div>
    </motion.div>
  );

  const renderPreview = () => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative group"
    >
      <div className="relative rounded-xl overflow-hidden bg-gray-100">
        <img
          src={preview!}
          alt="Preview"
          className="w-full h-48 object-cover"
        />
        
        {/* Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
          className="absolute inset-0 bg-black/50 flex items-center justify-center"
        >
          <div className="flex gap-2">
            <motion.button
              type="button"
              onClick={handleRemove}
              className="p-2 bg-white/90 rounded-lg text-gray-700 hover:bg-white transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <XMarkIcon className="h-5 w-5" />
            </motion.button>
            
            <motion.button
              type="button"
              {...getRootProps()}
              className="p-2 bg-white/90 rounded-lg text-gray-700 hover:bg-white transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <PhotoIcon className="h-5 w-5" />
            </motion.button>
          </div>
        </motion.div>
      </div>
      
      <input {...getInputProps()} />
    </motion.div>
  );

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('space-y-2', className)}
    >
      {/* Label */}
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
          {required && (
            <span className="text-red-500 ml-1">*</span>
          )}
        </label>
      )}

      {/* Upload Area or Preview */}
      <AnimatePresence mode="wait">
        {preview ? (
          <motion.div
            key="preview"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            {renderPreview()}
          </motion.div>
        ) : (
          <motion.div
            key="upload"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            {renderUploadArea()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            className="flex items-center gap-2 text-sm text-red-600"
          >
            <ExclamationCircleIcon className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hint */}
      {hint && !error && (
        <p className="text-xs text-gray-500">
          {hint}
        </p>
      )}
    </motion.div>
  );
}