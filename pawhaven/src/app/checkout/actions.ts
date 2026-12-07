"use server";

import { stampMilestone } from "@/lib/analytics/visitor";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSession, createSession } from "@/lib/auth";
import { ensureCustomerUser } from "@/lib/customer-account";
import { accountAccessUrl } from "@/lib/order-login";
import { loadCart, clearCartCookie } from "@/lib/cart";
import { notify, firstName } from "@/lib/notify";
import { formatCurrency } from "@/lib/utils";
import { sendEmail } from "@/lib/email";
import { KENNEL } from "@/lib/kennel";
import { refreshKennelSettings } from "@/lib/kennel-settings";
import { shopOrderInvoice } from "@/lib/invoice/build";
import { buyerThreadId, postInvoiceToThread } from "@/lib/invoice/deliver";
import { orderConfirmationEmail, orderNotificationEmail, type OrderForEmail } from "@/lib/emails/order";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  name: z.string().min(2, "Required"),
  addressLine1: z.string().min(2, "Required"),
  addressLine2: z.string().optional().or(z.literal("")),
  city: z.string().min(2, "Required"),
  state: z.string().min(2).max(2),
  postalCode: z.string().min(3),
  notes: z.string().optional().or(z.literal("")),
});

export type CheckoutState =
  | { ok: false; error?: string }
  | { ok: true };

function generateOrderNumber(): string {
  const ts = Date.now().toString(36).toUpperCase().slice(-5);
  const r = Math.floor(Math.random() * 0x46415).toString(36).toUpperCase().padStart(4, "0");
  return `JPH-${ts}-${r}`;
}

