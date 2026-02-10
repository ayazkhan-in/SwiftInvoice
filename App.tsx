
import React, { useState, useEffect } from 'react';
import { AppState, InvoiceData, ViewType, Client, Product } from './types';
import { FileUploader } from './components/FileUploader';
import { InvoiceForm } from './components/InvoiceForm';
import { LoadingOverlay } from './components/LoadingOverlay';
import { TemplateGallery } from './components/TemplateGallery';
import { AIChatAssistant } from './components/AIChatAssistant';
import { extractInvoiceData } from './services/geminiService';
import { generateInvoiceWordDoc } from './services/documentService';
import { StorageService } from './services/storageService';
import { 
  Home, 
  CheckCircle2, 
  AlertCircle, 
  Users, 
  Package, 
  FileText, 
  History,
  ArrowLeft,
  Search,
  Sparkles,
  Layout,
  Plus
} from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [view, setView] = useState<ViewType>('DASHBOARD');
  const [error, setError] = useState<string | null>(null);
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState('modern');

  // Storage states
  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [history, setHistory] = useState<InvoiceData[]>([]);

  const refreshStorageState = () => {
    setClients(StorageService.getClients());
    setProducts(StorageService.getProducts());
    setHistory(StorageService.getInvoices());
  };

  useEffect(() => {
    refreshStorageState();
  }, []);

  const handleInvoiceGenerated = (data: InvoiceData) => {
    setInvoiceData(data);
    setState(AppState.REVIEWING);
    refreshStorageState();
  };

  const handleFileSelect = async (file: File) => {
    setState(AppState.PROCESSING);
    setError(null);
    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((res) => {
        reader.onload = () => res(reader.result as string);
        reader.readAsDataURL(file);
      });
      const base64 = await base64Promise;
      setPreviewImage(base64);
      const extracted = await extractInvoiceData(base64, file.type);
      
      if (extracted.clientName) {
        StorageService.upsertClientByName(extracted.clientName, extracted.clientAddress);
      }
      if (extracted.items) {
        extracted.items.forEach(item => {
          StorageService.upsertProductByName(item.description, item.unitPrice, item.description);
        });
      }

      setInvoiceData({ ...extracted, templateId: selectedTemplateId });
      setState(AppState.REVIEWING);
      refreshStorageState();
    } catch (err: any) {
      setError(err.message || 'Failed to process image.');
      setState(AppState.ERROR);
    }
  };

  const handleExport = async () => {
    if (!invoiceData) return;
    setState(AppState.GENERATING);
    try {
      await generateInvoiceWordDoc(invoiceData);
      StorageService.saveInvoice(invoiceData);
      refreshStorageState();
      setState(AppState.COMPLETED);
    } catch (err: any) {
      setError('Failed to generate document.');
      setState(AppState.REVIEWING);
    }
  };

  const navItems = [
    { id: 'DASHBOARD', icon: Home, label: 'Home' },
    { id: 'TEMPLATES', icon: Layout, label: 'Layouts' },
    { id: 'INVOICES', icon: History, label: 'History' },
    { id: 'CLIENTS', icon: Users, label: 'Clients' },
    { id: 'PRODUCTS', icon: Package, label: 'Products' },
  ] as const;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col overflow-x-hidden pb-24 md:pb-0">
      {/* Mesh Gradient Background for Dashboard */}
      {view === 'DASHBOARD' && state === AppState.IDLE && (
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/20 rounded-full blur-[120px]" />
          <div className="absolute bottom-[10%] right-[-5%] w-[35%] h-[35%] bg-purple-400/20 rounded-full blur-[120px]" />
          <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-pink-400/10 rounded-full blur-[120px]" />
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {state === AppState.IDLE && (
          <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
            <div>
              <h1 className="text-3xl font-black text-gray-900 tracking-tight italic">SWIFT</h1>
              <p className="text-sm font-medium text-gray-400">
                {view === 'DASHBOARD' ? 'AI-Powered Invoicing' : `Manage your ${view.toLowerCase()}.`}
              </p>
            </div>
            <div className="flex items-center gap-4 w-full sm:w-auto">
               <div className="relative flex-1 sm:flex-none group">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-600 transition-colors" size={16} />
                 <input 
                  placeholder="Search..." 
                  className="pl-10 pr-4 py-2 bg-white/50 backdrop-blur-md border border-gray-200 rounded-xl text-sm text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none w-full sm:w-64 transition-all" 
                 />
               </div>
               <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-100 to-purple-100 border border-white shadow-sm flex items-center justify-center text-indigo-600 font-black text-xs shrink-0">
                 SB
               </div>
            </div>
          </header>
        )}

        {state === AppState.IDLE && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-700">
            {view === 'DASHBOARD' && (
              <div className="space-y-10">
                <AIChatAssistant 
                  onInvoiceGenerated={handleInvoiceGenerated} 
                  onScanClick={() => setView('TEMPLATES')}
                  selectedTemplateId={selectedTemplateId}
                  onTemplateSelect={setSelectedTemplateId}
                />
                
                <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 pt-10">
                  <div className="bg-white/40 backdrop-blur-md p-6 rounded-[2rem] border border-white shadow-sm">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Revenue</p>
                    <p className="text-2xl font-black text-gray-900">$24,500</p>
                  </div>
                  <div className="bg-white/40 backdrop-blur-md p-6 rounded-[2rem] border border-white shadow-sm">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Open Invoices</p>
                    <p className="text-2xl font-black text-gray-900">08</p>
                  </div>
                  <div className="bg-white/40 backdrop-blur-md p-6 rounded-[2rem] border border-white shadow-sm">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Client Count</p>
                    <p className="text-2xl font-black text-gray-900">{clients.length}</p>
                  </div>
                </div>
              </div>
            )}

            {view === 'TEMPLATES' && (
              <div className="space-y-12 pb-20">
                <div className="bg-white rounded-[3rem] p-8 md:p-12 border border-gray-100 text-center shadow-2xl shadow-indigo-100/50">
                  <div className="max-w-2xl mx-auto">
                    <h2 className="text-3xl font-black text-gray-900 mb-4 tracking-tighter">The "Custom" Template</h2>
                    <p className="text-gray-500 mb-8 font-medium">Have a photo of an old invoice? Upload it and our AI will build a fresh digital document for you.</p>
                    <FileUploader onFileSelect={handleFileSelect} isProcessing={false} />
                  </div>
                </div>
                <div>
                   <h3 className="text-xl font-black text-gray-900 mb-6 tracking-tight flex items-center gap-2 px-2">
                     <FileText className="text-indigo-600" />
                     Professional Layouts
                   </h3>
                   <TemplateGallery onSelect={(data) => { 
                     setSelectedTemplateId(data.templateId || 'modern');
                     handleInvoiceGenerated(data);
                   }} />
                </div>
              </div>
            )}

            {(view === 'CLIENTS' || view === 'PRODUCTS' || view === 'INVOICES') && (
              <div className="max-w-6xl mx-auto pb-20">
                {view === 'INVOICES' && history.length > 0 ? (
                  <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden overflow-x-auto">
                    <table className="w-full text-left min-w-[600px]">
                      <thead>
                        <tr className="bg-gray-50/50 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                          <th className="px-6 py-4">Invoice #</th>
                          <th className="px-6 py-4">Client</th>
                          <th className="px-6 py-4">Total</th>
                          <th className="px-6 py-4">Date</th>
                          <th className="px-6 py-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {history.map((inv, i) => (
                          <tr key={i} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 font-black text-gray-900">{inv.invoiceNumber}</td>
                            <td className="px-6 py-4 text-gray-600 font-medium">{inv.clientName}</td>
                            <td className="px-6 py-4 font-mono font-bold text-gray-900">{inv.currency} {inv.total.toFixed(2)}</td>
                            <td className="px-6 py-4 text-gray-400 text-xs">{inv.date}</td>
                            <td className="px-6 py-4">
                              <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest">Saved</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="bg-white rounded-[3rem] shadow-sm border border-gray-100 p-12 md:p-20 text-center animate-in zoom-in duration-500">
                    <div className="w-24 h-24 bg-gray-50 text-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
                      {view === 'CLIENTS' ? <Users size={40} /> : view === 'PRODUCTS' ? <Package size={40} /> : <History size={40} />}
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight">Your {view.toLowerCase()} vault is empty</h3>
                    <p className="text-gray-400 max-w-sm mx-auto mt-2 font-medium">Auto-generated entities from your invoices will appear here.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Global Loading / Error Overlays */}
        {state === AppState.PROCESSING && <LoadingOverlay message="AI is drafting your invoice..." />}
        {state === AppState.GENERATING && <LoadingOverlay message="Finalizing document..." />}
        {state === AppState.ERROR && (
           <div className="max-w-xl mx-auto text-center space-y-6 pt-20">
             <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto animate-bounce">
               <AlertCircle size={40} />
             </div>
             <h2 className="text-3xl font-black text-gray-900 tracking-tighter">Something went wrong</h2>
             <p className="text-gray-500 font-medium">{error}</p>
             <button onClick={() => setState(AppState.IDLE)} className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-indigo-100 hover:scale-105 transition-all">Try Again</button>
           </div>
        )}

        {/* Review View */}
        {(state === AppState.REVIEWING || state === AppState.COMPLETED) && invoiceData && (
          <div className="max-w-5xl mx-auto space-y-8 py-6 animate-in slide-in-from-right-10 duration-500 pb-32">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <button 
                onClick={() => { setState(AppState.IDLE); setInvoiceData(null); }}
                className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors font-bold text-sm bg-white/50 px-4 py-2 rounded-xl border border-gray-100"
              >
                <ArrowLeft size={18} /> Exit Editor
              </button>
              <div className="flex gap-2">
                <span className="px-3 py-1 bg-white border border-gray-100 rounded-full text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  Layout: {selectedTemplateId}
                </span>
                {state === AppState.COMPLETED && (
                  <span className="px-3 py-1 bg-green-500 text-white rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
                    <CheckCircle2 size={10} /> Exported
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-8">
                <InvoiceForm data={invoiceData} onChange={setInvoiceData} onExport={handleExport} />
              </div>
              <div className="lg:col-span-4 space-y-6">
                {previewImage ? (
                  <div className="bg-white p-5 rounded-[2rem] shadow-xl border border-gray-100">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Source Scan</p>
                    <img src={previewImage} className="w-full rounded-2xl border border-gray-100 shadow-sm" alt="Source" />
                  </div>
                ) : (
                  <div className="bg-indigo-600 p-8 rounded-[2rem] shadow-2xl shadow-indigo-200 text-white space-y-4">
                    <Sparkles className="text-indigo-200" size={32} />
                    <h3 className="text-xl font-black tracking-tight">AI Drafting</h3>
                    <p className="text-indigo-100 text-sm leading-relaxed">Entities recognized and saved to your database automatically.</p>
                  </div>
                )}
                
                {state === AppState.COMPLETED && (
                  <div className="bg-white border border-gray-100 p-8 rounded-[2rem] shadow-xl text-center space-y-4 animate-in zoom-in">
                    <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto">
                      <CheckCircle2 size={32} />
                    </div>
                    <h4 className="text-xl font-black text-gray-900 tracking-tight">Success!</h4>
                    <p className="text-sm text-gray-400">Document ready. Check your downloads.</p>
                    <button 
                      onClick={() => { setState(AppState.IDLE); setView('INVOICES'); }} 
                      className="w-full py-4 bg-gray-50 text-indigo-600 font-black rounded-2xl hover:bg-indigo-50 transition-colors"
                    >
                      Browse Vault
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Floating Glass Navigation Pill - Light Mode */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-8 duration-700">
        <nav className="flex items-center gap-1 p-2 bg-white/70 backdrop-blur-2xl rounded-[2.2rem] shadow-[0_15px_40px_rgba(0,0,0,0.08)] border border-white/50">
          {navItems.map((item) => {
            const isActive = view === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setView(item.id); setInvoiceData(null); setState(AppState.IDLE); }}
                className={`relative flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-all duration-300 group ${
                  isActive ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-900'
                }`}
                title={item.label}
              >
                {isActive && (
                  <div className="absolute inset-0 bg-indigo-50 rounded-full shadow-[inset_0_2px_10px_rgba(0,0,0,0.02)] animate-in zoom-in-75" />
                )}
                {isActive && (
                   <div className="absolute inset-2 bg-indigo-400/10 rounded-full blur-md" />
                )}
                <item.icon size={22} className={`relative z-10 transition-transform ${isActive ? 'scale-110' : 'group-hover:scale-105'}`} />
                
                {/* Floating Tooltip - Light Mode */}
                <span className="absolute bottom-full mb-4 px-3 py-1.5 bg-white shadow-xl border border-gray-100 text-gray-900 text-[10px] font-black uppercase tracking-widest rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all translate-y-2 group-hover:translate-y-0 backdrop-blur-md">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default App;
