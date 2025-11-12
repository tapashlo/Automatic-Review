import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { SparklesIcon, InformationCircleIcon } from '@heroicons/react/24/outline';

export default function ToneCustomizer({ business, onUpdate, onGeneratePreview }) {
  const [toneSettings, setToneSettings] = useState({
    formality: business?.tone_formality || 5,
    enthusiasm: business?.tone_enthusiasm || 5,
    empathy: business?.tone_empathy || 7,
    length: business?.tone_length || 5
  });

  const [showTooltip, setShowTooltip] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Debounce the updates
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onUpdate) {
        onUpdate(toneSettings);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [toneSettings, onUpdate]);

  const handleSliderChange = (key, value) => {
    setToneSettings(prev => ({ ...prev, [key]: parseInt(value) }));
  };

  const handleGeneratePreview = async () => {
    setIsGenerating(true);
    if (onGeneratePreview) {
      await onGeneratePreview(toneSettings);
    }
    setIsGenerating(false);
  };

  const getLabel = (key, value) => {
    const labels = {
      formality: {
        1: 'Very Casual', 2: 'Casual', 3: 'Relaxed', 4: 'Conversational', 5: 'Balanced',
        6: 'Professional', 7: 'Polished', 8: 'Formal', 9: 'Very Formal', 10: 'Highly Formal'
      },
      enthusiasm: {
        1: 'Reserved', 2: 'Calm', 3: 'Measured', 4: 'Appreciative', 5: 'Warm',
        6: 'Upbeat', 7: 'Enthusiastic', 8: 'Excited', 9: 'Very Excited', 10: 'Energetic'
      },
      empathy: {
        1: 'Direct', 2: 'Straightforward', 3: 'Factual', 4: 'Considerate', 5: 'Understanding',
        6: 'Caring', 7: 'Empathetic', 8: 'Deeply Caring', 9: 'Highly Personal', 10: 'Emotionally Connected'
      },
      length: {
        1: 'Very Brief', 2: 'Short', 3: 'Concise', 4: 'Succinct', 5: 'Moderate',
        6: 'Substantial', 7: 'Detailed', 8: 'Thorough', 9: 'Comprehensive', 10: 'In-Depth'
      }
    };
    return labels[key][value];
  };

  const getDescription = (key) => {
    const descriptions = {
      formality: 'How formal or casual should your responses be?',
      enthusiasm: 'How much energy and excitement to show?',
      empathy: 'How emotionally connected should responses feel?',
      length: 'How detailed should your responses be?'
    };
    return descriptions[key];
  };

  const sliders = [
    { key: 'formality', label: 'Formality', icon: '👔', color: 'blue' },
    { key: 'enthusiasm', label: 'Enthusiasm', icon: '✨', color: 'purple' },
    { key: 'empathy', label: 'Empathy', icon: '💙', color: 'pink' },
    { key: 'length', label: 'Length', icon: '📝', color: 'green' }
  ];

  const getColorClasses = (color, value) => {
    const colors = {
      blue: '#3B82F6',
      purple: '#A855F7',
      pink: '#EC4899',
      green: '#10B981'
    };
    return colors[color] || '#6B7280';
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <SparklesIcon className="w-6 h-6 text-purple-600" />
          <h3 className="text-lg font-bold text-gray-900">Customize Your Tone</h3>
        </div>

        <button
          onClick={handleGeneratePreview}
          disabled={isGenerating}
          className="px-4 py-2 bg-gradient-zippy text-white rounded-lg text-sm font-medium hover:shadow-lg disabled:opacity-50 flex items-center space-x-2 transition-all"
        >
          {isGenerating ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              <span>Generating...</span>
            </>
          ) : (
            <>
              <SparklesIcon className="w-4 h-4" />
              <span>Preview</span>
            </>
          )}
        </button>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6 flex items-start space-x-2">
        <InformationCircleIcon className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-blue-800">
          Adjust these sliders to define your brand's voice. All future responses will match these settings.
        </p>
      </div>

      {/* Sliders */}
      <div className="space-y-6">
        {sliders.map(({ key, label, icon, color }) => (
          <div key={key} className="relative">
            {/* Label and Value */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <span className="text-xl">{icon}</span>
                <label className="font-semibold text-gray-900">{label}</label>
                <button
                  onClick={() => setShowTooltip(showTooltip === key ? null : key)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <InformationCircleIcon className="w-4 h-4" />
                </button>
              </div>
              <span className="text-sm font-medium text-gray-700 bg-gray-100 px-3 py-1 rounded-full">
                {getLabel(key, toneSettings[key])}
              </span>
            </div>

            {/* Tooltip */}
            {showTooltip === key && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-2 text-sm text-gray-600 bg-gray-50 p-2 rounded border border-gray-200"
              >
                {getDescription(key)}
              </motion.div>
            )}

            {/* Slider */}
            <div className="relative">
              <input
                type="range"
                min="1"
                max="10"
                value={toneSettings[key]}
                onChange={(e) => handleSliderChange(key, e.target.value)}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                style={{
                  background: `linear-gradient(to right, ${getColorClasses(color)} 0%, ${getColorClasses(color)} ${(toneSettings[key] - 1) * 11.11}%, #E5E7EB ${(toneSettings[key] - 1) * 11.11}%, #E5E7EB 100%)`
                }}
              />

              {/* Scale markers */}
              <div className="flex justify-between mt-1 px-1">
                <span className="text-xs text-gray-400">1</span>
                <span className="text-xs text-gray-400">5</span>
                <span className="text-xs text-gray-400">10</span>
              </div>
            </div>

            {/* Quick presets */}
            <div className="flex space-x-2 mt-2">
              <button
                onClick={() => handleSliderChange(key, 1)}
                className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-700 transition-colors"
              >
                Min
              </button>
              <button
                onClick={() => handleSliderChange(key, 5)}
                className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-700 transition-colors"
              >
                Medium
              </button>
              <button
                onClick={() => handleSliderChange(key, 10)}
                className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-700 transition-colors"
              >
                Max
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Preset Combinations */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <h4 className="font-semibold text-gray-900 mb-3">Quick Presets</h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            onClick={() => setToneSettings({ formality: 3, enthusiasm: 7, empathy: 8, length: 5 })}
            className="p-3 border-2 border-gray-200 rounded-lg hover:border-purple-400 hover:bg-purple-50 text-left transition-all"
          >
            <div className="text-xl mb-1">🤗</div>
            <div className="font-medium text-sm text-gray-900">Friendly</div>
            <div className="text-xs text-gray-500">Casual & warm</div>
          </button>

          <button
            onClick={() => setToneSettings({ formality: 8, enthusiasm: 4, empathy: 5, length: 6 })}
            className="p-3 border-2 border-gray-200 rounded-lg hover:border-purple-400 hover:bg-purple-50 text-left transition-all"
          >
            <div className="text-xl mb-1">💼</div>
            <div className="font-medium text-sm text-gray-900">Professional</div>
            <div className="text-xs text-gray-500">Formal & polished</div>
          </button>

          <button
            onClick={() => setToneSettings({ formality: 4, enthusiasm: 9, empathy: 7, length: 4 })}
            className="p-3 border-2 border-gray-200 rounded-lg hover:border-purple-400 hover:bg-purple-50 text-left transition-all"
          >
            <div className="text-xl mb-1">🎉</div>
            <div className="font-medium text-sm text-gray-900">Enthusiastic</div>
            <div className="text-xs text-gray-500">Energetic & upbeat</div>
          </button>

          <button
            onClick={() => setToneSettings({ formality: 5, enthusiasm: 5, empathy: 9, length: 7 })}
            className="p-3 border-2 border-gray-200 rounded-lg hover:border-purple-400 hover:bg-purple-50 text-left transition-all"
          >
            <div className="text-xl mb-1">💙</div>
            <div className="font-medium text-sm text-gray-900">Empathetic</div>
            <div className="text-xs text-gray-500">Caring & personal</div>
          </button>
        </div>
      </div>

      {/* Current Tone Summary */}
      <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
        <h4 className="font-semibold text-gray-900 mb-2">Your Current Tone Profile</h4>
        <p className="text-sm text-gray-700">
          {toneSettings.formality <= 4 ? 'Casual' : toneSettings.formality >= 7 ? 'Formal' : 'Balanced'} • {' '}
          {toneSettings.enthusiasm <= 4 ? 'Reserved' : toneSettings.enthusiasm >= 7 ? 'Energetic' : 'Warm'} • {' '}
          {toneSettings.empathy <= 4 ? 'Direct' : toneSettings.empathy >= 7 ? 'Empathetic' : 'Considerate'} • {' '}
          {toneSettings.length <= 4 ? 'Brief' : toneSettings.length >= 7 ? 'Detailed' : 'Moderate'}
        </p>
      </div>
    </div>
  );
}
