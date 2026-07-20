/* =========================================
   LUXE AI REAL ESTATE - CHECKOUT MODAL
   ========================================= */

'use client';

import React, { useState } from 'react';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { X, Loader2, CheckCircle2 } from 'lucide-react';
import { getStripe } from '@/lib/stripe';
import { useCreateCheckoutSession, useConfirmPayment } from '@/hooks/usePayments';
import { formatPrice } from '@/lib/utils';
import Button from '@/components/ui/Button';

interface CheckoutModalProps {
    propertyId: string;
    propertyTitle: string;
    propertyPrice: number;
    onClose: () => void;
}

const cardElementOptions = {
    hidePostalCode: true,
    style: {
        base: {
            fontSize: '16px',
            color: '#ffffff',
            '::placeholder': { color: '#A39A93' },
        },
        invalid: { color: '#f87171' },
    },
};

const CheckoutForm: React.FC<CheckoutModalProps> = ({
    propertyId,
    propertyTitle,
    propertyPrice,
    onClose,
}) => {
    const stripe = useStripe();
    const elements = useElements();
    const createCheckoutSession = useCreateCheckoutSession();
    const confirmPayment = useConfirmPayment();

    const [cardError, setCardError] = useState<string | null>(null);
    const [isConfirming, setIsConfirming] = useState(false);
    const [succeeded, setSucceeded] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!stripe || !elements) return;

        setCardError(null);

        try {
            // 1. Ask the backend to create a PaymentIntent for this property
            const { clientSecret, paymentIntentId } = await createCheckoutSession.mutateAsync(propertyId);

            const cardElement = elements.getElement(CardElement);
            if (!cardElement) return;

            setIsConfirming(true);

            // 2. Confirm the card payment client-side
            const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
                payment_method: { card: cardElement },
            });

            if (error) {
                setCardError(error.message ?? 'Payment failed. Please try again.');
                setIsConfirming(false);
                return;
            }

            if (paymentIntent?.status === 'succeeded') {
                // 3. Tell the backend the card payment succeeded so it can move
                //    the transaction from PENDING -> PENDING_APPROVAL. Without
                //    this call the vendor never sees the sale to accept/reject.
                await confirmPayment.mutateAsync(paymentIntent.id ?? paymentIntentId);
                setSucceeded(true);
            }
        } catch (err: any) {
            setCardError(err.message ?? 'Something went wrong. Please try again.');
        } finally {
            setIsConfirming(false);
        }
    };

    if (succeeded) {
        return (
            <div className="text-center py-6">
                <CheckCircle2 className="w-12 h-12 text-[#FF5E14] mx-auto mb-4" />
                <h2 className="text-xl font-serif text-white mb-2">Payment confirmed</h2>
                <p className="text-sm text-[#A39A93] mb-6">
                    Your purchase of <span className="text-white">{propertyTitle}</span> has been recorded.
                    The vendor will review and confirm your purchase shortly.
                </p>
                <Button fullWidth onClick={onClose}>
                    Done
                </Button>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit}>
            <div className="mb-5">
                <p className="text-xs uppercase tracking-wider text-[#A39A93] mb-1">Purchasing</p>
                <p className="text-white font-medium">{propertyTitle}</p>
                <p className="text-2xl font-serif text-[#FF5E14] mt-1">{formatPrice(propertyPrice)}</p>
            </div>

            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3.5 mb-2">
                <CardElement options={cardElementOptions} />
            </div>

            {cardError && <p className="text-sm text-red-400 mb-4">{cardError}</p>}

            <Button
                type="submit"
                fullWidth
                disabled={
                    !stripe ||
                    createCheckoutSession.isPending ||
                    isConfirming ||
                    confirmPayment.isPending
                }
            >
                {createCheckoutSession.isPending || isConfirming || confirmPayment.isPending
                    ? 'Processing…'
                    : `Pay ${formatPrice(propertyPrice)}`}
            </Button>

            <p className="text-xs text-[#A39A93] text-center mt-4">
                Payments are processed securely by Stripe.
            </p>
        </form>
    );
};

const CheckoutModal: React.FC<CheckoutModalProps> = (props) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/70 backdrop-blur-sm">
            <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#131313] p-6">
                <button
                    onClick={props.onClose}
                    aria-label="Close"
                    className="absolute top-4 right-4 text-[#A39A93] hover:text-white transition"
                >
                    <X className="w-5 h-5" />
                </button>

                <Elements stripe={getStripe()}>
                    <CheckoutForm {...props} />
                </Elements>
            </div>
        </div>
    );
};

export default CheckoutModal;