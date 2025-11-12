import React from 'react';
import { motion } from 'framer-motion';
import { BellAlertIcon, ClockIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

export default function StatsCards({ stats }) {
  const cards = [
    {
      title: 'New Reviews',
      value: stats.new || 0,
      icon: BellAlertIcon,
      color: 'from-yellow-400 to-orange-500',
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-700'
    },
    {
      title: 'Pending Post',
      value: stats.pending || 0,
      icon: ClockIcon,
      color: 'from-blue-400 to-cyan-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700'
    },
    {
      title: 'Posted',
      value: stats.posted || 0,
      icon: CheckCircleIcon,
      color: 'from-green-400 to-emerald-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700'
    }
  ];

  return (
    <div className="grid grid-cols-3 gap-3 sm:gap-4">
      {cards.map((card, index) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 sm:p-4"
        >
          <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-r ${card.color} flex items-center justify-center mb-2 sm:mb-3`}>
            <card.icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>

          <div className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">
            {card.value}
          </div>

          <div className="text-xs sm:text-sm text-gray-600 font-medium">
            {card.title}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
