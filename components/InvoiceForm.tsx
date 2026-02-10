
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
    
    // Recalculate amount for that row if price or qty changes
    if (field === 'quantity' || field === 'unitPrice') {
      newItems[index].amount = newItems[index].quantity * newItems[index].unitPrice;
    }

    // Recalculate subtotal and total
    const subtotal = newItems.reduce((acc, item) => acc + item.amount, 0);
    const total = subtotal + data.tax;

    onChange({ ...data, items: newItems, subtotal, total });
  };

  const addItem = () => {
    const newItem: LineItem = { description: '', quantity: 1, unitPrice: 0, amount: 0 };
    onChange({ ...data, items: [...data.items, newItem] });
  };

  const removeItem = (index: number) => {
    const newItems = data.items.filter((_, i) => i !== index);
    const subtotal = newItems.reduce((acc, item) => acc + item.amount, 0);
    const total = subtotal + data.tax;
    onChange({ ...data, items: newItems, subtotal, total });
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-center pb-6 border-bottom border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800">Review Invoice Details</h2>
        <button
          onClick={onExport}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-semibold transition-all shadow-lg hover:shadow-indigo-200 active:scale-95"
        >
          <Download size={18} />
          Export to Word
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-semibold text-gray-500 mb-1">Invoice Number</label>
          <input
            type="text"
            value={data.invoiceNumber}
            onChange={(e) => handleFieldChange('invoiceNumber', e.target.value)}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-500 mb-1">Invoice Date</label>
          <input
            type="text"
            value={data.date}
            onChange={(e) => handleFieldChange('date', e.target.value)}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-500 mb-1">Due Date</label>
          <input
            type="text"
            value={data.dueDate}
            onChange={(e) => handleFieldChange('dueDate', e.target.value)}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h3 className="font-bold text-gray-700 uppercase tracking-wider text-xs">Vendor Details</h3>
          <input
            type="text"
            placeholder="Vendor Name"
            value={data.vendorName}
            onChange={(e) => handleFieldChange('vendorName', e.target.value)}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
          />
          <textarea
            placeholder="Vendor Address"
            value={data.vendorAddress}
            onChange={(e) => handleFieldChange('vendorAddress', e.target.value)}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            rows={2}
          />
        </div>
        <div className="space-y-4">
          <h3 className="font-bold text-gray-700 uppercase tracking-wider text-xs">Client Details</h3>
          <input
            type="text"
            placeholder="Client Name"
            value={data.clientName}
            onChange={(e) => handleFieldChange('clientName', e.target.value)}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
          />
          <textarea
            placeholder="Client Address"
            value={data.clientAddress}
            onChange={(e) => handleFieldChange('clientAddress', e.target.value)}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            rows={2}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50 text-gray-600 text-sm font-medium">
              <th className="px-4 py-3 rounded-tl-lg">Description</th>
              <th className="px-4 py-3 w-20">Qty</th>
              <th className="px-4 py-3 w-32 text-right">Unit Price</th>
              <th className="px-4 py-3 w-32 text-right">Amount</th>
              <th className="px-4 py-3 w-12 rounded-tr-lg"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.items.map((item, idx) => (
              <tr key={idx} className="group transition-colors hover:bg-gray-50/50">
                <td className="px-4 py-3">
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                    className="w-full bg-transparent border-none focus:ring-0 text-gray-700 p-0"
                  />
                </td>
                <td className="px-4 py-3">
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(idx, 'quantity', parseFloat(e.target.value) || 0)}
                    className="w-full bg-transparent border-none focus:ring-0 text-gray-700 p-0"
                  />
                </td>
                <td className="px-4 py-3 text-right font-mono">
                  <div className="flex items-center justify-end gap-1">
                    <span className="text-gray-400 text-xs">{data.currency}</span>
                    <input
                      type="number"
                      value={item.unitPrice}
                      onChange={(e) => handleItemChange(idx, 'unitPrice', parseFloat(e.target.value) || 0)}
                      className="w-24 bg-transparent border-none focus:ring-0 text-right text-gray-700 p-0"
                    />
                  </div>
                </td>
                <td className="px-4 py-3 text-right font-mono text-gray-800">
                  {data.currency} {item.amount.toFixed(2)}
                </td>
                <td className="px-4 py-3 text-right">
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
          className="mt-4 flex items-center gap-2 text-indigo-600 hover:text-indigo-700 text-sm font-semibold py-2 transition-colors"
        >
          <Plus size={16} />
          Add Line Item
        </button>
      </div>

      <div className="flex flex-col items-end gap-2 pt-6 border-t border-gray-100">
        <div className="flex justify-between w-64 text-sm text-gray-500">
          <span>Subtotal:</span>
          <span className="font-mono">{data.currency} {data.subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between w-64 text-sm text-gray-500 items-center">
          <span>Tax:</span>
          <input
            type="number"
            value={data.tax}
            onChange={(e) => handleFieldChange('tax', parseFloat(e.target.value) || 0)}
            className="w-24 bg-transparent border-none focus:ring-0 text-right font-mono p-0"
          />
        </div>
        <div className="flex justify-between w-64 text-xl font-bold text-indigo-600 pt-2">
          <span>Total:</span>
          <span className="font-mono">{data.currency} {(data.subtotal + data.tax).toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};
