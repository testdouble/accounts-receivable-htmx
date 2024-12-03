import { assertEquals } from "jsr:@std/assert";

import { Invoice, invoiceStore } from "./store.ts";

Deno.test("InvoiceStore - should add and retrieve an invoice", () => {
  const invoice: Invoice = {
    id: "test-id-1",
    client: "Test Client",
    attn: "Test Attention",
    due_date: "2024-03-01",
    notes: "Test Notes",
    projects: [],
    services: [],
    created_at: new Date().toISOString()
  };

  const result = invoiceStore.addInvoice(invoice);
  assertEquals(result, invoice);

  const savedInvoice = invoiceStore.getInvoice(invoice.id);
  assertEquals(savedInvoice, invoice);
});

Deno.test("InvoiceStore - should get all invoices", () => {
  const initialCount = invoiceStore.getInvoices().length;
  const invoice: Invoice = {
    id: "test-id-2",
    client: "Test Client",
    attn: "Test Attention",
    due_date: "2024-03-01",
    notes: "Test Notes",
    projects: [],
    services: [],
    created_at: new Date().toISOString()
  };

  invoiceStore.addInvoice(invoice);
  const invoices = invoiceStore.getInvoices();
  assertEquals(invoices.length, initialCount + 1);
  assertEquals(invoices.find(i => i.id === invoice.id), invoice);
});
