import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useBusinesses } from '../hooks/useBusinesses';
import ToneCustomizer from '../components/ToneCustomizer';
import TonePreview from '../components/TonePreview';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

export default function BusinessSettings({ businessId, onBack }) {
  const { businesses, updateBusiness } = useBusinesses();
  const [previewResponses, setPreviewResponses] = useState([]);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [saved, setSaved] = useState(false);

  const business = businesses.find(b => b.id === businessId);

  if (!business) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Business not found</p>
          <button onClick={onBack} className="mt-4 text-purple-600 hover:text-purple-700 font-medium">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const handleToneUpdate = async (toneSettings) => {
    try {
      await updateBusiness(businessId, {
        tone_formality: toneSettings.formality,
        tone_enthusiasm: toneSettings.enthusiasm,
        tone_empathy: toneSettings.empathy,
        tone_length: toneSettings.length,
        updated_at: new Date().toISOString()
      });

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Error updating tone settings:', error);
    }
  };

  const handleGeneratePreview = async (toneSettings) => {
    setLoadingPreview(true);

    try {
      // Call backend API to generate preview responses with current tone settings
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/preview-tone`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId,
          toneSettings,
          sampleReviews: [
            { rating: 5, text: "Amazing service! Super clean machines and friendly staff!" },
            { rating: 3, text: "Decent place, but can get crowded on weekends." },
            { rating: 1, text: "Terrible experience. Machine ate my money and staff was unhelpful." }
          ]
        })
      });

      const data = await response.json();
      setPreviewResponses(data.responses || []);
    } catch (error) {
      console.error('Error generating preview:', error);
      // Fallback: Show mock data if backend is not available
      setPreviewResponses([
        {
          rating: 5,
          original_review: "Amazing service! Super clean machines and friendly staff!",
          generated_response: "Thank you so much for your wonderful review! We're thrilled to hear you had such a great experience with our team and facilities. We work hard to keep everything spotless and provide friendly service. We can't wait to see you again soon!"
        },
        {
          rating: 3,
          original_review: "Decent place, but can get crowded on weekends.",
          generated_response: "Thank you for your feedback! We appreciate you taking the time to share your experience. Weekends can indeed be busy, and we're working on ways to improve the experience during peak times. We hope you'll give us another try during our quieter weekday hours!"
        },
        {
          rating: 1,
          original_review: "Terrible experience. Machine ate my money and staff was unhelpful.",
          generated_response: "We're truly sorry to hear about your experience, and this is absolutely not the service we aim to provide. We take equipment issues very seriously and would love to make this right. Please contact us directly at [phone] so we can issue a full refund and address the machine problem. We value your business and hope to earn back your trust."
        }
      ]);
    } finally {
      setLoadingPreview(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-4 py-3 flex items-center space-x-3">
          <button onClick={onBack} className="text-gray-600 hover:text-gray-900">
            <ArrowLeftIcon className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Tone Settings</h1>
            <p className="text-sm text-gray-600">{business.name}</p>
          </div>
        </div>
      </header>

      {/* Save Indicator */}
      {saved && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50"
        >
          ✓ Tone settings saved
        </motion.div>
      )}

      {/* Content */}
      <div className="px-4 py-6 space-y-6 max-w-4xl mx-auto">
        {/* Tone Customizer */}
        <ToneCustomizer
          business={business}
          onUpdate={handleToneUpdate}
          onGeneratePreview={handleGeneratePreview}
        />

        {/* Preview */}
        <TonePreview
          responses={previewResponses}
          loading={loadingPreview}
        />

        {/* Additional Settings */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Auto-Approval Settings</h3>

          <div className="space-y-4">
            <label className="flex items-center justify-between cursor-pointer group">
              <div>
                <span className="font-medium text-gray-900">Auto-approve 5-star reviews</span>
                <p className="text-sm text-gray-500">Automatically approve and post responses to perfect ratings</p>
              </div>
              <input
                type="checkbox"
                checked={business.auto_approve_5_star || false}
                onChange={(e) => updateBusiness(businessId, { auto_approve_5_star: e.target.checked })}
                className="w-5 h-5 text-purple-600 rounded focus:ring-2 focus:ring-purple-500 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer group">
              <div>
                <span className="font-medium text-gray-900">Auto-approve 4-star reviews</span>
                <p className="text-sm text-gray-500">Automatically approve and post responses to great ratings</p>
              </div>
              <input
                type="checkbox"
                checked={business.auto_approve_4_star || false}
                onChange={(e) => updateBusiness(businessId, { auto_approve_4_star: e.target.checked })}
                className="w-5 h-5 text-purple-600 rounded focus:ring-2 focus:ring-purple-500 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Brand Voice */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-2">Custom Brand Voice</h3>
          <p className="text-sm text-gray-600 mb-4">
            Add specific instructions or phrases you'd like included in your responses
          </p>

          <textarea
            value={business.brand_voice || ''}
            onChange={(e) => updateBusiness(businessId, { brand_voice: e.target.value })}
            placeholder="Example: Always mention our 24/7 availability and eco-friendly detergents..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            rows="4"
          />
        </div>
      </div>
    </div>
  );
}
