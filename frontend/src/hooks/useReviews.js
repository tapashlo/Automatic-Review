import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

export function useReviews(businessId, status = null) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchReviews();

    // Subscribe to real-time updates
    const channel = supabase
      .channel('reviews-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'reviews',
          filter: businessId ? `business_id=eq.${businessId}` : undefined
        },
        (payload) => {
          console.log('Review change detected:', payload);
          fetchReviews(); // Refresh reviews
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [businessId, status]);

  async function fetchReviews() {
    try {
      setLoading(true);
      let query = supabase
        .from('reviews')
        .select(`
          *,
          businesses (name, business_type),
          review_responses (*)
        `)
        .order('created_at', { ascending: false });

      if (businessId) {
        query = query.eq('business_id', businessId);
      }

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query;

      if (error) throw error;
      setReviews(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function updateReviewStatus(reviewId, newStatus, responseId = null) {
    try {
      const updateData = { status: newStatus };
      if (responseId) {
        updateData.selected_response_id = responseId;
      }

      const { error } = await supabase
        .from('reviews')
        .update(updateData)
        .eq('id', reviewId);

      if (error) throw error;

      // Refetch to update UI
      await fetchReviews();
    } catch (err) {
      setError(err.message);
    }
  }

  async function postResponseToGoogle(reviewId) {
    try {
      // Call backend API to post response
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/post-response`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewId })
      });

      if (!response.ok) throw new Error('Failed to post response');

      // Update local state
      await fetchReviews();
    } catch (err) {
      setError(err.message);
    }
  }

  return {
    reviews,
    loading,
    error,
    updateReviewStatus,
    postResponseToGoogle,
    refetch: fetchReviews
  };
}
