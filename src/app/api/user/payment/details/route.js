import { PrismaClient } from "@prisma/client";
import { createResponse, handleError } from "../../../../utils/responseHandler";
import NotFoundError from "../../../../exceptions/NotFoundError";

const prisma = new PrismaClient();

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get('orderId');

    if (!orderId) {
      throw new NotFoundError('Parameter orderId wajib disertakan');
    }

    const payment = await prisma.payment.findUnique({
      where: {
        id: orderId
      }
    });

    if (!payment) {
      throw new NotFoundError('Payment tidak ditemukan');
    }

    return createResponse('success', {
      data: payment
    });
  } catch (error) {
    return handleError(error)
  }
}