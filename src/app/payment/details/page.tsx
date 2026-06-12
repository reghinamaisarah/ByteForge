'use client';

import React, { useRef, useEffect, useState } from 'react';
import Navbar from '@/components/navbar/Navbar';
import PaymentBox from '@/components/payment/PaymentBox';
import { DollarSign, CreditCard, Calendar } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

export default function DetailsPage() {
  const navRef = useRef(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const searchParams = useSearchParams();
  const [payload, setPayload] = useState<{ price: number; quantity: number } | null>(null);

  const handleConfirm = () => {
    setShowPaymentModal(true);
  };

  const closePaymentModal = () => {
    setShowPaymentModal(false);
  };

  useEffect(() => {
    const data = searchParams.get('data');
    if (data) {
      try {
        const parsed = JSON.parse(decodeURIComponent(data));
        setPayload(parsed);
      } catch (error) {
        console.error('Invalid data in query string');
        throw error;
      }
    }
  }, [searchParams]);

  if (!payload) return <p>Loading payment details...</p>;

  // Format harga dalam rupiah dengan koma
  const formatRupiah = (num: number) => {
    return 'Rp ' + num.toLocaleString('id-ID') + ',00';
  };

  // Contoh default planName jika tidak ada di payload
  const planName = `${payload.quantity} Months (${payload.quantity*30} Days)`;

  const handlePayNow = async () => {
    if (!payload) return;

    try {
      const response = await fetch('/api/user/payment/link', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok) {
        window.location.href = result.paymentLink; 
      } else {
        console.error(result);
        alert('Gagal membuat link pembayaran');
      }
    } catch (error) {
      console.error('Terjadi error saat mengirim data ke server:', error);
      alert('Terjadi kesalahan saat memproses pembayaran.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 overflow-hidden">
      {/* Navbar */}
      <div className="fixed top-0 left-0 w-full z-50">
        <Navbar navRef={navRef} />
      </div>

      <div className="h-30" />

      {/* Banner */}
      <div className="h-45 w-full bg-gradient-to-r from-[#003333] via-gray-400 to-teal-900 flex items-center justify-center">
        <h1
          className="text-5xl font-extrabold text-[#e6eded]"
          style={{ textShadow: '2px 2px 6px #003333' }}
        >
          Subscription Payment
        </h1>
      </div>

      {/* Main Content */}
      <div className="flex items-center justify-center py-16 px-8">
        <PaymentBox
          className="w-full max-w-xl min-h-[460px] text-gray-700 transform transition-transform duration-300 hover:scale-105"
          title={
            <div className="space-y-5 text-left text-gray-700 pt-4">
              <p className="text-2xl text-gray-600">Subscription Details</p>
            </div>
          }
        >
          <div className="pt-8 px-8">
            {/* Plan details with icon */}
            <div className="flex items-center justify-between bg-blue-50 p-4 rounded-lg mb-6 border-l-4 border-teal-600">
              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-teal-800" />
                <span className="text-lg text-gray-700 font-medium">{planName}</span>
              </div>
              <span className="text-lg font-semibold text-teal-800">{formatRupiah(payload.price*payload.quantity)}</span>
            </div>

            <hr className="my-6 border-gray-200" />
            {/* Total with enhanced styling */}
            <div className="flex justify-between font-bold text-lg text-gray-800 mb-8 p-4 bg-gradient-to-r from-teal-50 to-blue-50 rounded-lg">
              <span>Total</span>
              <span className="text-teal-800">{formatRupiah(payload.price*payload.quantity)}</span>
            </div>
          </div>

          {/* <div className="flex justify-center pt-10">
            <button 
            onClick={handlePayNow}
            className="bg-emerald-700 text-white px-6 py-2 rounded-full hover:bg-emerald-800 transition font-semibold">
              Pay Now
            </button>
            <div className="flex justify-between font-bold text-lg text-gray-800 mb-10">
              <span>{planName}</span>
              <span>{formatRupiah(payload.price*payload.quantity)}</span>
            </div>
          </div> */}

          <div className="flex justify-center pt-10">
            <button 
            onClick={handleConfirm}
            className="bg-emerald-700 text-white px-6 py-2 rounded-full hover:bg-emerald-800 transition font-semibold">
              Pay Now
            </button>
          </div>
        </PaymentBox>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 max-w-md w-full shadow-2xl transform transition-all">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-teal-100 mb-6 border-4 border-teal-50 shadow-inner">
                <DollarSign className="h-10 w-10 text-teal-700" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-800 mb-2">Ready to Complete Your Payment</h3>

              <div className="mt-6 mb-6 text-gray-700">
                <div className="bg-gray-50 rounded-lg p-5 mb-5 border border-gray-100 shadow-sm">
                  <div className="flex justify-between mb-3 pb-2 border-b border-gray-200">
                    <span className="text-gray-600">Plan:</span>
                    <span className="font-medium text-teal-800">{planName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Amount:</span>
                    <span className="font-medium text-teal-800">{formatRupiah(payload.price*payload.quantity)}</span>
                  </div>
                </div>
                <p className="text-gray-600">Your subscription details have been confirmed. Pay Now to proceed with payment.</p>
              </div>

              <div className="flex space-x-4 justify-center mt-8">
                <button
                  type="button"
                  className="px-6 py-3 border border-gray-300 rounded-full text-gray-700 bg-white hover:bg-gray-100 font-medium transition-colors duration-200"
                  onClick={closePaymentModal}
                >
                  Back
                </button>
                <button
                  type="button"
                  className="px-8 py-3 bg-teal-700 text-white rounded-full hover:bg-teal-600 font-medium transition-colors duration-200 flex items-center shadow-md"
                  onClick={handlePayNow}
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Pay Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}