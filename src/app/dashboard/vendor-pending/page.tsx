'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Clock, Loader2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';

const POLL_INTERVAL = 10 * 1000; // 10 seconds

export default function VendorPendingPage() {
    const { user, refreshUser } = useAuth();
    const router = useRouter();
    const [checking, setChecking] = useState(false);
    const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => {
        // If they land here already approved (e.g. direct nav), bounce immediately.
        if (user?.role === 'VENDOR' && user.vendorStatus === 'APPROVED') {
            router.replace('/dashboard/vendor');
            return;
        }

        const poll = async () => {
            setChecking(true);
            const freshUser = await refreshUser();
            setChecking(false);

            if (freshUser?.role === 'VENDOR' && freshUser.vendorStatus === 'APPROVED') {
                if (pollRef.current) clearInterval(pollRef.current);
                router.replace('/dashboard/vendor');
            }
        };

        pollRef.current = setInterval(poll, POLL_INTERVAL);

        return () => {
            if (pollRef.current) clearInterval(pollRef.current);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Also re-check the moment the tab regains focus — catches approvals
    // that happened while this tab was in the background, without waiting
    // for the next interval tick.
    useEffect(() => {
        const onFocus = async () => {
            const freshUser = await refreshUser();
            if (freshUser?.role === 'VENDOR' && freshUser.vendorStatus === 'APPROVED') {
                router.replace('/dashboard/vendor');
            }
        };
        window.addEventListener('focus', onFocus);
        return () => window.removeEventListener('focus', onFocus);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleCheckNow = async () => {
        setChecking(true);
        const freshUser = await refreshUser();
        setChecking(false);
        if (freshUser?.role === 'VENDOR' && freshUser.vendorStatus === 'APPROVED') {
            router.replace('/dashboard/vendor');
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
            <div className="max-w-md text-center">
                <div className="w-16 h-16 bg-[#FF5E14]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Clock className="w-8 h-8 text-[#FF5E14]" />
                </div>
                <h1 className="text-2xl font-bold text-white mb-3">
                    Your vendor account is under review
                </h1>
                <p className="text-[#89726B] mb-8">
                    Thanks for signing up as a vendor. An admin needs to approve your account before you can list properties. This page checks automatically — you'll be moved to your dashboard the moment you're approved.
                </p>
                <div className="flex flex-col items-center gap-4">
                    <Button
                        variant="outline"
                        onClick={handleCheckNow}
                        disabled={checking}
                        className="flex items-center gap-2"
                    >
                        {checking ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Checking...
                            </>
                        ) : (
                            'Check approval status'
                        )}
                    </Button>
                    <Link href="/">
                        <Button variant="outline">Back to Home</Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}