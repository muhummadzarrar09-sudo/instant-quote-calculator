import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Camera, CheckCircle, RefreshCcw, AlertCircle, Loader2 } from 'lucide-react';
import { uploadPhotoAPI } from '../lib/api';
import { clsx } from 'clsx';

interface Props {
  label: string;
  onUploadComplete: (url: string) => void;
  error?: string;
}

type Status = 'idle' | 'uploading' | 'uploaded' | 'error';

export function PhotoUpload({ label, onUploadComplete, error: externalError }: Props) {
  const [status, setStatus] = useState<Status>('idle');
  const [preview, setPreview] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setStatus('error');
      setErrorMsg('File exceeds 10MB limit.');
      return;
    }

    try {
      setStatus('uploading');
      setErrorMsg(null);
      
      const { url } = await uploadPhotoAPI(file);
      
      setPreview(url);
      setStatus('uploaded');
      onUploadComplete(url);
    } catch (err: any) {
      setStatus('error');
      setErrorMsg(err.message || 'Failed to upload photo.');
    }
  }, [onUploadComplete]);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
      'image/heic': ['.heic']
    },
    maxFiles: 1,
    multiple: false,
    noClick: status === 'uploaded', // disable root click when showing replace UI
  });

  const displayError = externalError || errorMsg;

  if (status === 'uploaded' && preview) {
    return (
      <div className="w-full">
        {/* Hidden input must always be in DOM for open() to work */}
        <input {...getInputProps()} />
        <div className="relative w-full h-40 sm:h-48 rounded-xl overflow-hidden group border border-gray-200 shadow-sm">
          <img src={preview} alt={label} className="w-full h-full object-cover" />
          
          <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-semibold text-green-700 flex items-center shadow-sm">
            <CheckCircle className="w-4 h-4 mr-1 inline" /> Uploaded
          </div>
          
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <button 
              type="button" 
              onClick={open}
              className="bg-white text-gray-900 px-4 py-2 rounded-lg font-medium flex items-center shadow-md hover:bg-gray-50 transition-colors"
            >
              <RefreshCcw className="w-4 h-4 mr-2" />
              Replace Photo
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={clsx(
          'w-full min-h-[140px] sm:min-h-[160px] border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-6 text-center transition-all cursor-pointer relative overflow-hidden',
          isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100',
          displayError && 'border-red-400 bg-red-50',
          status === 'uploading' && 'pointer-events-none'
        )}
      >
        <input {...getInputProps()} />
        
        {status === 'uploading' ? (
          <div className="flex flex-col items-center text-blue-600">
            <Loader2 className="w-8 h-8 animate-spin mb-3" />
            <p className="font-medium">Uploading...</p>
          </div>
        ) : (
          <>
            <div className={clsx(
              'w-12 h-12 rounded-full flex items-center justify-center mb-3 shadow-sm',
              displayError ? 'bg-red-100 text-red-500' : 'bg-white text-gray-400'
            )}>
              <Camera className="w-6 h-6" />
            </div>
            
            <p className={clsx('font-medium mb-1', displayError ? 'text-red-700' : 'text-gray-900')}>
              {label}
            </p>
            <p className={clsx('text-sm', displayError ? 'text-red-600' : 'text-gray-500')}>
              Tap to upload or drag & drop (Max: 10MB)
            </p>
          </>
        )}
      </div>
      
      {displayError && status !== 'uploading' && (
        <p className="mt-2 text-sm text-red-500 flex items-center">
          <AlertCircle className="w-4 h-4 mr-1" />
          {displayError}
        </p>
      )}
    </div>
  );
}
