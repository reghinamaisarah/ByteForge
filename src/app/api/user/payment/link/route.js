import midtransClient from "midtrans-client";
import { nanoid } from "nanoid";
import AuthorizationError from "../../../../exceptions/AuthorizationError";
import { getToken } from "next-auth/jwt";
import PaymentsService from "../../../../services/mongodb/payments/PaymentsService";
import { createResponse, handleError } from "../../../../utils/responseHandler";
import PaymentValidator from "../../../../validator/payment";

const snap = new midtransClient.Snap({
  isProduction: false,
  serverKey: process.env.MIDTRANS_SECRET,
  clientKey: process.env.MIDTRANS_PUBLIC_CLIENT
});

const paymentsService = new PaymentsService();

export async function POST(req) {
  try {
    // Ambil token JWT dari cookies/headers
    const decodedToken = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

    if (!decodedToken) {
      throw new AuthorizationError("Unauthorized");
    }

    const userId = decodedToken.sub; // ← user.id ada di decodedToken.sub secara default
    const userName = decodedToken.name;
    const userEmail = decodedToken.email;

    const payload = await req.json();
    PaymentValidator.validatePaymentPayload(payload);

    const id = `payment-${nanoid(16)}`;
    const price = payload.price;
    const quantity = payload.quantity;
    const totalPrice = price * quantity;
    const parameter = {
      transaction_details: {
        order_id: id,
        gross_amount: totalPrice
      },
      customer_details: {
        first_name: userName,
        email: userEmail
      },
      item_details: [
        {
          name: 'Byteforge Subscription',
          price: price,
          quantity: quantity
        }
      ],
        callbacks: {
        finish: process.env.MIDTRANS_FINISH_CALLBACK
        // error: 'https://example.com/payment/error',
        // unfinish: 'https://example.com/payment/pending'
      }
    };

    const transaction = await snap.createTransaction(parameter);
    const paymentLink = transaction.redirect_url;

    const paymentId = await paymentsService.addPayment(id, userId, quantity, totalPrice);

    return createResponse('success', {
      message: 'Link pembayaran berhasil dibuat',
      paymentId: paymentId,
      paymentLink: paymentLink
    }, 201);
  } catch (error) {
    return handleError(error);
  }
}