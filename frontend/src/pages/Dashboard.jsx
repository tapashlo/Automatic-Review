import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useReviews } from '../hooks/useReviews';
import { useBusinesses } from '../hooks/useBusinesses';
import ReviewCard from '../components/ReviewCard';
import ReviewDetailModal from '../components/ReviewDetailModal';
import StatsCards from '../components/StatsCards';
import QuickBusinessSetup from '../components/QuickBusinessSetup';
import Logo from '../components/Logo';
import { Cog6ToothIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';
import { authHelpers } from '../supabaseClient';

export default function Dashboard({ onNavigateToSettings }) {
  const { businesses, addBusiness, loading: businessesLoading } = useBusinesses();
  const [selectedBusiness, setSelectedBusiness] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedReview, setSelectedReview] = useState(null);
  const [showBusinessSetup, setShowBusinessSetup] = useState(false);

  const { reviews, loading: reviewsLoading, updateReviewStatus, postResponseToGoogle } = useReviews(
    selectedBusiness?.id,
    selectedStatus === 'all' ? null : selectedStatus
  );

  // Check if user has businesses
  useEffect(() => {
    if (!businessesLoading && businesses.length === 0) {
      setShowBusinessSetup(true);
    } else if (businesses.length > 0 && !selectedBusiness) {
      setSelectedBusiness(businesses[0]);
    }
  }, [businesses, businessesLoading, selectedBusiness]);

  // Calculate stats
  const stats = {
    new: reviews.filter(r => r.status === 'pending').length,
    pending: reviews.filter(r => r.status === 'approved' && !r.response_posted).length,
    posted: reviews.filter(r => r.response_posted).length
  };

  const handleBusinessSetupComplete = async (businessData) => {
    try {
      const newBusiness = await addBusiness(businessData);
      setSelectedBusiness(newBusiness);
      setShowBusinessSetup(false);
    } catch (error) {
      console.error('Error creating business:', error);
    }
  };

  const handleSignOut = async () => {
    await authHelpers.signOut();
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-4 py-3 flex items-center justify-between">
          <Logo size="sm" />

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onNavigateToSettings && onNavigateToSettings(selectedBusiness?.id)}
              className="p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
              title="Settings"
            >
              <Cog6ToothIcon className="w-6 h-6" />
            </button>
            <button
              onClick={handleSignOut}
              className="p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
              title="Sign Out"
            >
              <ArrowRightOnRectangleIcon className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Business Selector */}
        {businesses.length > 0 && (
          <div className="px-4 pb-3">
            <select
              value={selectedBusiness?.id || ''}
              onChange={(e) => {
                const biz = businesses.find(b => b.id === e.target.value);
                setSelectedBusiness(biz);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white"
            >
              {businesses.map(biz => (
                <option key={biz.id} value={biz.id}>
                  {biz.name}
                </option>
              ))}
            </select>

            <button
              onClick={() => setShowBusinessSetup(true)}
              className="mt-2 text-sm text-purple-600 hover:text-purple-700 font-medium"
            >
              + Add Another Business
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <div className="px-4 py-4 space-y-4">
        {/* Stats Cards */}
        <StatsCards stats={stats} />

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {['all', 'pending', 'approved', 'auto_approved'].map(status => (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                selectedStatus === status
                  ? 'bg-gradient-zippy text-white shadow-lg'
                  : 'bg-white text-gray-700 border border-gray-300 hover:border-purple-300'
              }`}
            >
              {status === 'all' ? 'All' : status.replace('_', ' ').toUpperCase()}
            </button>
          ))}
        </div>

        {/* Reviews List */}
        <div>
          {reviewsLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading reviews...</p>
            </div>
          ) : reviews.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12 bg-white rounded-2xl border-2 border-dashed border-gray-300"
            >
              <div className="text-6xl mb-4">📭</div>
              <p className="text-xl font-semibold text-gray-900 mb-2">No reviews yet</p>
              <p className="text-gray-600 mb-4">
                ZIPPY is monitoring for new reviews every 10 minutes
              </p>
              <div className="inline-flex items-center px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm">
                <div className="animate-pulse w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                Monitoring active
              </div>
            </motion.div>
          ) : (
            reviews.map(review => (
              <ReviewCard
                key={review.id}
                review={review}
                onViewDetails={setSelectedReview}
              />
            ))
          )}
        </div>
      </div>

      {/* Review Detail Modal */}
      {selectedReview && (
        <ReviewDetailModal
          review={selectedReview}
          onClose={() => setSelectedReview(null)}
          onApprove={updateReviewStatus}
          onPostToGoogle={postResponseToGoogle}
        />
      )}

      {/* Quick Business Setup Modal */}
      <QuickBusinessSetup
        isOpen={showBusinessSetup}
        onClose={() => !businesses.length ? null : setShowBusinessSetup(false)}
        onComplete={handleBusinessSetupComplete}
      />
    </div>
  );
}
