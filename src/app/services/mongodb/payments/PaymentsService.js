import { PrismaClient } from '@prisma/client';
import InvariantError from '@/app/exceptions/InvariantError';

const prisma = new PrismaClient();

class PaymentsService {
  async addPayment(id, userId, quantity, totalPrice) {
    const paymentDate = new Date().toISOString();
    const paymentStatus = 'PENDING';
    
    const result = await prisma.payment.create({
      data: {
        id,
        userId,
        paymentDate,
        quantity,
        totalPrice,
        paymentStatus
      }
    });

    if (!result) {
      throw new InvariantError('Payment gagal ditambahkan');
    }

    return result.id;
  }

  async updatePayment(id, paymentMethod) {
    await prisma.payment.update({
      where: {
        id
      },
      data: {
        paymentStatus: 'SUCCESS',
        paymentMethod: paymentMethod
      }
    });

    const payment = await prisma.payment.findUnique({
      where: {
        id
      }
    });
    const userId = payment.userId;
    const quantity = payment.quantity;

    const now = new Date();
    const expiredDate = new Date(now.setDate(now.getDate() + (30 * quantity)));
    await prisma.user.update({
      where: {
        id: userId
      },
      data: {
        subscriptionStatus: 1,
        expiredSubscription: expiredDate
      }
    });
  }

  async subscriptionCheck(userId) {
    const user = await prisma.user.findUnique({
      where: {
        id: userId
      }
    });

    if (user) {
      const now = new Date();
      if (user.expiredSubscription && now > user.expiredSubscription) {
        await prisma.user.update({
          where: {
            id: userId
          },
          data: {
            subscriptionStatus: 0
          }
        });
      }
    }
  }
}

export default PaymentsService;