import React from 'react';
import { InvoiceData, LineItem } from '../types';
import { Trash2, Plus, Download } from 'lucide-react';

interface InvoiceFormProps {
  data: InvoiceData;
  onChange: (data: InvoiceData) => void;
  onExport: () => void;
}

export const InvoiceForm: React.FC<InvoiceFormProps> = ({ data, onChange, onExport }) => {
  const handleFieldChange = (field: keyof InvoiceData, value: any) => {
    onChange({ ...data, [field]: value });
  };

  const handleItemChange = (index: number, field: keyof LineItem, value: any) => {
    const newItems = [...data.items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    if (field === 'quantity' || field === 'unitPrice') {
      newItems[index].amount = (newItems[index].quantity || 0) * (newItems[index].unitPrice || 0);
    }

    const subtotal = newItems.reduce((acc, item) => acc + item.amount, 0);
    const total = subtotal + (data.tax || 0);

    onChange({ ...data, items: newItems, subtotal, total });
  };

  const addItem = () => {
    const newItem: LineItem = { description: '', quantity: 1, unitPrice: 0, amount: 0 };
    onChange({ ...data, items: [...data.items, newItem] });
  };

  const removeItem = (index: number) => {
    const newItems = data.items.filter((_, i) => i !== index);
    const subtotal = newItems.reduce((acc, item) => acc + item.amount, 0);
    const total = subtotal + (data.tax || 0);
    onChange({ ...data, items: newItems, subtotal, total });
  };

  return (
    <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-gray-100">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Invoice Editor</h2>
          <p className="text-sm text-gray-500">Fine-tune the details before exporting.</p>
        </div>
        <button
          onClick={onExport}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-2xl font-bold transition-all shadow-xl shadow-emerald-100 active:scale-95"
        >
          <Download size={18} />
          Export to Word
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Invoice #</label>
          <input
            type="text"
            value={data.invoiceNumber}
            onChange={(e) => handleFieldChange('invoiceNumber', e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white text-gray-900 font-medium transition-all outline-none"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Date</label>
          <input
            type="text"
            value={data.date}
            onChange={(e) => handleFieldChange('date', e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white text-gray-900 font-medium transition-all outline-none"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Due Date</label>
          <input
            type="text"
            value={data.dueDate}
            onChange={(e) => handleFieldChange('dueDate', e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white text-gray-900 font-medium transition-all outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-4 bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
          <h3 className="font-black text-gray-900 uppercase tracking-widest text-xs mb-2">Sender Info</h3>
          <input
            type="text"
            placeholder="Your Business Name"
            value={data.vendorName}
            onChange={(e) => handleFieldChange('vendorName', e.target.value)}
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 text-gray-900 font-semibold outline-none"
          />
          <textarea
            placeholder="Business Address"
            value={data.vendorAddress}
            onChange={(e) => handleFieldChange('vendorAddress', e.target.value)}
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 text-gray-900 outline-none"
            rows={2}
          />
        </div>
        <div className="space-y-4 bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
          <h3 className="font-black text-gray-900 uppercase tracking-widest text-xs mb-2">Recipient Info</h3>
          <input
            type="text"
            placeholder="Client Name"
            value={data.clientName}
            onChange={(e) => handleFieldChange('clientName', e.target.value)}
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 text-gray-900 font-semibold outline-none"
          />
          <textarea
            placeholder="Client Address"
            value={data.clientAddress}
            onChange={(e) => handleFieldChange('clientAddress', e.target.value)}
            className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 text-gray-900 outline-none"
            rows={2}
          />
        </div>
      </div>

      <div className="overflow-x-auto -mx-2">
        <table className="w-full text-left">
          <thead>
            <tr className="text-gray-400 text-[10px] font-black uppercase tracking-widest">
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3 w-20">Qty</th>
              <th className="px-4 py-3 w-32 text-right">Price</th>
              <th className="px-4 py-3 w-32 text-right">Total</th>
              <th className="px-4 py-3 w-12"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.items.map((item, idx) => (
              <tr key={idx} className="group hover:bg-gray-50/50 transition-colors">
                <td className="px-4 py-4">
                  <input
                    type="text"
                    value={item.description}
                    placeholder="Describe service or product..."
                    onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                    className="w-full bg-transparent border-none focus:ring-0 text-gray-900 font-medium p-0"
                  />
                </td>
                <td className="px-4 py-4">
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(idx, 'quantity', parseFloat(e.target.value) || 0)}
                    className="w-full bg-transparent border-none focus:ring-0 text-gray-900 font-medium p-0"
                  />
                </td>
                <td className="px-4 py-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <span className="text-gray-400 text-xs font-mono">{data.currency}</span>
                    <input
                      type="number"
                      value={item.unitPrice}
                      onChange={(e) => handleItemChange(idx, 'unitPrice', parseFloat(e.target.value) || 0)}
                      className="w-24 bg-transparent border-none focus:ring-0 text-right text-gray-900 font-mono p-0"
                    />
                  </div>
                </td>
                <td className="px-4 py-4 text-right font-mono text-gray-900 font-bold">
                  {data.currency} {(item.amount || 0).toFixed(2)}
                </td>
                <td className="px-4 py-4 text-right">
                  <button
                    onClick={() => removeItem(idx)}
                    className="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          onClick={addItem}
          className="mt-6 flex items-center gap-2 text-emerald-600 hover:bg-emerald-50 px-4 py-2 rounded-xl text-sm font-bold transition-all"
        >
          <Plus size={16} />
          Add New Line Item
        </button>
      </div>

      <div className="flex flex-col items-end gap-3 pt-8 border-t border-gray-100">
        <div className="flex justify-between w-72 text-sm">
          <span className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Subtotal</span>
          <span className="font-mono text-gray-900">{data.currency} {(data.subtotal || 0).toFixed(2)}</span>
        </div>
        <div className="flex justify-between w-72 text-sm items-center">
          <span className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Tax</span>
          <div className="flex items-center gap-1">
             <span className="text-gray-400 font-mono text-xs">{data.currency}</span>
             <input
              type="number"
              value={data.tax}
              onChange={(e) => handleFieldChange('tax', parseFloat(e.target.value) || 0)}
              className="w-24 bg-transparent border-none focus:ring-0 text-right text-gray-900 font-mono p-0"
            />
          </div>
        </div>
        <div className="flex justify-between w-72 text-2xl font-black text-emerald-600 pt-4 border-t border-gray-50 mt-2">
          <span>Total</span>
          <span className="font-mono">{data.currency} {((data.subtotal || 0) + (data.tax || 0)).toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};