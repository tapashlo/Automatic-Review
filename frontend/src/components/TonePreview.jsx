import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircleIcon } from '@heroicons/react/24/solid';

export default function TonePreview({ responses, loading }) {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Generating preview responses...</p>
        </div>
      </div>
    );
  }

  if (!responses || responses.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6"
    >
      <div className="flex items-center space-x-2 mb-4">
        <CheckCircleIcon className="w-6 h-6 text-green-600" />
        <h3 className="text-lg font-bold text-gray-900">Preview Responses</h3>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        Here's how your responses will look with your current tone settings:
      </p>

      <div className="space-y-4">
        {responses.map((response, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="border border-gray-200 rounded-lg p-4 hover:border-purple-300 transition-colors"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-500 uppercase flex items-center">
                {[...Array(response.rating)].map((_, i) => (
                  <span key={i} className="text-yellow-400 mr-0.5">⭐</span>
                ))}
                <span className="ml-1">Review</span>
              </span>
              <span className="text-xs text-gray-500">
                {response.generated_response?.length || 0} characters
              </span>
            </div>

            <div className="bg-gray-50 rounded p-3 mb-3 text-sm text-gray-600 italic border-l-4 border-gray-300">
              "{response.original_review}"
            </div>

            <div className="text-gray-900 leading-relaxed">
              {response.generated_response}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
