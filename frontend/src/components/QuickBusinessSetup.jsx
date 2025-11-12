import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, InformationCircleIcon, BuildingStorefrontIcon } from '@heroicons/react/24/outline';

export default function QuickBusinessSetup({ isOpen, onClose, onComplete }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    business_type: 'laundromat',
    google_place_id: '',
    tone_preset: 'friendly'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const businessTypes = [
    { value: 'laundromat', label: 'Laundromat', icon: '🧺' },
    { value: 'restaurant', label: 'Restaurant', icon: '🍽️' },
    { value: 'retail', label: 'Retail Store', icon: '🛍️' },
    { value: 'salon', label: 'Salon/Spa', icon: '💇' },
    { value: 'other', label: 'Other', icon: '🏪' },
  ];

  const tonePresets = [
    { value: 'friendly', label: 'Friendly', icon: '🤗', desc: 'Casual & warm', settings: { formality: 3, enthusiasm: 7, empathy: 8, length: 5 } },
    { value: 'professional', label: 'Professional', icon: '💼', desc: 'Formal & polished', settings: { formality: 8, enthusiasm: 4, empathy: 5, length: 6 } },
    { value: 'enthusiastic', label: 'Enthusiastic', icon: '🎉', desc: 'Energetic & upbeat', settings: { formality: 4, enthusiasm: 9, empathy: 7, length: 4 } },
    { value: 'empathetic', label: 'Empathetic', icon: '💙', desc: 'Caring & personal', settings: { formality: 5, enthusiasm: 5, empathy: 9, length: 7 } },
  ];

  const handleSubmit = async () => {
    setError('');
    setLoading(true);

    try {
      const selectedPreset = tonePresets.find(p => p.value === formData.tone_preset);

      const businessData = {
        name: formData.name,
        business_type: formData.business_type,
        google_place_id: formData.google_place_id,
        ...selectedPreset.settings,
        is_active: true
      };

      await onComplete(businessData);
    } catch (err) {
      setError(err.message || 'Failed to create business');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
            <div>
              <h2 className="text-2xl font-display font-bold text-gray-900">
                Let's Get You Started! 🚀
              </h2>
              <p className="text-sm text-gray-600 mt-1">Takes less than 2 minutes</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="px-6 pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Step {step} of 2</span>
              <span className="text-sm text-gray-500">{step === 1 ? '50%' : '100%'} complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-zippy h-2 rounded-full transition-all duration-300"
                style={{ width: `${(step / 2) * 100}%` }}
              />
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                {/* Business Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="My Amazing Business"
                  />
                </div>

                {/* Business Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Business Type *
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {businessTypes.map((type) => (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, business_type: type.value })}
                        className={`p-4 border-2 rounded-lg text-center transition-all ${
                          formData.business_type === type.value
                            ? 'border-purple-500 bg-purple-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="text-3xl mb-2">{type.icon}</div>
                        <div className="text-sm font-medium text-gray-900">{type.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Google Place ID */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Google Place ID *
                  </label>
                  <input
                    type="text"
                    value={formData.google_place_id}
                    onChange={(e) => setFormData({ ...formData, google_place_id: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="ChIJ..."
                  />
                  <div className="mt-2 flex items-start space-x-2 text-xs text-gray-500">
                    <InformationCircleIcon className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <p>
                      Find your Google Place ID at{' '}
                      <a
                        href="https://developers.google.com/maps/documentation/places/web-service/place-id"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-purple-600 hover:underline"
                      >
                        Google's Place ID Finder
                      </a>
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    Choose Your Response Tone
                  </h3>
                  <p className="text-sm text-gray-600 mb-6">
                    This defines how AI will respond to reviews. You can change this later.
                  </p>

                  <div className="grid sm:grid-cols-2 gap-4">
                    {tonePresets.map((preset) => (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, tone_preset: preset.value })}
                        className={`p-5 border-2 rounded-xl text-left transition-all ${
                          formData.tone_preset === preset.value
                            ? 'border-purple-500 bg-purple-50 shadow-lg'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow'
                        }`}
                      >
                        <div className="text-4xl mb-3">{preset.icon}</div>
                        <div className="text-lg font-bold text-gray-900 mb-1">{preset.label}</div>
                        <div className="text-sm text-gray-600">{preset.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600">
                {error}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex items-center justify-between rounded-b-2xl">
            <button
              onClick={() => step === 1 ? onClose() : setStep(1)}
              className="text-gray-700 hover:text-gray-900 font-medium px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {step === 1 ? 'Cancel' : 'Back'}
            </button>

            <button
              onClick={() => {
                if (step === 1) {
                  if (!formData.name || !formData.google_place_id) {
                    setError('Please fill in all required fields');
                    return;
                  }
                  setError('');
                  setStep(2);
                } else {
                  handleSubmit();
                }
              }}
              disabled={loading}
              className="bg-gradient-zippy text-white font-semibold px-8 py-3 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Setting up...
                </span>
              ) : (
                step === 1 ? 'Continue' : 'Complete Setup'
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