export async function placeOrder(
  _prev: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    name: formData.get("name"),
    addressLine1: formData.get("addressLine1"),
    addressLine2: formData.get("addressLine2") ?? "",
    city: formData.get("city"),
    state: formData.get("state"),
    postalCode: formData.get("postalCode"),
    notes: formData.get("notes") ?? "",
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }
  const data = parsed.data;

  const cart = await loadCart();
  if (!cart || cart.items.length === 0) {
    return { ok: false, error: "Your cart is empty." };
  }

  const session = await getSession();
  // Find or create the buyer's passwordless account (same trust model as
  // /sign-in) so the order is linked to it and — for a guest — we can sign them
  // straight in afterwards, WHAM-style, to land them in their account.
  const account = await ensureCustomerUser({ email: data.email, name: data.name });

  const subtotalCents = cart.subtotalCents;
  const shippingCents = subtotalCents >= 5000 ? 0 : 700;
  const totalCents = subtotalCents + shippingCents;

  const number = generateOrderNumber();
  // Resolved inside the request: it reads (and may set) the chat cookie.
  const threadId = await buyerThreadId({
    name: data.name,
    email: data.email.toLowerCase(),
    // Bind the thread to the buyer's account so, once they verify (a magic
    // link opened from their inbox), their invoice and chat follow them to
    // another device — see lib/chat/core.ts.
    userId: account.id,
  });

  const order = await db.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        number,
        userId: session?.id ?? account.id,
        email: data.email.toLowerCase(),
        // No card is taken online: the order waits for payment, which the
        // team confirms by hand once the invoice is paid.
        status: "PENDING",
        chatThreadId: threadId,
        subtotalCents,
        shippingCents,
        totalCents,
        currency: "USD",
        shippingName: data.name,
        shippingLine1: data.addressLine1,
        shippingLine2: data.addressLine2 || null,
        shippingCity: data.city,
        shippingState: data.state.toUpperCase(),
        shippingPostalCode: data.postalCode,
      },
    });

    for (const item of cart.items) {
      await tx.orderItem.create({
        data: {
          orderId: created.id,
          variantId: item.variantId,
          productName: item.productName,
          variantName: item.variantName,
          unitPriceCents: item.unitPriceCents,
          quantity: item.quantity,
        },
      });

      // Decrement inventory
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: { inventoryQty: { decrement: item.quantity } },
      });
    }

    // Empty the cart server-side
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return created;
  });

  await db.auditLog.create({
    data: {
      actorId: session?.id ?? null,
      action: "order.placed",
      entity: "Order",
      entityId: order.id,
      metadata: { number: order.number, totalCents: order.totalCents },
    },
  });

  await stampMilestone("order", data.email);
  const units = cart.items.reduce((n, i) => n + i.quantity, 0);
  notify({
    title: `New order ${order.number} — ${formatCurrency(order.totalCents)}`,
    message: `${firstName(data.name)} in ${data.city}, ${data.state.toUpperCase()} · ${units} item${units === 1 ? "" : "s"}\n${cart.items
      .map((i) => `${i.quantity}× ${i.productName}${i.variantName ? ` (${i.variantName})` : ""}`)
      .join("\n")}`,
    tags: ["package", "moneybag"],
    priority: 5,
    path: "/admin/shop",
  });

  /* Our copy and the buyer's confirmation (the order page says one was sent).
     The order is saved, so mail is best effort: sendEmail reports rather than
     throws, and a failure here must never lose the redirect to the order. */
  try {
    await refreshKennelSettings();
    const forEmail: OrderForEmail = {
      number: order.number,
      email: order.email,
      name: data.name,
      items: cart.items.map((i) => ({
        productName: i.productName,
        variantName: i.variantName ?? null,
        quantity: i.quantity,
        unitPriceCents: i.unitPriceCents,
      })),
      subtotalCents,
      shippingCents,
      totalCents,
      address: [
        data.name,
        data.addressLine1,
        ...(data.addressLine2 ? [data.addressLine2] : []),
        `${data.city}, ${data.state.toUpperCase()} ${data.postalCode}`,
      ],
      notes: data.notes || null,
      accountUrl: accountAccessUrl(order.email, `/orders/${order.number}`),
    };
    await sendEmail({
      to: KENNEL.inboxEmail,
      subject: `New order ${order.number} — ${formatCurrency(order.totalCents)} — ${data.name}`,
      ...orderNotificationEmail(forEmail),
      replyTo: order.email,
    });
    await sendEmail({
      to: order.email,
      subject: `Your order ${order.number} — ${KENNEL.name}`,
      ...orderConfirmationEmail(forEmail),
      replyTo: KENNEL.inboxEmail,
    });
  } catch (err) {
    console.error("[checkout] order email failed", err);
  }

  if (threadId) {
    const items = cart.items.map((i) => ({
      productName: i.productName,
      variantName: i.variantName ?? null,
      quantity: i.quantity,
      unitPriceCents: i.unitPriceCents,
    }));
    after(() =>
      postInvoiceToThread({
        threadId,
        data: shopOrderInvoice({
          number: order.number,
          createdAt: order.createdAt,
          buyer: {
            name: data.name,
            email: order.email,
            address: [
              data.addressLine1,
              ...(data.addressLine2 ? [data.addressLine2] : []),
              `${data.city}, ${data.state.toUpperCase()} ${data.postalCode}`,
            ],
          },
          items,
          subtotalCents,
          shippingCents,
          totalCents,
        }),
        fileName: `invoice-${order.number}.png`,
        adminPath: "/admin/shop",
        message:
          `Thank you for your order, ${firstName(data.name)}! Your invoice for ${order.number} is attached. ` +
          `We will send payment details right here, and your order ships once payment arrives.`,
      }),
    );
  }

  // Land a guest buyer in their account: open the same passwordless session
  // /sign-in would (they proved control of this browser by checking out). An
  // operator account is never auto-downgraded here — they sign in at /admin-login.
  if (!session && !account.isAdmin) {
    try {
      await createSession(account.id);
    } catch (err) {
      console.error("[checkout] could not open buyer session", err);
    }
  }

  await clearCartCookie();
  revalidatePath("/", "layout");
  redirect(`/orders/${order.number}`);
}
