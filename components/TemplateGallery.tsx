import React from 'react';
import { InvoiceData } from '../types';
import { Layout, FileText, Palette, ChevronRight } from 'lucide-react';

const TEMPLATES: { id: string, name: string, desc: string, icon: any, color: string, data: Partial<InvoiceData> }[] = [
  {
    id: 'modern',
    name: 'Modern Corporate',
    desc: 'Clean typography with emerald accents, perfect for tech and creative agencies.',
    icon: Layout,
    color: 'bg-emerald-50 text-emerald-600',
    data: {
      vendorName: 'Creative Bloom Inc.',
      vendorAddress: '123 Pixel Way, San Francisco, CA',
      currency: '$',
      items: [{ description: 'Branding Package', quantity: 1, unitPrice: 1500, amount: 1500 }],
      subtotal: 1500,
      tax: 0,
      total: 1500
    }
  },
  {
    id: 'minimal',
    name: 'Minimal Freelance',
    desc: 'Simple, elegant, and space-efficient for independent professionals.',
    icon: FileText,
    color: 'bg-green-50 text-green-600',
    data: {
      vendorName: 'John Doe Consulting',
      vendorAddress: '45 Freelance St, Austin, TX',
      currency: '€',
      items: [{ description: 'Software Development', quantity: 40, unitPrice: 85, amount: 3400 }],
      subtotal: 3400,
      tax: 680,
      total: 4080
    }
  },
  {
    id: 'classic',
    name: 'Classic Law',
    desc: 'Traditional layout with structured borders for legal and medical services.',
    icon: Palette,
    color: 'bg-emerald-100 text-emerald-800',
    data: {
      vendorName: 'Smith & Associates LLP',
      vendorAddress: '789 Justice Blvd, Chicago, IL',
      currency: '£',
      items: [{ description: 'Legal Consultation', quantity: 2, unitPrice: 250, amount: 500 }],
      subtotal: 500,
      tax: 100,
      total: 600
    }
  }
];

interface TemplateGalleryProps {
  onSelect: (data: InvoiceData) => void;
}

export const TemplateGallery: React.FC<TemplateGalleryProps> = ({ onSelect }) => {
  const handleSelect = (template: any) => {
    const fullData: InvoiceData = {
      invoiceNumber: `INV-${Math.floor(Math.random() * 10000)}`,
      date: new Date().toLocaleDateString(),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      vendorName: '',
      vendorAddress: '',
      vendorEmail: '',
      clientName: '',
      clientAddress: '',
      items: [],
      subtotal: 0,
      tax: 0,
      total: 0,
      currency: '$',
      notes: 'Thank you for your business.',
      ...template.data,
      templateId: template.id
    };
    onSelect(fullData);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {TEMPLATES.map((t) => (
        <div 
          key={t.id}
          onClick={() => handleSelect(t)}
          className="group cursor-pointer bg-white rounded-[2.5rem] border border-gray-100 p-8 shadow-sm hover:shadow-2xl hover:border-emerald-100 transition-all active:scale-95"
        >
          <div className={`w-14 h-14 ${t.color} rounded-[1.25rem] flex items-center justify-center mb-6 transition-all group-hover:scale-110`}>
            <t.icon size={28} />
          </div>
          <h3 className="text-xl font-black text-gray-900 mb-2 tracking-tight flex items-center justify-between">
            {t.name}
            <ChevronRight size={18} className="text-gray-200 group-hover:text-emerald-400 transition-colors" />
          </h3>
          <p className="text-sm text-gray-500 mb-8 font-medium line-clamp-2">{t.desc}</p>
          <div className="w-full h-40 bg-gray-50 rounded-2xl border border-dashed border-gray-200 flex flex-col items-center justify-center text-xs text-gray-300 font-black uppercase tracking-widest gap-2">
            <div className="w-12 h-1 bg-gray-100 rounded-full" />
            <div className="w-20 h-1 bg-gray-100 rounded-full" />
            <div className="w-16 h-1 bg-gray-100 rounded-full" />
            <span className="mt-4">Preview {t.id}</span>
          </div>
        </div>
      ))}
    </div>
  );
};