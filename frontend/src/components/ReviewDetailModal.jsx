import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, CheckIcon } from '@heroicons/react/24/outline';

export default function ReviewDetailModal({ review, onClose, onApprove, onPostToGoogle }) {
  const [selectedResponseId, setSelectedResponseId] = useState(
    review.selected_response_id || review.review_responses?.[0]?.id
  );
  const [posting, setPosting] = useState(false);

  const handleApprove = async () => {
    await onApprove(review.id, 'approved', selectedResponseId);
    onClose();
  };

  const handlePostToGoogle = async () => {
    setPosting(true);
    try {
      await onPostToGoogle(review.id);
      onClose();
    } catch (error) {
      alert('Error posting to Google: ' + error.message);
    } finally {
      setPosting(false);
    }
  };

  if (!review) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end sm:items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="bg-white w-full sm:max-w-2xl sm:rounded-lg rounded-t-2xl max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between rounded-t-2xl sm:rounded-t-lg">
            <h2 className="text-lg font-bold text-gray-900">Review Details</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="p-4">
            {/* Review Info */}
            <div className="mb-6">
              <div className="flex items-center space-x-3 mb-3">
                {review.reviewer_photo_url && (
                  <img
                    src={review.reviewer_photo_url}
                    alt={review.reviewer_name}
                    className="w-12 h-12 rounded-full"
                  />
                )}
                <div>
                  <p className="font-semibold text-gray-900">{review.reviewer_name}</p>
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className={`text-lg ${i < review.rating ? 'text-yellow-400' : 'text-gray-300'}`}>
                        ★
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {review.review_text && (
                <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">
                  {review.review_text}
                </p>
              )}
            </div>

            {/* Response Variations */}
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-3">Choose Response</h3>
              <div className="space-y-3">
                {review.review_responses?.map((response) => (
                  <div
                    key={response.id}
                    onClick={() => setSelectedResponseId(response.id)}
                    className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedResponseId === response.id
                        ? 'border-purple-600 bg-purple-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-xs font-medium text-gray-500 uppercase">
                        {response.tone}
                      </span>
                      {selectedResponseId === response.id && (
                        <CheckIcon className="w-5 h-5 text-purple-600" />
                      )}
                    </div>
                    <p className="text-gray-700 text-sm">{response.generated_response}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2">
              {review.status === 'pending' && (
                <button
                  onClick={handleApprove}
                  className="w-full bg-gradient-zippy text-white py-3 rounded-lg font-medium hover:shadow-lg transition-shadow"
                >
                  Approve Response
                </button>
              )}

              {review.status === 'approved' && !review.response_posted && (
                <button
                  onClick={handlePostToGoogle}
                  disabled={posting}
                  className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
                >
                  {posting ? 'Posting...' : 'Post to Google'}
                </button>
              )}

              {review.response_posted && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-green-800 text-center font-medium">
                    ✓ Response posted to Google
                  </p>
                </div>
              )}

              <button
                onClick={onClose}
                className="w-full bg-gray-100 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
