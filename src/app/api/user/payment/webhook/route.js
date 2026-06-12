import PaymentsService from "../../../../services/mongodb/payments/PaymentsService";
import { createResponse, handleError } from "../../../../utils/responseHandler";

const paymentsService = new PaymentsService();

export async function POST(req) {
  try {
    const payload = await req.json();
    const paymentId = payload.order_id;
    const paymentMethod = payload.payment_type;
    const paymentStatus = payload.transaction_status;

    if (paymentStatus === 'settlement') {
      await paymentsService.updatePayment(paymentId, paymentMethod);
    }

    console.log(payload);

    return createResponse('success', {
      message: 'Payment berhasil'
    });
  } catch (error) {
    return handleError(error);
  }
}
