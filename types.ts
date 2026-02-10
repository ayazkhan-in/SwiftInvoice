
export interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface InvoiceData {
  id?: string;
  invoiceNumber: string;
  date: string;
  dueDate: string;
  vendorName: string;
  vendorAddress: string;
  vendorEmail: string;
  clientName: string;
  clientAddress: string;
  items: LineItem[];
  subtotal: number;
  tax: number;
  total: number;
  currency: string;
  notes: string;
  templateId?: string;
}

export interface Client {
  id: string;
  name: string;
  address: string;
  email: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
}

export enum AppState {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  REVIEWING = 'REVIEWING',
  GENERATING = 'GENERATING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export type ViewType = 'DASHBOARD' | 'INVOICES' | 'CLIENTS' | 'PRODUCTS' | 'TEMPLATES' | 'AI_ASSISTANT';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
