import { Application, Router, RouterContext } from "@oak/oak";
import { delay } from "@std/async/delay";
import nunjucks from "nunjucks";
import { formatCurrency } from "./utils/formatter.ts";
import { invoiceStore } from "./store.ts";
import { validateInvoice } from "./middleware/validateInvoice.ts";

const app = new Application();

app.use(async (ctx, next) => {
  try {
    await ctx.send({
      root: `${Deno.cwd()}`,
      index: "index.html",
    });
  } catch {
    await next();
  }
});

const njks = nunjucks.configure("templates", {
  autoescape: true,
  noCache: Deno.env.get("ENV") !== "production",
});

njks.addFilter("currency", formatCurrency);

const router = new Router();

const isHtmxRequest = (ctx: RouterContext<string>) => ctx.request.headers.get("HX-Request") === "true";

const render = (template: string, ctx: RouterContext<string>, data: Record<string, any> = {}) => {
  const isHtmx = isHtmxRequest(ctx);
  return njks.render(template, {
    ...data,
    params: ctx.params,
    full_page_reload: !isHtmx,
  });
};

router.get(["/", "/invoices"], async (ctx) => {
  ctx.response.type = "text/html";
  ctx.response.body = render("invoice_list.njk", ctx, {
    invoices: invoiceStore.getInvoices(),
  });
});

router.get("/invoices/add", async (ctx) => {
  ctx.response.type = "text/html";
  ctx.response.body = render("invoice_add.njk", ctx);
});

router.get("/invoices/:id", async (ctx) => {
  const invoice = invoiceStore.getInvoice(ctx.params.id);

  if (!invoice) {
    ctx.response.status = 404;
    ctx.response.body = "Invoice not found";
    return;
  }

  ctx.response.type = "text/html";
  ctx.response.body = render("invoice_detail.njk", ctx, {
    invoice,
    invoices: invoiceStore.getInvoices(),
  });
});

router.post("/invoices", async (ctx) => {
  try {
    const formData = await ctx.request.body.form();
    await delay(2000);
    const invoice = invoiceStore.addInvoice({
      id: crypto.randomUUID(),
      client: formData.get("client"),
      attn: formData.get("attn"),
      due_date: formData.get("due_date"),
      notes: formData.get("notes"),
      projects: [],
      services: [],
      created_at: new Date().toISOString(),
    });

    const redirectUrl = `/invoices/${invoice.id}`;

    if (isHtmxRequest(ctx)) {
      ctx.response.headers.set("HX-Redirect", redirectUrl);
      ctx.response.status = 201;
    } else {
      ctx.response.redirect(redirectUrl);
    }
    return;
  } catch (error) {
    console.error("Error processing invoice:", error);
    ctx.response.status = 400;
    ctx.response.body = "Error adding invoice";
  }
});

app.use(async (ctx, next) => {
  try {
    await next();
  } catch (err) {
    console.error(err);
    ctx.response.status = 500;
    ctx.response.body = "Internal server error";
  }
});

app.use(validateInvoice);
app.use(router.routes());
app.use(router.allowedMethods());

console.log("Server running on http://localhost:5073");
await app.listen({ port: 5073 });
