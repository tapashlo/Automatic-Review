import React from 'react';
import { motion } from 'framer-motion';
import {
  BoltIcon,
  SparklesIcon,
  CheckCircleIcon,
  ArrowRightIcon,
  ChatBubbleLeftRightIcon,
  ClockIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import Logo from '../components/Logo';

export default function Onboarding() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100
      }
    }
  };

  const features = [
    {
      icon: ClockIcon,
      title: 'Auto-Monitor Reviews',
      description: 'We check Google every 10 minutes for new reviews automatically',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: SparklesIcon,
      title: 'AI-Powered Responses',
      description: 'Get 5 perfectly crafted responses in seconds using advanced AI',
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: CheckCircleIcon,
      title: 'One-Click Approval',
      description: 'Review, approve, and post responses directly to Google with ease',
      color: 'from-green-500 to-emerald-500'
    }
  ];

  const steps = [
    {
      number: '1',
      title: 'Connect Your Business',
      description: 'Add your Google Place ID in 30 seconds',
      icon: '🏪'
    },
    {
      number: '2',
      title: 'AI Gets to Work',
      description: 'We monitor and generate responses automatically',
      icon: '🤖'
    },
    {
      number: '3',
      title: 'You Stay in Control',
      description: 'Approve responses before they go live',
      icon: '✅'
    }
  ];

  const stats = [
    { value: '< 15 min', label: 'Response Time' },
    { value: '95%+', label: 'Accuracy Rate' },
    { value: '10x', label: 'Faster Than Manual' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-purple-50 to-blue-50">
      {/* Navigation */}
      <nav className="absolute top-0 left-0 right-0 z-50 px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo size="md" animated />
          <div className="flex items-center space-x-4">
            <button className="text-gray-700 hover:text-gray-900 font-medium px-4 py-2 rounded-lg hover:bg-white/50">
              Sign In
            </button>
            <button className="bg-gradient-zippy text-white font-semibold px-6 py-2 rounded-lg shadow-zippy hover:shadow-lg transform hover:scale-105 transition-all">
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <motion.section
        className="pt-32 pb-20 px-4 sm:px-6 lg:px-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="max-w-7xl mx-auto text-center">
          <motion.div variants={itemVariants} className="mb-6">
            <span className="inline-flex items-center px-4 py-2 rounded-full bg-white/80 backdrop-blur-sm shadow-sm border border-purple-200 text-purple-700 font-medium text-sm">
              <BoltIcon className="w-4 h-4 mr-2" />
              AI-Powered Review Management
            </span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold text-gray-900 mb-6"
          >
            Respond to Every Review{' '}
            <span className="text-gradient">in Seconds</span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-xl sm:text-2xl text-gray-600 mb-10 max-w-3xl mx-auto leading-relaxed"
          >
            Stop spending hours writing review responses. Let AI craft perfect, personalized replies while you focus on running your business.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <button className="w-full sm:w-auto bg-gradient-zippy text-white font-semibold px-8 py-4 rounded-xl shadow-zippy hover:shadow-xl transform hover:scale-105 transition-all flex items-center justify-center group">
              Start Free Trial
              <ArrowRightIcon className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="w-full sm:w-auto bg-white text-gray-700 font-semibold px-8 py-4 rounded-xl shadow-sm hover:shadow-md transition-all border border-gray-200">
              Watch Demo (2 min)
            </button>
          </motion.div>

          {/* Stats */}
          <motion.div variants={itemVariants} className="grid grid-cols-3 gap-8 max-w-2xl mx-auto">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-gradient mb-1">
                  {stat.value}
                </div>
                <div className="text-sm sm:text-base text-gray-600">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-display font-bold text-gray-900 mb-4">
              Everything You Need, <span className="text-gradient">Nothing You Don't</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Powerful features that make review management effortless
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group relative"
              >
                <div className="relative bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 h-full">
                  <div className={`absolute inset-0 bg-gradient-to-r ${feature.color} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity`} />

                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-r ${feature.color} flex items-center justify-center mb-6 transform group-hover:scale-110 transition-transform`}>
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-display font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600">
              Get started in minutes, not hours
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 md:gap-12">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="relative"
              >
                {/* Connector line */}
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-16 left-full w-full h-1 bg-gradient-to-r from-purple-200 to-blue-200 -z-10" style={{ width: 'calc(100% - 4rem)' }} />
                )}

                <div className="text-center">
                  <div className="relative inline-flex items-center justify-center mb-6">
                    <div className="absolute w-24 h-24 bg-gradient-zippy rounded-full opacity-10 animate-pulse" />
                    <div className="relative w-20 h-20 bg-gradient-zippy rounded-full flex items-center justify-center shadow-zippy">
                      <span className="text-4xl">{step.icon}</span>
                    </div>
                  </div>

                  <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-zippy text-white font-bold mb-4 text-sm">
                    {step.number}
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    {step.title}
                  </h3>
                  <p className="text-gray-600">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-purple-600 to-blue-600 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center justify-center mb-6">
              {[...Array(5)].map((_, i) => (
                <StarIcon key={i} className="w-8 h-8 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <blockquote className="text-2xl sm:text-3xl font-medium mb-6 italic">
              "ZIPPY saved me 10+ hours per week. The AI responses are so good, our customers can't tell the difference!"
            </blockquote>
            <div className="text-lg opacity-90">
              Sarah Martinez, Owner of Sparkle Laundromat
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl font-display font-bold text-gray-900 mb-6">
            Ready to Save 10+ Hours Per Week?
          </h2>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            Join hundreds of business owners who've automated their review responses
          </p>

          <button className="bg-gradient-zippy text-white font-semibold px-10 py-5 rounded-xl shadow-zippy hover:shadow-xl transform hover:scale-105 transition-all text-lg flex items-center justify-center mx-auto group">
            Start Your Free Trial
            <ArrowRightIcon className="w-6 h-6 ml-2 group-hover:translate-x-1 transition-transform" />
          </button>

          <p className="text-sm text-gray-500 mt-6">
            No credit card required • 14-day free trial • Cancel anytime
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto text-center">
          <Logo size="sm" />
          <p className="text-gray-600 mt-4">
            &copy; 2025 ZIPPY. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
