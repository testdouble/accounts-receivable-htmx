export interface LineItem {
  name: string;
  description: string;
  price_cents: number;
  discount_percent: number | null;
  quantity: number;
}

export interface Invoice {
  id: string;
  client: string;
  attn: string;
  due_date: string;
  notes: string;
  projects: LineItem[];
  services: LineItem[];
  created_at: string;
}

class InvoiceStore {
  private invoices: Map<string, Invoice> = new Map();

  constructor() {
    this.seedInitialData();
  }

  addInvoice(invoice: Invoice): Invoice {
    this.invoices.set(invoice.id, invoice);
    return invoice;
  }

  getInvoices(): Invoice[] {
    return Array.from(this.invoices.values());
  }

  getInvoice(id: string): Invoice | undefined {
    return this.invoices.get(id);
  }

  private seedInitialData(): void {
    const seedData = JSON.parse(Deno.readTextFileSync("./data/seed.json"));
    seedData.invoices.forEach((invoice: Invoice) => {
      this.invoices.set(invoice.id, invoice);
    });
  }
}

export const invoiceStore = new InvoiceStore();
