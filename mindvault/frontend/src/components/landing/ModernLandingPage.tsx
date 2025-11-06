import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  AcademicCapIcon,
  ShieldCheckIcon,
  ChartBarIcon,
  SparklesIcon,
  ArrowRightIcon,
  PlayIcon
} from '@heroicons/react/24/outline'

export default function ModernLandingPage() {
  const [activeTab, setActiveTab] = useState('students')

  const features = {
    students: [
      {
        icon: AcademicCapIcon,
        title: 'AI-Powered Learning',
        description: 'Personalized roadmaps and skill tracking with intelligent recommendations'
      },
      {
        icon: ShieldCheckIcon,
        title: 'Certificate Validation',
        description: 'Advanced AI verifies certificate authenticity with 99% accuracy'
      },
      {
        icon: ChartBarIcon,
        title: 'Progress Analytics',
        description: 'Real-time insights into your learning journey and skill development'
      },
      {
        icon: SparklesIcon,
        title: 'Smart Portfolio',
        description: 'Automatically generated portfolio showcasing your achievements'
      }
    ],
    mentors: [
      {
        icon: AcademicCapIcon,
        title: 'Student Management',
        description: 'Comprehensive dashboard to track and guide student progress'
      },
      {
        icon: ShieldCheckIcon,
        title: 'Fraud Detection',
        description: 'ML-powered system identifies fraudulent certificates and anomalies'
      },
      {
        icon: ChartBarIcon,
        title: 'Analytics Dashboard',
        description: 'Detailed insights on student performance and engagement'
      },
      {
        icon: SparklesIcon,
        title: 'Efficient Review',
        description: 'Streamlined certificate verification with AI assistance'
      }
    ]
  }

  const stats = [
    { value: '10,000+', label: 'Students' },
    { value: '500+', label: 'Mentors' },
    { value: '50,000+', label: 'Certificates Verified' },
    { value: '99.9%', label: 'Accuracy Rate' }
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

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
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Hero Section */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="relative overflow-hidden"
      >
        {/* Background Effects */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500 rounded-full filter blur-3xl opacity-20 animate-pulse" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl opacity-20 animate-pulse" />
        </div>

        {/* Navigation */}
        <motion.nav
          variants={itemVariants}
          className="relative z-10 px-6 py-6"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <AcademicCapIcon className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-white">MindVault</span>
            </div>
            <div className="flex items-center gap-6">
              <button className="text-white/80 hover:text-white transition-colors">
                Features
              </button>
              <button className="text-white/80 hover:text-white transition-colors">
                About
              </button>
              <button className="px-6 py-2 bg-white text-purple-900 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
                Get Started
              </button>
            </div>
          </div>
        </motion.nav>

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-20">
          <div className="text-center">
            <motion.div
              variants={itemVariants}
              className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/20 rounded-full border border-purple-500/30 text-purple-300 text-sm font-medium mb-8"
            >
              <SparklesIcon className="w-4 h-4" />
              AI-Powered Education Platform
            </motion.div>
            
            <motion.h1
              variants={itemVariants}
              className="text-6xl font-bold text-white mb-6 leading-tight"
            >
              Transform Your
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                {' '}Learning Journey
              </span>
            </motion.h1>
            
            <motion.p
              variants={itemVariants}
              className="text-xl text-white/80 mb-8 max-w-3xl mx-auto"
            >
              Experience the future of education with AI-driven certificate validation, 
              personalized learning paths, and comprehensive skill tracking.
            </motion.p>
            
            <motion.div
              variants={itemVariants}
              className="flex items-center justify-center gap-4"
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-200 shadow-xl flex items-center gap-2"
              >
                Start Free Trial
                <ArrowRightIcon className="w-5 h-5" />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 bg-white/10 backdrop-blur-lg text-white rounded-xl font-semibold hover:bg-white/20 transition-all duration-200 border border-white/20 flex items-center gap-2"
              >
                <PlayIcon className="w-5 h-5" />
                Watch Demo
              </motion.button>
            </motion.div>
          </div>
        </div>

        {/* Stats */}
        <motion.div
          variants={itemVariants}
          className="relative z-10 max-w-7xl mx-auto px-6 py-16"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                className="text-center"
              >
                <div className="text-4xl font-bold text-white mb-2">{stat.value}</div>
                <div className="text-white/60">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>

      {/* Features Section */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-white mb-4">
            Powerful Features for
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              {' '}Everyone
            </span>
          </h2>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Whether you're a student looking to accelerate your learning or a mentor 
            guiding the next generation, MindVault has you covered.
          </p>
        </motion.div>

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex justify-center mb-12"
        >
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-1 border border-white/20">
            <button
              onClick={() => setActiveTab('students')}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                activeTab === 'students'
                  ? 'bg-white text-purple-900'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              For Students
            </button>
            <button
              onClick={() => setActiveTab('mentors')}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                activeTab === 'mentors'
                  ? 'bg-white text-purple-900'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              For Mentors
            </button>
          </div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          {features[activeTab as keyof typeof features].map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 hover:bg-white/15 transition-all duration-300"
            >
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mb-6">
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
              <p className="text-white/80">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* CTA Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="relative z-10 max-w-7xl mx-auto px-6 py-20"
      >
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl p-12 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to Transform Your Education?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Join thousands of students and mentors already using MindVault 
            to accelerate their learning journey.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-4 bg-white text-purple-900 rounded-xl font-semibold hover:bg-gray-100 transition-all duration-200 shadow-xl"
          >
            Get Started Free
          </motion.button>
        </div>
      </motion.div>

      {/* Footer */}
      <div className="relative z-10 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <AcademicCapIcon className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">MindVault</span>
            </div>
            <div className="text-white/60 text-sm">
              © 2024 MindVault. All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
