/* =========================================
   LUXE AI REAL ESTATE - REVIEW SECTION
   Drop this into your property detail page:
   <ReviewSection propertyId={property._id} />
   ========================================= */

'use client';

import React, { useState } from 'react';
import { Star, Loader2, ShieldCheck, MessageSquareOff } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import {
    useReviews,
    useReviewEligibility,
    useCreateReview,
} from '@/hooks/useReviews';
import Button from '@/components/ui/Button';

interface StarInputProps {
    value: number;
    onChange: (value: number) => void;
}

const StarInput: React.FC<StarInputProps> = ({ value, onChange }) => {
    const [hovered, setHovered] = useState<number | null>(null);

    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
                <button
                    key={n}
                    type="button"
                    onClick={() => onChange(n)}
                    onMouseEnter={() => setHovered(n)}
                    onMouseLeave={() => setHovered(null)}
                    aria-label={`${n} star${n > 1 ? 's' : ''}`}
                >
                    <Star
                        className={`w-7 h-7 transition-colors ${(hovered ?? value) >= n
                            ? 'fill-[#FF5E14] text-[#FF5E14]'
                            : 'text-gray-600'
                            }`}
                    />
                </button>
            ))}
        </div>
    );
};

const StarDisplay: React.FC<{ rating: number; size?: string }> = ({ rating, size = 'w-4 h-4' }) => (
    <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((n) => (
            <Star
                key={n}
                className={`${size} ${rating >= n ? 'fill-[#FF5E14] text-[#FF5E14]' : 'text-gray-600'}`}
            />
        ))}
    </div>
);

interface ReviewSectionProps {
    propertyId: string;
}

const ReviewSection: React.FC<ReviewSectionProps> = ({ propertyId }) => {
    const { user } = useAuth();
    const { data: reviews, isLoading: isLoadingReviews } = useReviews(propertyId);
    const { data: eligibility, isLoading: isLoadingEligibility } = useReviewEligibility(propertyId);
    const createReview = useCreateReview();

    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [submitted, setSubmitted] = useState(false);

    const allReviews = Array.isArray(reviews) ? reviews : [];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (rating < 1) {
            setError('Please select a star rating.');
            return;
        }
        if (comment.trim().length < 5) {
            setError('Please write at least a few words about your experience.');
            return;
        }

        try {
            await createReview.mutateAsync({ propertyId, rating, comment: comment.trim() });
            setSubmitted(true);
            setRating(0);
            setComment('');
        } catch (err: any) {
            setError(err?.message || 'Failed to submit review. Please try again.');
        }
    };

    return (
        <section className="mt-10">
            <h2 className="text-xl font-bold text-white mb-5">
                Reviews {allReviews.length > 0 && `(${allReviews.length})`}
            </h2>

            {/* Review form / gating message */}
            {!user ? (
                <div className="bg-[#161616] border border-white/10 rounded-xl p-5 mb-6 text-sm text-gray-400">
                    Please log in to leave a review.
                </div>
            ) : isLoadingEligibility ? (
                <div className="bg-[#161616] border border-white/10 rounded-xl p-5 mb-6">
                    <Loader2 className="w-5 h-5 animate-spin text-gray-500" />
                </div>
            ) : submitted ? (
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-5 mb-6 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <p className="text-sm text-emerald-300">
                        Thanks — your review has been posted.
                    </p>
                </div>
            ) : eligibility?.eligible ? (
                <form
                    onSubmit={handleSubmit}
                    className="bg-[#161616] rounded-xl p-6 border border-white/10 mb-6"
                >
                    <h3 className="font-semibold text-white mb-3">Write a review</h3>
                    <div className="mb-4">
                        <StarInput value={rating} onChange={setRating} />
                    </div>
                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Share your experience with this property..."
                        rows={4}
                        className="w-full rounded-lg bg-[#0d0d0d] border border-white/10 px-4 py-3 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#FF5E14]/30 focus:border-[#FF5E14] resize-none"
                    />
                    {error && <p className="text-sm text-red-400 mt-2">{error}</p>}
                    <div className="mt-4">
                        <Button type="submit" disabled={createReview.isPending}>
                            {createReview.isPending ? 'Submitting…' : 'Submit Review'}
                        </Button>
                    </div>
                </form>
            ) : eligibility?.reason === 'ALREADY_REVIEWED' ? (
                <div className="bg-[#161616] border border-white/10 rounded-xl p-5 mb-6 text-sm text-gray-400">
                    You've already reviewed this property. Thanks for sharing your feedback!
                </div>
            ) : (
                <div className="bg-[#161616] border border-white/10 rounded-xl p-5 mb-6 flex items-start gap-3">
                    <MessageSquareOff className="w-5 h-5 text-gray-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-gray-400">
                        Reviews can be left once your purchase of this property has been approved by the vendor.
                    </p>
                </div>
            )}

            {/* Existing reviews list */}
            {isLoadingReviews ? (
                <div className="space-y-4">
                    {[1, 2].map((i) => (
                        <div key={i} className="h-20 bg-[#161616] border border-white/10 rounded-xl animate-pulse" />
                    ))}
                </div>
            ) : allReviews.length === 0 ? (
                <p className="text-sm text-gray-500">No reviews yet for this property.</p>
            ) : (
                <div className="space-y-5">
                    {allReviews.map((r: any) => (
                        <div key={r._id} className="border-b border-white/10 pb-5 last:border-0">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-9 h-9 rounded-full bg-[#FF5E14]/10 flex items-center justify-center text-xs font-semibold text-[#FF5E14]">
                                    {(r.user?.fullName || 'U').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-white">
                                        {r.user?.fullName || 'Anonymous'}
                                    </p>
                                    <StarDisplay rating={r.rating} />
                                </div>
                            </div>
                            <p className="text-sm text-gray-400">{r.comment}</p>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
};

export default ReviewSection;