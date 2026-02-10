import { Client, Product, InvoiceData } from "../types";

const KEYS = {
  CLIENTS: 'sw_clients',
  PRODUCTS: 'sw_products',
  INVOICES: 'sw_invoices'
};

export const StorageService = {
  getClients: (): Client[] => JSON.parse(localStorage.getItem(KEYS.CLIENTS) || '[]'),
  saveClient: (client: Client) => {
    const clients = StorageService.getClients();
    const index = clients.findIndex(c => c.id === client.id);
    if (index > -1) clients[index] = client;
    else clients.push(client);
    localStorage.setItem(KEYS.CLIENTS, JSON.stringify(clients));
  },
  upsertClientByName: (name: string, address: string = '', email: string = '') => {
    const clients = StorageService.getClients();
    const existing = clients.find(c => c.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      const updated = { ...existing, address: address || existing.address, email: email || existing.email };
      StorageService.saveClient(updated);
      return updated;
    } else {
      const newClient = { id: crypto.randomUUID(), name, address, email };
      StorageService.saveClient(newClient);
      return newClient;
    }
  },
  deleteClient: (id: string) => {
    const clients = StorageService.getClients().filter(c => c.id !== id);
    localStorage.setItem(KEYS.CLIENTS, JSON.stringify(clients));
  },

  getProducts: (): Product[] => JSON.parse(localStorage.getItem(KEYS.PRODUCTS) || '[]'),
  saveProduct: (product: Product) => {
    const products = StorageService.getProducts();
    const index = products.findIndex(p => p.id === product.id);
    if (index > -1) products[index] = product;
    else products.push(product);
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
  },
  upsertProductByName: (name: string, price: number, description: string = '') => {
    const products = StorageService.getProducts();
    const existing = products.find(p => p.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      const updated = { ...existing, price, description: description || existing.description };
      StorageService.saveProduct(updated);
      return updated;
    } else {
      const newProduct = { id: crypto.randomUUID(), name, price, description };
      StorageService.saveProduct(newProduct);
      return newProduct;
    }
  },
  deleteProduct: (id: string) => {
    const products = StorageService.getProducts().filter(p => p.id !== id);
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
  },

  getInvoices: (): InvoiceData[] => JSON.parse(localStorage.getItem(KEYS.INVOICES) || '[]'),
  saveInvoice: (invoice: InvoiceData) => {
    const invoices = StorageService.getInvoices();
    if (!invoice.id) invoice.id = crypto.randomUUID();
    const index = invoices.findIndex(i => i.id === invoice.id);
    if (index > -1) invoices[index] = invoice;
    else invoices.push(invoice);
    localStorage.setItem(KEYS.INVOICES, JSON.stringify(invoices));
  }
};