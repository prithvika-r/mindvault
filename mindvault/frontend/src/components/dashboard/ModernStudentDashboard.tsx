import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  AcademicCapIcon, 
  TrophyIcon, 
  SparklesIcon,
  ArrowTrendingUpIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationCircleIcon
} from '@heroicons/react/24/outline'
import { 
  ChartBarIcon as ChartBarIconSolid,
  AcademicCapIcon as AcademicCapIconSolid,
  TrophyIcon as TrophyIconSolid
} from '@heroicons/react/24/solid'

interface DashboardStats {
  totalCertificates: number
  skillsLearned: number
  achievements: number
  weeklyProgress: number
  upcomingEvents: number
  pendingTasks: number
}

interface RecentActivity {
  id: string
  type: 'certificate' | 'skill' | 'achievement' | 'event'
  title: string
  description: string
  timestamp: string
  status: 'completed' | 'pending' | 'upcoming'
}

interface SkillProgress {
  name: string
  level: number
  progress: number
  color: string
  icon: React.ComponentType<{ className?: string }>
}

export default function ModernStudentDashboard() {
  const [stats] = useState<DashboardStats>({
    totalCertificates: 12,
    skillsLearned: 28,
    achievements: 8,
    weeklyProgress: 75,
    upcomingEvents: 3,
    pendingTasks: 5
  })

  const [recentActivities] = useState<RecentActivity[]>([
    {
      id: '1',
      type: 'certificate',
      title: 'React Development Certificate',
      description: 'Completed advanced React course',
      timestamp: '2 hours ago',
      status: 'completed'
    },
    {
      id: '2',
      type: 'skill',
      title: 'New Skill: TypeScript',
      description: 'Added TypeScript to your skill set',
      timestamp: '1 day ago',
      status: 'completed'
    },
    {
      id: '3',
      type: 'event',
      title: 'Hackathon Preparation',
      description: 'Join the team for upcoming hackathon',
      timestamp: 'Tomorrow',
      status: 'upcoming'
    }
  ])

  const [skillProgress] = useState<SkillProgress[]>([
    { name: 'React', level: 4, progress: 85, color: 'bg-blue-500', icon: ChartBarIconSolid },
    { name: 'TypeScript', level: 3, progress: 70, color: 'bg-indigo-500', icon: AcademicCapIconSolid },
    { name: 'Node.js', level: 3, progress: 65, color: 'bg-green-500', icon: TrophyIconSolid },
    { name: 'Python', level: 2, progress: 45, color: 'bg-yellow-500', icon: ChartBarIconSolid }
  ])

  const statCards = [
    {
      title: 'Certificates',
      value: stats.totalCertificates,
      icon: TrophyIcon,
      color: 'from-purple-500 to-pink-500',
      change: '+2 this week',
      changeType: 'positive' as const
    },
    {
      title: 'Skills',
      value: stats.skillsLearned,
      icon: AcademicCapIcon,
      color: 'from-blue-500 to-cyan-500',
      change: '+3 this week',
      changeType: 'positive' as const
    },
    {
      title: 'Achievements',
      value: stats.achievements,
      icon: SparklesIcon,
      color: 'from-green-500 to-emerald-500',
      change: '+1 this week',
      changeType: 'positive' as const
    },
    {
      title: 'Progress',
      value: `${stats.weeklyProgress}%`,
      icon: ArrowTrendingUpIcon,
      color: 'from-orange-500 to-red-500',
      change: '+5% this week',
      changeType: 'positive' as const
    }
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
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50"
    >
      {/* Header */}
      <motion.div 
        variants={itemVariants}
        className="mb-8"
      >
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 p-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Welcome back, Student! 👋
              </h1>
              <p className="text-gray-600 mt-2">Track your learning journey and achieve your goals</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">Current Streak</div>
              <div className="text-3xl font-bold text-orange-500">🔥 7 days</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div 
        variants={itemVariants}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
      >
        {statCards.map((stat) => (
          <motion.div
            key={stat.title}
            whileHover={{ scale: 1.05, y: -5 }}
            whileTap={{ scale: 0.95 }}
            className="relative"
          >
            <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 p-6 hover:shadow-2xl transition-all duration-300">
              <div className={`absolute inset-0 bg-gradient-to-r ${stat.color} rounded-2xl opacity-10`}></div>
              <div className="relative">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 bg-gradient-to-r ${stat.color} rounded-xl`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                  <span className={`text-sm font-medium ${
                    stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stat.change}
                  </span>
                </div>
                <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-600 mt-1">{stat.title}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Skills Progress */}
          <motion.div variants={itemVariants}>
            <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Skills Progress</h2>
                <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                  View All →
                </button>
              </div>
              <div className="space-y-6">
                {skillProgress.map((skill, skillIndex) => (
                  <motion.div
                    key={skill.name}
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: skillIndex * 0.1 }}
                    className="flex items-center gap-4"
                  >
                    <div className={`p-2 bg-gradient-to-r ${skill.color} rounded-lg`}>
                      <skill.icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-900">{skill.name}</span>
                        <span className="text-sm text-gray-500">Level {skill.level}</span>
                      </div>
                      <div className="relative">
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${skill.progress}%` }}
                            transition={{ duration: 1, delay: skillIndex * 0.1 }}
                            className={`h-full bg-gradient-to-r ${skill.color} rounded-full`}
                          />
                        </div>
                        <span className="absolute right-0 -top-6 text-xs text-gray-500">
                          {skill.progress}%
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div variants={itemVariants}>
            <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Recent Activity</h2>
                <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                  View All →
                </button>
              </div>
              <div className="space-y-4">
                <AnimatePresence>
                  {recentActivities.map((activity, index) => (
                    <motion.div
                      key={activity.id}
                      initial={{ x: -50, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: 50, opacity: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors"
                    >
                      <div className={`p-2 rounded-lg ${
                        activity.status === 'completed' ? 'bg-green-100' :
                        activity.status === 'upcoming' ? 'bg-blue-100' : 'bg-yellow-100'
                      }`}>
                        {activity.status === 'completed' ? (
                          <CheckCircleIcon className="w-5 h-5 text-green-600" />
                        ) : activity.status === 'upcoming' ? (
                          <ClockIcon className="w-5 h-5 text-blue-600" />
                        ) : (
                          <ExclamationCircleIcon className="w-5 h-5 text-yellow-600" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{activity.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                        <p className="text-xs text-gray-500 mt-2">{activity.timestamp}</p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          {/* Quick Actions */}
          <motion.div variants={itemVariants}>
            <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-medium hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg"
                >
                  Upload Certificate
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-medium hover:border-gray-300 hover:bg-gray-50 transition-all duration-200"
                >
                  View Roadmap
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-medium hover:border-gray-300 hover:bg-gray-50 transition-all duration-200"
                >
                  Update Portfolio
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Upcoming Events */}
          <motion.div variants={itemVariants}>
            <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Upcoming Events</h2>
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-blue-900">Hackathon 2024</span>
                    <span className="text-xs text-blue-600">In 2 days</span>
                  </div>
                  <p className="text-sm text-blue-700 mt-1">Showcase your skills</p>
                </div>
                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-green-900">React Workshop</span>
                    <span className="text-xs text-green-600">In 5 days</span>
                  </div>
                  <p className="text-sm text-green-700 mt-1">Advanced React patterns</p>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-purple-900">Career Fair</span>
                    <span className="text-xs text-purple-600">Next week</span>
                  </div>
                  <p className="text-sm text-purple-700 mt-1">Network with employers</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}
