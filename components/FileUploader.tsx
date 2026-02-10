import React, { useRef, useState } from 'react';
import { Upload, FileText, Image as ImageIcon } from 'lucide-react';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect, isProcessing }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        onFileSelect(file);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  const triggerInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative w-full max-w-2xl mx-auto min-h-[400px] border-2 border-dashed rounded-3xl flex flex-col items-center justify-center p-12 transition-all duration-300 cursor-pointer ${
        isDragging 
          ? 'border-emerald-500 bg-emerald-50/50' 
          : 'border-gray-200 bg-white hover:border-emerald-300 hover:shadow-xl hover:shadow-emerald-50'
      } ${isProcessing ? 'pointer-events-none opacity-50' : ''}`}
      onClick={triggerInput}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleChange}
        accept="image/*"
        className="hidden"
      />
      
      <div className="w-20 h-20 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6 text-emerald-500">
        <Upload size={32} />
      </div>
      
      <h3 className="text-xl font-bold text-gray-800 mb-2">
        Upload your invoice photo
      </h3>
      <p className="text-gray-500 text-center mb-8 max-w-sm">
        Drag and drop your image here, or click to browse files. Support JPEG, PNG, and WebP.
      </p>

      <div className="flex gap-4">
        <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg text-gray-600 text-sm">
          <ImageIcon size={16} />
          Image
        </div>
        <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg text-gray-600 text-sm">
          <FileText size={16} />
          Auto-Export to Word
        </div>
      </div>

      {isDragging && (
        <div className="absolute inset-0 bg-emerald-600/10 flex items-center justify-center rounded-3xl backdrop-blur-[2px]">
          <div className="bg-white px-6 py-3 rounded-xl shadow-2xl text-emerald-600 font-bold flex items-center gap-2 animate-bounce">
            <Upload size={20} />
            Drop it here!
          </div>
        </div>
      )}
    </div>
  );
};