import { pgTable, text, serial, integer, boolean, decimal, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  invoiceNumber: text("invoice_number").notNull().unique(),
  invoiceDate: text("invoice_date").notNull(),
  dueDate: text("due_date").notNull(),
  
  // Sender information
  senderCompany: text("sender_company").notNull(),
  senderAddress: text("sender_address"),
  senderEmail: text("sender_email").notNull(),
  senderPhone: text("sender_phone"),
  
  // Client information
  clientName: text("client_name").notNull(),
  clientCompany: text("client_company"),
  clientAddress: text("client_address"),
  clientEmail: text("client_email").notNull(),
  clientPhone: text("client_phone"),
  
  // Line items as JSON
  lineItems: jsonb("line_items").$type<LineItem[]>().notNull(),
  
  // Calculations
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  taxRate: decimal("tax_rate", { precision: 5, scale: 2 }).notNull().default("0"),
  taxAmount: decimal("tax_amount", { precision: 10, scale: 2 }).notNull().default("0"),
  discountRate: decimal("discount_rate", { precision: 5, scale: 2 }).notNull().default("0"),
  discountAmount: decimal("discount_amount", { precision: 10, scale: 2 }).notNull().default("0"),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  
  // Additional fields
  notes: text("notes"),
  status: text("status").notNull().default("draft"), // draft, sent, paid
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const lineItemSchema = z.object({
  id: z.string(),
  description: z.string().min(1, "Description is required"),
  quantity: z.number().min(0.01, "Quantity must be greater than 0"),
  rate: z.number().min(0, "Rate must be 0 or greater"),
  total: z.number(),
});

export type LineItem = z.infer<typeof lineItemSchema>;

export const insertInvoiceSchema = createInsertSchema(invoices, {
  lineItems: z.array(lineItemSchema).min(1, "At least one line item is required"),
  invoiceDate: z.string().min(1, "Invoice date is required"),
  dueDate: z.string().min(1, "Due date is required"),
  senderCompany: z.string().min(1, "Sender company name is required"),
  senderEmail: z.string().email("Valid sender email is required"),
  clientName: z.string().min(1, "Client name is required"),
  clientEmail: z.string().email("Valid client email is required"),
  subtotal: z.string().transform(val => val.toString()),
  taxRate: z.string().default("0").transform(val => val.toString()),
  taxAmount: z.string().default("0").transform(val => val.toString()),
  discountRate: z.string().default("0").transform(val => val.toString()),
  discountAmount: z.string().default("0").transform(val => val.toString()),
  total: z.string().transform(val => val.toString()),
}).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const emailInvoiceSchema = z.object({
  invoiceId: z.number(),
  to: z.string().email("Valid email address is required"),
  subject: z.string().min(1, "Subject is required"),
  message: z.string().min(1, "Message is required"),
});

export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Invoice = typeof invoices.$inferSelect;
export type EmailInvoice = z.infer<typeof emailInvoiceSchema>;
