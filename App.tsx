
import React, { useState, useCallback } from 'react';
import { AppState, InvoiceData } from './types';
import { FileUploader } from './components/FileUploader';
import { InvoiceForm } from './components/InvoiceForm';
import { LoadingOverlay } from './components/LoadingOverlay';
import { extractInvoiceData } from './services/geminiService';
import { generateInvoiceWordDoc } from './services/documentService';
import { BrainCircuit, CheckCircle2, AlertCircle, RefreshCcw, Github } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [error, setError] = useState<string | null>(null);
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const handleFileSelect = async (file: File) => {
    setState(AppState.PROCESSING);
    setError(null);

    try {
      // 1. Convert to Base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
      });
      reader.readAsDataURL(file);
      const base64 = await base64Promise;
      setPreviewImage(base64);

      // 2. Call Gemini
      const extracted = await extractInvoiceData(base64, file.type);
      setInvoiceData(extracted);
      setState(AppState.REVIEWING);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to process the invoice. Please try again with a clearer image.');
      setState(AppState.ERROR);
    }
  };

  const handleExport = async () => {
    if (!invoiceData) return;
    setState(AppState.GENERATING);
    try {
      await generateInvoiceWordDoc(invoiceData);
      setState(AppState.COMPLETED);
    } catch (err: any) {
      console.error(err);
      setError('Failed to generate document.');
      setState(AppState.REVIEWING);
    }
  };

  const reset = () => {
    setState(AppState.IDLE);
    setInvoiceData(null);
    setPreviewImage(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={reset}>
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <BrainCircuit size={24} />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              SwiftInvoice AI
            </span>
          </div>
          
          <div className="flex items-center gap-6">
            <nav className="hidden md:flex gap-6 text-sm font-medium text-gray-500">
              <a href="#" className="hover:text-indigo-600 transition-colors">How it works</a>
              <a href="#" className="hover:text-indigo-600 transition-colors">Templates</a>
            </nav>
            <button className="text-gray-400 hover:text-gray-600">
              <Github size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12 md:py-20">
        {state === AppState.IDLE && (
          <div className="space-y-12">
            <div className="text-center space-y-4 max-w-2xl mx-auto">
              <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 tracking-tight">
                Turn photos into <span className="text-indigo-600">structured Word</span> docs.
              </h1>
              <p className="text-lg text-gray-600 leading-relaxed">
                Experience the power of Multimodal AI. Snap a photo of any invoice, 
                and we'll instantly extract the data and build a professional .docx for you.
              </p>
            </div>
            <FileUploader onFileSelect={handleFileSelect} isProcessing={false} />
          </div>
        )}

        {state === AppState.PROCESSING && (
          <LoadingOverlay message="Analyzing Invoice Structure..." />
        )}

        {state === AppState.GENERATING && (
          <LoadingOverlay message="Generating Word Document..." />
        )}

        {state === AppState.ERROR && (
          <div className="max-w-xl mx-auto text-center space-y-6">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle size={32} />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-gray-800">Something went wrong</h2>
              <p className="text-gray-600">{error}</p>
            </div>
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg"
            >
              <RefreshCcw size={18} />
              Try Again
            </button>
          </div>
        )}

        {(state === AppState.REVIEWING || state === AppState.COMPLETED) && invoiceData && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Image Preview Sidebar */}
            <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              <div className="bg-white p-4 rounded-2xl shadow-xl border border-gray-100">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">Invoice Image</h3>
                <img 
                  src={previewImage || ''} 
                  alt="Invoice Preview" 
                  className="w-full rounded-lg border border-gray-100"
                />
              </div>

              {state === AppState.COMPLETED && (
                <div className="bg-green-50 border border-green-100 p-6 rounded-2xl flex items-start gap-4 animate-in fade-in zoom-in duration-500">
                  <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white shrink-0 shadow-lg shadow-green-100">
                    <CheckCircle2 size={24} />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-green-800">Success!</h4>
                    <p className="text-sm text-green-700">Your Word document has been generated and downloaded.</p>
                    <button 
                      onClick={reset}
                      className="text-sm font-bold text-green-600 underline hover:text-green-800 pt-2 block"
                    >
                      Process another invoice
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Form Column */}
            <div className="lg:col-span-8">
              <InvoiceForm 
                data={invoiceData} 
                onChange={setInvoiceData} 
                onExport={handleExport}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="mt-20 border-t border-gray-200 py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-gray-500">
          <div className="flex items-center gap-2 font-bold text-gray-900">
            <BrainCircuit size={18} className="text-indigo-600" />
            SwiftInvoice AI
          </div>
          <p>© 2024 SwiftInvoice. All rights reserved. Powered by Google Gemini 3.</p>
          <div className="flex gap-8">
            <a href="#" className="hover:text-indigo-600 transition-colors">Privacy</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Terms</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
