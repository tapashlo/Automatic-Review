import React from 'react';
import { StarIcon, ClockIcon, UserIcon } from '@heroicons/react/24/solid';
import { format } from 'date-fns';

export default function ReviewCard({ review, onViewDetails }) {
  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      auto_approved: 'bg-blue-100 text-blue-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status) => {
    const texts = {
      pending: 'Pending Review',
      approved: 'Approved',
      auto_approved: 'Auto-Approved',
      rejected: 'Rejected'
    };
    return texts[status] || status;
  };

  return (
    <div
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-3 hover:shadow-md active:bg-gray-50 transition-all cursor-pointer"
      onClick={() => onViewDetails(review)}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2 flex-1">
          {review.reviewer_photo_url ? (
            <img
              src={review.reviewer_photo_url}
              alt={review.reviewer_name}
              className="w-10 h-10 rounded-full"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
              <UserIcon className="w-6 h-6 text-gray-500" />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900 truncate">
              {review.reviewer_name}
            </p>
            <div className="flex items-center space-x-1">
              {[...Array(5)].map((_, i) => (
                <StarIcon
                  key={i}
                  className={`w-4 h-4 ${
                    i < review.rating ? 'text-yellow-400' : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(review.status)}`}>
          {getStatusText(review.status)}
        </span>
      </div>

      {/* Review Text */}
      {review.review_text && (
        <p className="text-gray-700 text-sm mb-3 line-clamp-3">
          {review.review_text}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-1">
          <ClockIcon className="w-4 h-4" />
          <span>{format(new Date(review.created_at), 'MMM d, yyyy h:mm a')}</span>
        </div>

        {review.review_responses?.length > 0 && (
          <span className="text-blue-600 font-medium">
            {review.review_responses.length} responses ready
          </span>
        )}
      </div>

      {/* Response posted indicator */}
      {review.response_posted && (
        <div className="mt-2 pt-2 border-t border-gray-100">
          <p className="text-xs text-green-600 font-medium">
            ✓ Response posted to Google
          </p>
        </div>
      )}
    </div>
  );
}
