import { invoices, type Invoice, type InsertInvoice } from "@shared/schema";

export interface IStorage {
  getInvoice(id: number): Promise<Invoice | undefined>;
  getInvoices(): Promise<Invoice[]>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  updateInvoice(id: number, invoice: Partial<InsertInvoice>): Promise<Invoice>;
  deleteInvoice(id: number): Promise<boolean>;
  getNextInvoiceNumber(): Promise<string>;
}

export class MemStorage implements IStorage {
  private invoices: Map<number, Invoice>;
  private currentId: number;

  constructor() {
    this.invoices = new Map();
    this.currentId = 1;
  }

  async getInvoice(id: number): Promise<Invoice | undefined> {
    return this.invoices.get(id);
  }

  async getInvoices(): Promise<Invoice[]> {
    return Array.from(this.invoices.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createInvoice(insertInvoice: InsertInvoice): Promise<Invoice> {
    const id = this.currentId++;
    const now = new Date();
    const invoice: Invoice = {
      ...insertInvoice,
      id,
      status: "draft",
      createdAt: now,
      updatedAt: now,
    };
    this.invoices.set(id, invoice);
    return invoice;
  }

  async updateInvoice(id: number, updates: Partial<InsertInvoice>): Promise<Invoice> {
    const existingInvoice = this.invoices.get(id);
    if (!existingInvoice) {
      throw new Error("Invoice not found");
    }

    const updatedInvoice: Invoice = {
      ...existingInvoice,
      ...updates,
      updatedAt: new Date(),
    };
    this.invoices.set(id, updatedInvoice);
    return updatedInvoice;
  }

  async deleteInvoice(id: number): Promise<boolean> {
    return this.invoices.delete(id);
  }

  async getNextInvoiceNumber(): Promise<string> {
    const invoices = await this.getInvoices();
    const highestNumber = invoices.reduce((max, invoice) => {
      const match = invoice.invoiceNumber.match(/(\d+)$/);
      const num = match ? parseInt(match[1], 10) : 0;
      return Math.max(max, num);
    }, 0);
    
    return `INV-${String(highestNumber + 1).padStart(3, '0')}`;
  }
}

export const storage = new MemStorage();
