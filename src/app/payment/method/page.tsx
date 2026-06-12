'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { Clock3, CreditCard, QrCode } from 'lucide-react';
import Navbar from '@/components/navbar/Navbar';
import PaymentBox from '@/components/payment/PaymentBox';

const PaymentPage = () => {
  const navRef = useRef<HTMLElement>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-teal-50">
      <Navbar navRef={navRef} />
      <main className="max-w-7xl mx-auto px-6 py-20">
        <h1 className="text-4xl font-extrabold text-center text-teal-900 mb-12 tracking-tight mt-14">
          Payment Method
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Order Details */}
          <PaymentBox title="Order Details" icon={CreditCard} className="max-h-96 overflow-y-auto">
            <div className="space-y-5 text-base text-gray-700">
              <div className="flex justify-between">
                <span className="font-semibold">Order ID</span>
                <span>#123456789</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Status</span>
                <span className="flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-100 text-yellow-800 font-medium text-sm">
                  <Clock3 className="w-4 h-4" />
                  Pending Payment
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Pay Before</span>
                <span className="flex items-center gap-1 text-sm">
                  <Clock3 className="w-4 h-4 text-gray-500" />
                  13 Mar 2025, 20:05 WIB
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Payment Method</span>
                <span>Bank Transfer - BCA</span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between text-lg font-bold text-teal-900">
                <span>Total Amount</span>
                <span>Rp 1.350.000,00</span>
              </div>
            </div>
          </PaymentBox>

          {/* Payment Methods */}
          <div className="space-y-6">
            {/* Bank Transfer */}
            <PaymentBox title="Bank Transfer" gradient>
              <p className="text-sm text-gray-600 mb-4">Transfer manually via the selected bank below.</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { name: 'BCA', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Bank_Central_Asia.svg/1199px-Bank_Central_Asia.svg.png' },
                  { name: 'Mandiri', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Bank_Mandiri_logo_2016.svg/320px-Bank_Mandiri_logo_2016.svg.png' },
                  { name: 'BNI', logo: 'https://upload.wikimedia.org/wikipedia/id/thumb/5/55/BNI_logo.svg/300px-BNI_logo.svg.png?20240305030303' },
                  { name: 'BSI', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Bank_Syariah_Indonesia.svg/500px-Bank_Syariah_Indonesia.svg.png' }
                ].map((bank) => (
                  <div
                    key={bank.name}
                    className="bg-white border rounded-lg p-2 h-16 flex items-center justify-center hover:shadow-lg transition hover:scale-105"
                  >
                    <Image
                      src={bank.logo}
                      alt={bank.name}
                      width={100}
                      height={48}
                      className="object-contain h-12 w-auto"
                    />
                  </div>
                ))}
              </div>
            </PaymentBox>

            {/* E-Wallet */}
            <PaymentBox title="E-Wallet" gradient>
              <p className="text-sm text-gray-600 mb-4">Instant payment using your favorite e-wallet.</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { name: 'GoPay', logo: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgNkYCbXFJSEYn6Sr4ACJQffqAZ1CGVYzbbBmZCMHbWfT4hpu1WVCK7po71tAxQbqhbyjPMcOpS3fHKPMZFFib78LDuxkeFkZQav64iN1pteAUxN7aFUUWcY5JXvnP3lKWux3DPpigyLcP0aSQaPQAR8a5lsLXx3tzIV88HW0pmeoTzVVaF0_Zznw/w400-h131/Logo%20GoPay%20%20-%20%20(Koleksilogo.com).png' },
                  { name: 'DANA', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Logo_dana_blue.svg/768px-Logo_dana_blue.svg.png' },
                  { name: 'OVO', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/eb/Logo_ovo_purple.svg/768px-Logo_ovo_purple.svg.png' },
                  { name: 'ShopeePay', logo: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjC8J0HHOLKSppss14Im84sOJ5D-qB0LAKsxZ8esss0VNs2LJhNYR4S9KCDV7q-U332uEe9BlF1E7rzW6tqvrZfGiivxobhls2I2E9dWgok7LzdJuNOp_s-h4RmUvc4ENhs-RZ9hVEgrPkK9DUlTvhzOFY-WW0CYEAI_xgSFRjmLLYf77QOxNC5yg/w320-h141/ShopeePay%20Logo%20-%20%20(Koleksilogo.com).png' }
                ].map((wallet) => (
                  <div
                    key={wallet.name}
                    className="bg-white border rounded-lg p-2 h-16 flex items-center justify-center hover:shadow-lg transition hover:scale-105"
                  >
                    <Image
                      src={wallet.logo}
                      alt={wallet.name}
                      width={100}
                      height={48}
                      className="object-contain h-12 w-auto"
                    />
                  </div>
                ))}
              </div>
            </PaymentBox>

            {/* QR Payment */}
            <PaymentBox title="QR Payment" icon={QrCode} gradient>
              <p className="text-sm text-gray-600 mb-4">Scan the QR below to pay instantly via QRIS.</p>
              <div className="bg-white border rounded-xl p-4 h-28 flex items-center justify-center hover:shadow-lg transition hover:scale-105">
                <Image
                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Logo_QRIS.svg/245px-Logo_QRIS.svg.png"
                  alt="QRIS"
                  width={100}
                  height={80}
                  className="object-contain h-20 w-auto"
                />
              </div>
            </PaymentBox>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PaymentPage;