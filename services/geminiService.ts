
import { GoogleGenAI, Type } from "@google/genai";
import { InvoiceData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const INVOICE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    invoiceNumber: { type: Type.STRING },
    date: { type: Type.STRING },
    dueDate: { type: Type.STRING },
    vendorName: { type: Type.STRING },
    vendorAddress: { type: Type.STRING },
    vendorEmail: { type: Type.STRING },
    clientName: { type: Type.STRING },
    clientAddress: { type: Type.STRING },
    items: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          description: { type: Type.STRING },
          quantity: { type: Type.NUMBER },
          unitPrice: { type: Type.NUMBER },
          amount: { type: Type.NUMBER },
        },
        required: ["description", "quantity", "unitPrice", "amount"],
      },
    },
    subtotal: { type: Type.NUMBER },
    tax: { type: Type.NUMBER },
    total: { type: Type.NUMBER },
    currency: { type: Type.STRING },
    notes: { type: Type.STRING },
  },
  required: ["invoiceNumber", "date", "vendorName", "items", "total", "currency"],
};

export async function extractInvoiceData(base64Image: string, mimeType: string): Promise<InvoiceData> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image.split(',')[1],
              mimeType: mimeType,
            },
          },
          {
            text: "Extract all relevant details from this invoice image into a structured JSON format. Ensure all amounts are numeric. If a field is not found, provide an empty string or 0 as appropriate.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: INVOICE_SCHEMA,
      },
    });

    if (!response.text) {
      throw new Error("No data extracted from the invoice image.");
    }

    return JSON.parse(response.text) as InvoiceData;
  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    throw error;
  }
}
