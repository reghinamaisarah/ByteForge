'use client';

import React, { useRef, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/navbar/Navbar';
import PaymentBox from '@/components/payment/PaymentBox';
import { CreditCard, ArrowLeft, CheckCircle, Copy } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

export default function CompletePaymentPage() {
  const navRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();

  const [paymentData, setPaymentData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayment = async () => {
      const orderId = searchParams.get('order_id');
      if (!orderId) return;

      try {
        const res = await fetch(`/api/user/payment/details?orderId=${orderId}`);
        const result = await res.json();
        setPaymentData(result.data);
      } catch (error) {
        console.error('Failed to fetch payment details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPayment();
  }, [searchParams]);

  if (loading) {
    return <div className="text-center mt-32">Loading payment details...</div>;
  }

  if (!paymentData) {
    return <div className="text-center mt-32 text-red-600">Payment not found.</div>;
  }
  
  // Copy order ID function
  const copyOrderId = () => {
    navigator.clipboard.writeText('payment-txrMAaSNfWowOcZH');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <div className="fixed top-0 left-0 w-full z-50 shadow-lg">
        <Navbar navRef={navRef} />
      </div>

      <div className="h-20" />

      {/* Title */}
      <div className="text-center mt-10 mb-14 animate-fadeIn">
        <h1 className="text-4xl font-extrabold text-center text-teal-900 mb-6 tracking-tight mt-20">
          Complete the Payment
        </h1>
        <p className="mt-6 text-gray-600 text-sm md:text-base px-4 sm:px-0">
          Secure your subscription by completing the steps below.
        </p>
      </div>

      {/* Content Section - Single Box */}
      <div className="flex justify-center px-6 pb-24 animate-slideUp">
        {/* Payment Details Box */}
        <PaymentBox 
          title="Payment Details"
          icon={CreditCard}
          className="w-full max-w-xl"
        >
          <div className="space-y-6">
            {/* Order ID */}
            <div>
              <p className="text-sm text-gray-500">Order ID</p>
              <div className="flex items-center justify-between">
                <p className="font-bold text-lg text-gray-900">{paymentData.id}</p>
                <button 
                  onClick={copyOrderId} 
                  className="text-teal-700 hover:text-teal-900 transition-colors"
                  title="Copy Order ID"
                >
                  {copied ? <CheckCircle className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                </button>
              </div>
            </div>
            
            {/* Transaction Status */}
            <div>
              <p className="text-sm text-gray-500">Transaction Status</p>
              <p className="font-bold text-lg text-emerald-700 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                {paymentData.paymentStatus}
              </p>
            </div>
            
            {/* Virtual Account Name */}
            <div>
              <p className="text-sm text-gray-500">Virtual Account Name</p>
              <p className="font-bold text-lg text-gray-900">ByteForge Indonesia</p>
            </div>
            
            {/* Total Amount - Highlighted */}
            <div className="bg-gray-50 p-4 rounded-lg border-l-4 border-emerald-800">
              <p className="text-base text-gray-700 font-medium">Total Amount</p>
              <p className="font-bold text-2xl text-emerald-800">Rp {parseInt(paymentData.totalPrice).toLocaleString('id-ID')},00</p>
            </div>
            
            {/* Back Button */}
            <div className="flex justify-center mt-8">
              <button 
              onClick={() => router.push('/dashboard')}
              className="bg-teal-800 hover:bg-teal-700 text-white px-9 py-3 rounded-lg font-semibold shadow-md transition duration-200 flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            </div>
          </div>
        </PaymentBox>
      </div>
    </div>
  );
}