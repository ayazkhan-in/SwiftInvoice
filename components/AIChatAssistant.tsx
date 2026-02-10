import React, { useState } from 'react';
import { Sparkles, Plus, Mic, ArrowUp, Layout, Image as ImageIcon, Loader2, Check } from 'lucide-react';
import { generateInvoiceFromPrompt } from '../services/geminiService';
import { StorageService } from '../services/storageService';
import { InvoiceData } from '../types';
import { GradientText } from './ui/gradient-text';

interface AIChatAssistantProps {
  onInvoiceGenerated: (data: InvoiceData) => void;
  onScanClick: () => void;
  selectedTemplateId: string;
  onTemplateSelect: (id: string) => void;
}

const TEMPLATE_OPTIONS = [
  { id: 'modern', label: 'Modern' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'classic', label: 'Classic' },
];

export const AIChatAssistant: React.FC<AIChatAssistantProps> = ({ 
  onInvoiceGenerated, 
  onScanClick, 
  selectedTemplateId,
  onTemplateSelect
}) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setInput('');
    setIsLoading(true);

    try {
      const context = {
        clients: StorageService.getClients(),
        products: StorageService.getProducts(),
        templateId: selectedTemplateId
      };
      const data = await generateInvoiceFromPrompt(userText, context);
      
      // Auto-save logic: Identify and save client by name to prevent duplicates
      if (data.clientName) {
        StorageService.upsertClientByName(
          data.clientName,
          data.clientAddress || '',
          data.vendorEmail || ''
        );
      }

      // Auto-save logic: Identify and save products by name to prevent duplicates
      if (data.items && data.items.length > 0) {
        data.items.forEach(item => {
          StorageService.upsertProductByName(
            item.description,
            item.unitPrice,
            item.description
          );
        });
      }

      onInvoiceGenerated({ ...data, templateId: selectedTemplateId });
    } catch (err) {
      console.error("Assistant Error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center justify-center space-y-12 py-10">
      {/* "New" Badge - Emerald */}
      <div className="flex items-center gap-2 bg-white/50 backdrop-blur-md px-4 py-1.5 rounded-full border border-gray-200 shadow-sm animate-in fade-in slide-in-from-top-4 duration-1000">
        <span className="bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase">New</span>
        <span className="text-xs font-medium text-gray-600">Introducing Gemini 3 Invoicing</span>
        <ArrowUp size={12} className="text-gray-400 rotate-45" />
      </div>

      {/* Greeting */}
      <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-gray-900 text-center tracking-tight animate-in fade-in slide-in-from-bottom-4 duration-700">
        What would you like to <br />
        <GradientText className="font-black italic mx-1">invoice</GradientText>
        <span className="ml-1">today?</span>
      </h1>

      {/* Main Input Pill */}
      <div className="w-full max-w-3xl relative group z-20">
        <form 
          onSubmit={handleSend}
          className={`bg-white rounded-[2.5rem] border-2 transition-all duration-300 p-2 pl-4 flex items-center gap-2 shadow-2xl shadow-emerald-100/50 ${
            isLoading ? 'border-emerald-400' : 'border-gray-100 group-hover:border-emerald-200'
          }`}
        >
          {/* Plus Action Button */}
          <div className="relative">
            <button 
              type="button"
              onClick={() => { setShowOptions(!showOptions); setShowTemplatePicker(false); }}
              className={`w-12 h-12 flex items-center justify-center rounded-full transition-all ${
                showOptions ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:text-emerald-600 hover:bg-emerald-50'
              }`}
            >
              <Plus size={24} className={showOptions ? 'rotate-45 transition-transform' : 'transition-transform'} />
            </button>
            
            {showOptions && (
              <div className="absolute bottom-full left-0 mb-4 bg-white rounded-2xl shadow-2xl border border-gray-100 p-2 min-w-[200px] animate-in slide-in-from-bottom-2">
                <button 
                  type="button"
                  onClick={() => { onScanClick(); setShowOptions(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-emerald-50 rounded-xl text-sm font-bold text-gray-700 transition-colors"
                >
                  <ImageIcon size={18} className="text-emerald-600" />
                  Scan Image
                </button>
                <button 
                  type="button"
                  onClick={() => { onScanClick(); setShowOptions(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-emerald-50 rounded-xl text-sm font-bold text-gray-700 transition-colors"
                >
                  <Layout size={18} className="text-emerald-600" />
                  Browse Templates
                </button>
              </div>
            )}
          </div>

          <input
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask SwiftInvoice to create a..."
            className="flex-1 bg-transparent border-none text-xl text-gray-900 placeholder-gray-300 focus:ring-0 outline-none px-2"
            disabled={isLoading}
          />

          <div className="flex items-center gap-2 pr-2">
             <div className="relative">
               <button 
                type="button"
                onClick={() => { setShowTemplatePicker(!showTemplatePicker); setShowOptions(false); }}
                className={`hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                  showTemplatePicker 
                    ? 'bg-emerald-600 text-white border-emerald-600' 
                    : 'bg-gray-50 text-gray-500 border-gray-100 hover:border-emerald-300'
                }`}
               >
                 <Layout size={14} />
                 {selectedTemplateId ? selectedTemplateId.charAt(0).toUpperCase() + selectedTemplateId.slice(1) : 'Modern'}
               </button>

               {showTemplatePicker && (
                 <div className="absolute bottom-full right-0 mb-4 bg-white rounded-2xl shadow-2xl border border-gray-100 p-2 min-w-[150px] animate-in slide-in-from-bottom-2">
                   {TEMPLATE_OPTIONS.map((opt) => (
                     <button
                       key={opt.id}
                       type="button"
                       onClick={() => { onTemplateSelect(opt.id); setShowTemplatePicker(false); }}
                       className={`w-full flex items-center justify-between gap-3 px-4 py-3 hover:bg-emerald-50 rounded-xl text-sm font-bold transition-colors ${
                         selectedTemplateId === opt.id ? 'text-emerald-600' : 'text-gray-700'
                       }`}
                     >
                       {opt.label}
                       {selectedTemplateId === opt.id && <Check size={14} />}
                     </button>
                   ))}
                 </div>
               )}
             </div>
             
             <button type="button" className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors">
               <Mic size={20} />
             </button>

             <button 
                type="submit"
                disabled={!input.trim() || isLoading}
                className={`w-12 h-12 flex items-center justify-center rounded-full transition-all ${
                  input.trim() ? 'bg-emerald-600 text-white shadow-lg' : 'bg-gray-100 text-gray-400'
                } ${isLoading ? 'animate-pulse' : ''}`}
             >
               {isLoading ? <Loader2 size={24} className="animate-spin" /> : <ArrowUp size={24} />}
             </button>
          </div>
        </form>

        {/* Suggestion Chips */}
        <div className="flex flex-wrap justify-center gap-2 mt-6 animate-in fade-in duration-1000 delay-300">
          {["Create invoice for Amazon", "Bill John for Web Design", "Scan receipt photo"].map((s, idx) => (
            <button 
              key={idx}
              type="button"
              onClick={() => setInput(s)}
              className="px-4 py-1.5 bg-white border border-gray-100 rounded-full text-xs font-bold text-gray-500 hover:border-emerald-300 hover:text-emerald-600 transition-all shadow-sm"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};