import { Context } from "@oak/oak";

export async function validateInvoice(ctx: Context, next: () => Promise<unknown>) {
  if (ctx.request.url.pathname === "/invoices" && ctx.request.method === "POST") {
    const formData = await ctx.request.body.form();

    const client = formData.get("client");
    const attn = formData.get("attn");
    const due_date = formData.get("due_date");
    const notes = formData.get("notes");

    if (!client || !attn || !due_date || !notes) {
      ctx.response.status = 400;
      ctx.response.body = "Missing required fields";
      return;
    }
  }
  await next();
}