'use client'

import { useState, useRef, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  FaHeart,
  FaPaperPlane,
  FaLeaf,
  FaBook,
  FaWalking,
  FaMusic,
  FaMoon,
  FaBolt,
  FaSpinner,
  FaChartLine,
  FaComments,
  FaBars,
  FaTimes,
  FaCalendarAlt,
  FaSmile,
  FaMeh,
  FaFrown,
  FaClock,
  FaSpa,
  FaBrain,
  FaCheckCircle,
  FaTrophy,
  FaFire,
  FaWind,
  FaHourglassHalf,
  FaHeartbeat,
  FaRunning,
  FaBed,
  FaAppleAlt,
  FaWater,
  FaDumbbell,
  FaUserCircle,
  FaChartPie,
  FaLightbulb,
  FaStar,
  FaBalanceScale,
  FaArrowUp,
  FaArrowDown
} from 'react-icons/fa'

// TypeScript interfaces from actual agent response
interface CopingAction {
  title: string
  description: string
  icon: string
}

interface WellnessResponse {
  empathetic_response: string
  stress_level: 'low' | 'medium' | 'high'
  coping_actions: CopingAction[]
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  stressLevel?: 'low' | 'medium' | 'high'
  copingActions?: CopingAction[]
  timestamp: Date
}

interface WellnessEntry {
  date: string
  stressLevel: 'low' | 'medium' | 'high'
  message: string
}

interface UsageSession {
  date: string
  duration: number // in seconds
  checkIns: number
}

interface DetoxActivity {
  id: string
  title: string
  description: string
  duration: string
  icon: string
  category: 'breathing' | 'mindfulness' | 'movement' | 'rest'
}

interface FitnessData {
  date: string
  steps: number
  heartRate: number
  sleep: number // in hours
  calories: number
  water: number // in glasses
  activeMinutes: number
}

interface HealthMetrics {
  physicalScore: number
  mentalScore: number
  overallScore: number
  trend: 'improving' | 'stable' | 'declining'
}

interface PersonaTraits {
  activityLevel: 'sedentary' | 'moderate' | 'active' | 'very-active'
  stressResilience: 'low' | 'medium' | 'high'
  sleepQuality: 'poor' | 'fair' | 'good' | 'excellent'
  hydrationHabit: 'needs-improvement' | 'good' | 'excellent'
  emotionalPattern: string
  recommendations: string[]
}

const AGENT_ID = '698582d9a051b79c1135a08e'
const STORAGE_KEY = 'mindfulme_wellness_data'
const USAGE_KEY = 'mindfulme_usage_data'
const SESSION_KEY = 'mindfulme_session_start'
const FITNESS_KEY = 'mindfulme_fitness_data'

// Icon mapping for coping actions
const getActionIcon = (iconName: string) => {
  const iconMap: Record<string, JSX.Element> = {
    journal: <FaBook className="w-6 h-6" />,
    walk: <FaWalking className="w-6 h-6" />,
    music: <FaMusic className="w-6 h-6" />,
    sleep: <FaMoon className="w-6 h-6" />,
    energy: <FaBolt className="w-6 h-6" />,
    nature: <FaLeaf className="w-6 h-6" />,
  }
  return iconMap[iconName] || <FaLeaf className="w-6 h-6" />
}

// Stress level badge component
function StressLevelBadge({ level }: { level: 'low' | 'medium' | 'high' }) {
  const styles = {
    low: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    medium: 'bg-amber-100 text-amber-700 border-amber-200',
    high: 'bg-rose-100 text-rose-700 border-rose-200',
  }

  const labels = {
    low: 'Low Stress',
    medium: 'Moderate Stress',
    high: 'High Stress',
  }

  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${styles[level]}`}>
      <div className="w-1.5 h-1.5 rounded-full bg-current" />
      {labels[level]}
    </div>
  )
}

// Coping action card component
function CopingActionCard({ action }: { action: CopingAction }) {
  return (
    <Card className="bg-white/60 backdrop-blur-sm border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex gap-3">
          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-teal-100 to-emerald-100 flex items-center justify-center text-teal-600">
            {getActionIcon(action.icon)}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-slate-800 mb-1 text-sm">{action.title}</h4>
            <p className="text-xs text-slate-600 leading-relaxed">{action.description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Dashboard component
function Dashboard({ wellnessData }: { wellnessData: WellnessEntry[] }) {
  const last7Days = wellnessData.slice(-7)
  const stressCounts = {
    low: wellnessData.filter(e => e.stressLevel === 'low').length,
    medium: wellnessData.filter(e => e.stressLevel === 'medium').length,
    high: wellnessData.filter(e => e.stressLevel === 'high').length,
  }
  const totalEntries = wellnessData.length

  const getStressIcon = (level: 'low' | 'medium' | 'high') => {
    if (level === 'low') return <FaSmile className="w-6 h-6" />
    if (level === 'medium') return <FaMeh className="w-6 h-6" />
    return <FaFrown className="w-6 h-6" />
  }

  const getStressColor = (level: 'low' | 'medium' | 'high') => {
    if (level === 'low') return 'from-emerald-400 to-emerald-500'
    if (level === 'medium') return 'from-amber-400 to-amber-500'
    return 'from-rose-400 to-rose-500'
  }

  return (
    <div className="px-6 py-6 space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-slate-800">Your Wellness Journey</h2>
        <p className="text-slate-600">Track your mental health progress over time</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">Total Check-ins</p>
                <p className="text-3xl font-bold text-slate-800">{totalEntries}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-100 to-emerald-100 flex items-center justify-center">
                <FaCalendarAlt className="w-6 h-6 text-teal-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">Low Stress Days</p>
                <p className="text-3xl font-bold text-emerald-600">{stressCounts.low}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center text-emerald-600">
                <FaSmile className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">Needs Attention</p>
                <p className="text-3xl font-bold text-rose-600">{stressCounts.high}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-rose-100 to-rose-200 flex items-center justify-center text-rose-600">
                <FaFrown className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stress Level Distribution */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-800">Stress Level Distribution</CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <div className="space-y-4">
            {(['low', 'medium', 'high'] as const).map((level) => {
              const count = stressCounts[level]
              const percentage = totalEntries > 0 ? (count / totalEntries) * 100 : 0
              const labels = { low: 'Low Stress', medium: 'Moderate Stress', high: 'High Stress' }
              const colors = {
                low: 'bg-emerald-500',
                medium: 'bg-amber-500',
                high: 'bg-rose-500'
              }

              return (
                <div key={level} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-700 font-medium">{labels[level]}</span>
                    <span className="text-slate-600">{count} ({percentage.toFixed(0)}%)</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${colors[level]} transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recent Check-ins */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-800">Recent Check-ins</CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          {last7Days.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <p className="text-sm">No check-ins yet. Start your wellness journey today!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {last7Days.reverse().map((entry, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                  <div className={`flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br ${getStressColor(entry.stressLevel)} flex items-center justify-center text-white`}>
                    {getStressIcon(entry.stressLevel)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-xs font-medium text-slate-800">
                        {new Date(entry.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </p>
                      <StressLevelBadge level={entry.stressLevel} />
                    </div>
                    <p className="text-sm text-slate-600 line-clamp-2">{entry.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// Digital Wellbeing component
function DigitalWellbeing({
  usageData,
  wellnessData
}: {
  usageData: UsageSession[]
  wellnessData: WellnessEntry[]
}) {
  const totalSessions = usageData.length
  const totalMinutes = Math.floor(usageData.reduce((acc, s) => acc + s.duration, 0) / 60)
  const totalCheckIns = usageData.reduce((acc, s) => acc + s.checkIns, 0)

  const avgSessionMinutes = totalSessions > 0 ? Math.floor(totalMinutes / totalSessions) : 0

  // Calculate recovery metrics
  const recentEntries = wellnessData.slice(-10)
  const lowStressCount = recentEntries.filter(e => e.stressLevel === 'low').length
  const recoveryRate = recentEntries.length > 0 ? Math.floor((lowStressCount / recentEntries.length) * 100) : 0

  // Last 7 days usage
  const last7Days = usageData.slice(-7)
  const dailyAvgMinutes = last7Days.length > 0
    ? Math.floor(last7Days.reduce((acc, s) => acc + s.duration, 0) / 60 / 7)
    : 0

  return (
    <div className="px-6 py-6 space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-slate-800">Digital Wellbeing</h2>
        <p className="text-slate-600">Track your app usage and recovery progress</p>
      </div>

      {/* Usage Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">Total Time</p>
                <p className="text-3xl font-bold text-slate-800">{totalMinutes}</p>
                <p className="text-xs text-slate-500 mt-1">minutes</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center">
                <FaClock className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">Sessions</p>
                <p className="text-3xl font-bold text-slate-800">{totalSessions}</p>
                <p className="text-xs text-slate-500 mt-1">total</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                <FaCalendarAlt className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">Daily Average</p>
                <p className="text-3xl font-bold text-slate-800">{dailyAvgMinutes}</p>
                <p className="text-xs text-slate-500 mt-1">min/day</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-100 to-teal-200 flex items-center justify-center">
                <FaHourglassHalf className="w-6 h-6 text-teal-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">Check-ins</p>
                <p className="text-3xl font-bold text-slate-800">{totalCheckIns}</p>
                <p className="text-xs text-slate-500 mt-1">completed</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center">
                <FaCheckCircle className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recovery Progress */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-800">Recovery Progress</CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-500 flex items-center justify-center text-white">
                  <FaTrophy className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Recovery Rate</p>
                  <p className="text-xs text-slate-500">Based on last 10 check-ins</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-emerald-600">{recoveryRate}%</p>
                <p className="text-xs text-slate-500">low stress</p>
              </div>
            </div>

            <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-500"
                style={{ width: `${recoveryRate}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-3 pt-4">
              <div className="text-center p-3 rounded-lg bg-gradient-to-br from-emerald-50 to-emerald-100">
                <FaSmile className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <p className="text-xs font-medium text-slate-700">Feeling Better</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-gradient-to-br from-teal-50 to-teal-100">
                <FaFire className="w-8 h-8 text-teal-600 mx-auto mb-2" />
                <p className="text-xs font-medium text-slate-700">Stay Consistent</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100">
                <FaBrain className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <p className="text-xs font-medium text-slate-700">Mind Clarity</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Activity */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-800">Weekly Activity</CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          {last7Days.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <p className="text-sm">Start using MindfulMe to track your weekly progress</p>
            </div>
          ) : (
            <div className="space-y-3">
              {last7Days.reverse().map((session, idx) => {
                const minutes = Math.floor(session.duration / 60)
                const date = new Date(session.date)
                return (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center text-white">
                        <FaHeart className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-800">
                          {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        </p>
                        <p className="text-xs text-slate-500">{session.checkIns} check-in{session.checkIns !== 1 ? 's' : ''}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-teal-600">{minutes} min</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// Fitness Tracking component
function FitnessTracking({ fitnessData }: { fitnessData: FitnessData[] }) {
  const todayData = fitnessData.length > 0 ? fitnessData[fitnessData.length - 1] : null
  const last7Days = fitnessData.slice(-7)

  const avgSteps = last7Days.length > 0
    ? Math.floor(last7Days.reduce((acc, d) => acc + d.steps, 0) / last7Days.length)
    : 0

  const avgHeartRate = last7Days.length > 0
    ? Math.floor(last7Days.reduce((acc, d) => acc + d.heartRate, 0) / last7Days.length)
    : 0

  const avgSleep = last7Days.length > 0
    ? (last7Days.reduce((acc, d) => acc + d.sleep, 0) / last7Days.length).toFixed(1)
    : '0.0'

  const stepsGoal = 10000
  const stepsProgress = todayData ? Math.min((todayData.steps / stepsGoal) * 100, 100) : 0

  const waterGoal = 8
  const waterProgress = todayData ? Math.min((todayData.water / waterGoal) * 100, 100) : 0

  return (
    <div className="px-6 py-6 space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-slate-800">Fitness Tracking</h2>
        <p className="text-slate-600">Monitor your physical activity and health metrics</p>
      </div>

      {/* Today's Overview */}
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white flex-shrink-0">
              <FaHeartbeat className="w-6 h-6" />
            </div>
            <div className="space-y-2 flex-1">
              <h3 className="font-semibold text-slate-800">Today's Activity</h3>
              <p className="text-sm text-slate-600">
                {todayData ? 'Keep up the great work! Here\'s your activity summary for today.' : 'Start tracking your fitness journey today!'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">Steps Today</p>
                <p className="text-3xl font-bold text-slate-800">{todayData?.steps.toLocaleString() || 0}</p>
                <p className="text-xs text-slate-500 mt-1">Goal: {stepsGoal.toLocaleString()}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center">
                <FaRunning className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="mt-3 w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-green-400 to-green-500 transition-all duration-500"
                style={{ width: `${stepsProgress}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">Heart Rate</p>
                <p className="text-3xl font-bold text-slate-800">{todayData?.heartRate || 0}</p>
                <p className="text-xs text-slate-500 mt-1">bpm</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-100 to-red-200 flex items-center justify-center">
                <FaHeartbeat className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">Sleep</p>
                <p className="text-3xl font-bold text-slate-800">{todayData?.sleep.toFixed(1) || '0.0'}</p>
                <p className="text-xs text-slate-500 mt-1">hours</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-100 to-indigo-200 flex items-center justify-center">
                <FaBed className="w-6 h-6 text-indigo-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">Calories</p>
                <p className="text-3xl font-bold text-slate-800">{todayData?.calories.toLocaleString() || 0}</p>
                <p className="text-xs text-slate-500 mt-1">kcal</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center">
                <FaAppleAlt className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-800">Hydration</CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white">
                  <FaWater className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Water Intake</p>
                  <p className="text-xs text-slate-500">{todayData?.water || 0} / {waterGoal} glasses</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-cyan-600">{Math.floor(waterProgress)}%</p>
              </div>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-500"
                style={{ width: `${waterProgress}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-800">Active Minutes</CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-purple-500 flex items-center justify-center text-white">
                  <FaDumbbell className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Exercise Time</p>
                  <p className="text-xs text-slate-500">Today's workout</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-purple-600">{todayData?.activeMinutes || 0}</p>
                <p className="text-xs text-slate-500">minutes</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Averages */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-800">7-Day Averages</CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
              <FaRunning className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-xs text-slate-500">Avg Steps</p>
                <p className="text-lg font-bold text-slate-800">{avgSteps.toLocaleString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
              <FaHeartbeat className="w-8 h-8 text-red-600" />
              <div>
                <p className="text-xs text-slate-500">Avg Heart Rate</p>
                <p className="text-lg font-bold text-slate-800">{avgHeartRate} bpm</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
              <FaBed className="w-8 h-8 text-indigo-600" />
              <div>
                <p className="text-xs text-slate-500">Avg Sleep</p>
                <p className="text-lg font-bold text-slate-800">{avgSleep} hrs</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Health Analysis component
function HealthAnalysis({
  wellnessData,
  fitnessData
}: {
  wellnessData: WellnessEntry[]
  fitnessData: FitnessData[]
}) {
  // Calculate health metrics
  const calculateHealthMetrics = (): HealthMetrics => {
    const recentWellness = wellnessData.slice(-7)
    const recentFitness = fitnessData.slice(-7)

    // Mental score (0-100)
    const lowStressCount = recentWellness.filter(e => e.stressLevel === 'low').length
    const mediumStressCount = recentWellness.filter(e => e.stressLevel === 'medium').length
    const highStressCount = recentWellness.filter(e => e.stressLevel === 'high').length
    const mentalScore = recentWellness.length > 0
      ? Math.floor(((lowStressCount * 100 + mediumStressCount * 60 + highStressCount * 20) / recentWellness.length))
      : 50

    // Physical score (0-100)
    const avgSteps = recentFitness.reduce((acc, d) => acc + d.steps, 0) / (recentFitness.length || 1)
    const avgSleep = recentFitness.reduce((acc, d) => acc + d.sleep, 0) / (recentFitness.length || 1)
    const avgWater = recentFitness.reduce((acc, d) => acc + d.water, 0) / (recentFitness.length || 1)

    const stepsScore = Math.min((avgSteps / 10000) * 100, 100)
    const sleepScore = Math.min((avgSleep / 8) * 100, 100)
    const waterScore = Math.min((avgWater / 8) * 100, 100)
    const physicalScore = recentFitness.length > 0
      ? Math.floor((stepsScore + sleepScore + waterScore) / 3)
      : 50

    // Overall score
    const overallScore = Math.floor((mentalScore + physicalScore) / 2)

    // Trend analysis
    const olderWellness = wellnessData.slice(-14, -7)
    const olderFitness = fitnessData.slice(-14, -7)

    const olderMentalScore = olderWellness.length > 0
      ? Math.floor(((olderWellness.filter(e => e.stressLevel === 'low').length * 100 +
          olderWellness.filter(e => e.stressLevel === 'medium').length * 60 +
          olderWellness.filter(e => e.stressLevel === 'high').length * 20) / olderWellness.length))
      : mentalScore

    const trend = overallScore > olderMentalScore + 5 ? 'improving' :
                  overallScore < olderMentalScore - 5 ? 'declining' : 'stable'

    return { physicalScore, mentalScore, overallScore, trend }
  }

  const metrics = calculateHealthMetrics()

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'from-emerald-400 to-emerald-500'
    if (score >= 50) return 'from-amber-400 to-amber-500'
    return 'from-rose-400 to-rose-500'
  }

  const getScoreLabel = (score: number) => {
    if (score >= 75) return 'Excellent'
    if (score >= 50) return 'Good'
    return 'Needs Attention'
  }

  const getTrendIcon = (trend: 'improving' | 'stable' | 'declining') => {
    if (trend === 'improving') return <FaArrowUp className="w-5 h-5 text-emerald-600" />
    if (trend === 'declining') return <FaArrowDown className="w-5 h-5 text-rose-600" />
    return <FaBalanceScale className="w-5 h-5 text-amber-600" />
  }

  const getTrendColor = (trend: 'improving' | 'stable' | 'declining') => {
    if (trend === 'improving') return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    if (trend === 'declining') return 'bg-rose-50 text-rose-700 border-rose-200'
    return 'bg-amber-50 text-amber-700 border-amber-200'
  }

  return (
    <div className="px-6 py-6 space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-slate-800">Health Analysis</h2>
        <p className="text-slate-600">Comprehensive view of your physical and mental wellbeing</p>
      </div>

      {/* Overall Health Score */}
      <Card className="bg-gradient-to-br from-teal-50 to-emerald-50 border-teal-200 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center text-white shadow-lg">
                <div className="text-center">
                  <p className="text-2xl font-bold">{metrics.overallScore}</p>
                  <p className="text-xs">Score</p>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-800">Overall Health Score</h3>
                <p className="text-sm text-slate-600">{getScoreLabel(metrics.overallScore)}</p>
              </div>
            </div>
            <div className={`px-4 py-2 rounded-full border ${getTrendColor(metrics.trend)} flex items-center gap-2`}>
              {getTrendIcon(metrics.trend)}
              <span className="text-sm font-medium capitalize">{metrics.trend}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Physical vs Mental Health */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <FaHeartbeat className="w-5 h-5 text-red-600" />
              Physical Health
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-4xl font-bold text-slate-800">{metrics.physicalScore}</p>
                <p className="text-sm text-slate-600 mt-1">{getScoreLabel(metrics.physicalScore)}</p>
              </div>
              <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${getScoreColor(metrics.physicalScore)} transition-all duration-500`}
                  style={{ width: `${metrics.physicalScore}%` }}
                />
              </div>
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 flex items-center gap-1">
                    <FaRunning className="w-3 h-3" /> Activity
                  </span>
                  <span className="font-medium text-slate-700">Based on steps & exercise</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 flex items-center gap-1">
                    <FaBed className="w-3 h-3" /> Sleep
                  </span>
                  <span className="font-medium text-slate-700">Sleep quality tracking</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 flex items-center gap-1">
                    <FaWater className="w-3 h-3" /> Hydration
                  </span>
                  <span className="font-medium text-slate-700">Water intake goals</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <FaBrain className="w-5 h-5 text-purple-600" />
              Mental Health
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-4xl font-bold text-slate-800">{metrics.mentalScore}</p>
                <p className="text-sm text-slate-600 mt-1">{getScoreLabel(metrics.mentalScore)}</p>
              </div>
              <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${getScoreColor(metrics.mentalScore)} transition-all duration-500`}
                  style={{ width: `${metrics.mentalScore}%` }}
                />
              </div>
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 flex items-center gap-1">
                    <FaSmile className="w-3 h-3" /> Stress Levels
                  </span>
                  <span className="font-medium text-slate-700">Daily mood tracking</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 flex items-center gap-1">
                    <FaComments className="w-3 h-3" /> Check-ins
                  </span>
                  <span className="font-medium text-slate-700">Regular wellness chats</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 flex items-center gap-1">
                    <FaSpa className="w-3 h-3" /> Recovery
                  </span>
                  <span className="font-medium text-slate-700">Stress management</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Insights & Recommendations */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <FaLightbulb className="w-5 h-5 text-amber-600" />
            Personalized Insights
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <div className="space-y-3">
            {metrics.physicalScore < 50 && (
              <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-50 border border-blue-200">
                <FaRunning className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-slate-800">Increase Physical Activity</p>
                  <p className="text-xs text-slate-600 mt-1">Try to reach 10,000 steps daily and maintain regular exercise routine</p>
                </div>
              </div>
            )}
            {metrics.mentalScore < 50 && (
              <div className="flex items-start gap-3 p-3 rounded-xl bg-purple-50 border border-purple-200">
                <FaBrain className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-slate-800">Focus on Mental Wellbeing</p>
                  <p className="text-xs text-slate-600 mt-1">Consider mindfulness exercises and regular wellness check-ins</p>
                </div>
              </div>
            )}
            {metrics.trend === 'improving' && (
              <div className="flex items-start gap-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <FaStar className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-slate-800">Great Progress!</p>
                  <p className="text-xs text-slate-600 mt-1">Your health metrics are improving. Keep up the excellent work!</p>
                </div>
              </div>
            )}
            {metrics.physicalScore >= 75 && metrics.mentalScore >= 75 && (
              <div className="flex items-start gap-3 p-3 rounded-xl bg-gradient-to-br from-teal-50 to-emerald-50 border border-teal-200">
                <FaTrophy className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-slate-800">Outstanding Balance!</p>
                  <p className="text-xs text-slate-600 mt-1">You're maintaining excellent physical and mental health. Continue your healthy habits!</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Mind-Body Connection */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <FaBalanceScale className="w-5 h-5 text-teal-600" />
            Mind-Body Connection
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <p className="text-sm text-slate-600 mb-4">
            Your physical and mental health are interconnected. Regular exercise can reduce stress,
            while good mental health can motivate better physical habits.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="text-center p-4 rounded-xl bg-gradient-to-br from-teal-50 to-teal-100">
              <FaDumbbell className="w-8 h-8 text-teal-600 mx-auto mb-2" />
              <p className="text-xs font-medium text-slate-700">Exercise releases endorphins</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-gradient-to-br from-purple-50 to-purple-100">
              <FaBrain className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <p className="text-xs font-medium text-slate-700">Mindfulness improves focus</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100">
              <FaBed className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <p className="text-xs font-medium text-slate-700">Sleep aids recovery</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Detox component
function Detox() {
  const detoxActivities: DetoxActivity[] = [
    {
      id: '1',
      title: 'Deep Breathing',
      description: 'Practice 4-7-8 breathing technique to calm your nervous system and reduce stress',
      duration: '5 min',
      icon: 'breathing',
      category: 'breathing'
    },
    {
      id: '2',
      title: 'Body Scan Meditation',
      description: 'Progressive relaxation from head to toe, releasing tension and promoting awareness',
      duration: '10 min',
      icon: 'mindfulness',
      category: 'mindfulness'
    },
    {
      id: '3',
      title: 'Mindful Walking',
      description: 'Take a slow walk focusing on each step, your breath, and the environment around you',
      duration: '15 min',
      icon: 'movement',
      category: 'movement'
    },
    {
      id: '4',
      title: 'Digital Sunset',
      description: 'Screen-free evening routine 1 hour before bed for better sleep quality',
      duration: '60 min',
      icon: 'rest',
      category: 'rest'
    },
    {
      id: '5',
      title: 'Grounding Exercise',
      description: '5-4-3-2-1 technique: Name 5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste',
      duration: '3 min',
      icon: 'mindfulness',
      category: 'mindfulness'
    },
    {
      id: '6',
      title: 'Gentle Stretching',
      description: 'Release physical tension with simple neck, shoulder, and back stretches',
      duration: '8 min',
      icon: 'movement',
      category: 'movement'
    }
  ]

  const getActivityIcon = (category: string) => {
    const icons = {
      breathing: <FaWind className="w-6 h-6" />,
      mindfulness: <FaBrain className="w-6 h-6" />,
      movement: <FaWalking className="w-6 h-6" />,
      rest: <FaMoon className="w-6 h-6" />
    }
    return icons[category as keyof typeof icons] || <FaSpa className="w-6 h-6" />
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      breathing: 'from-cyan-100 to-cyan-200 text-cyan-600',
      mindfulness: 'from-purple-100 to-purple-200 text-purple-600',
      movement: 'from-orange-100 to-orange-200 text-orange-600',
      rest: 'from-indigo-100 to-indigo-200 text-indigo-600'
    }
    return colors[category as keyof typeof colors] || 'from-teal-100 to-teal-200 text-teal-600'
  }

  return (
    <div className="px-6 py-6 space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-slate-800">Digital Detox</h2>
        <p className="text-slate-600">Mindfulness exercises to help you disconnect and recharge</p>
      </div>

      {/* Detox Tips Card */}
      <Card className="bg-gradient-to-br from-teal-50 to-emerald-50 border-teal-200 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center text-white flex-shrink-0">
              <FaSpa className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-slate-800">Take a Mindful Break</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Regular digital detox sessions can reduce stress, improve focus, and enhance overall wellbeing.
                Try incorporating these activities into your daily routine.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Activity Categories */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {['breathing', 'mindfulness', 'movement', 'rest'].map((category) => (
          <div key={category} className="text-center p-4 rounded-xl bg-white/80 backdrop-blur-sm border border-slate-200 shadow-sm">
            <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${getCategoryColor(category)} flex items-center justify-center mx-auto mb-2`}>
              {getActivityIcon(category)}
            </div>
            <p className="text-xs font-medium text-slate-700 capitalize">{category}</p>
          </div>
        ))}
      </div>

      {/* Detox Activities */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-800">Recommended Activities</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {detoxActivities.map((activity) => (
            <Card key={activity.id} className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm hover:shadow-md transition-all">
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${getCategoryColor(activity.category)} flex items-center justify-center flex-shrink-0`}>
                    {getActivityIcon(activity.category)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold text-slate-800 text-sm">{activity.title}</h4>
                      <span className="text-xs font-medium text-teal-600 bg-teal-50 px-2 py-1 rounded-full whitespace-nowrap ml-2">
                        {activity.duration}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{activity.description}</p>
                    <Button
                      variant="ghost"
                      className="mt-3 text-xs text-teal-600 hover:text-teal-700 hover:bg-teal-50 px-0"
                    >
                      Start Activity
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

// User Persona component
function UserPersona({
  wellnessData,
  fitnessData,
  usageData
}: {
  wellnessData: WellnessEntry[]
  fitnessData: FitnessData[]
  usageData: UsageSession[]
}) {
  const calculatePersona = (): PersonaTraits => {
    // Activity level based on fitness data
    const avgSteps = fitnessData.length > 0
      ? fitnessData.reduce((acc, d) => acc + d.steps, 0) / fitnessData.length
      : 0

    const activityLevel: PersonaTraits['activityLevel'] =
      avgSteps >= 12000 ? 'very-active' :
      avgSteps >= 8000 ? 'active' :
      avgSteps >= 5000 ? 'moderate' : 'sedentary'

    // Stress resilience based on wellness data
    const lowStressCount = wellnessData.filter(e => e.stressLevel === 'low').length
    const totalEntries = wellnessData.length
    const lowStressRatio = totalEntries > 0 ? lowStressCount / totalEntries : 0

    const stressResilience: PersonaTraits['stressResilience'] =
      lowStressRatio >= 0.7 ? 'high' :
      lowStressRatio >= 0.4 ? 'medium' : 'low'

    // Sleep quality based on fitness data
    const avgSleep = fitnessData.length > 0
      ? fitnessData.reduce((acc, d) => acc + d.sleep, 0) / fitnessData.length
      : 0

    const sleepQuality: PersonaTraits['sleepQuality'] =
      avgSleep >= 7.5 ? 'excellent' :
      avgSleep >= 6.5 ? 'good' :
      avgSleep >= 5.5 ? 'fair' : 'poor'

    // Hydration habit
    const avgWater = fitnessData.length > 0
      ? fitnessData.reduce((acc, d) => acc + d.water, 0) / fitnessData.length
      : 0

    const hydrationHabit: PersonaTraits['hydrationHabit'] =
      avgWater >= 7 ? 'excellent' :
      avgWater >= 5 ? 'good' : 'needs-improvement'

    // Emotional pattern analysis
    const recentStressLevels = wellnessData.slice(-7).map(e => e.stressLevel)
    const hasHighStress = recentStressLevels.includes('high')
    const mostlyLow = recentStressLevels.filter(l => l === 'low').length >= 5

    const emotionalPattern = mostlyLow
      ? 'Generally calm and balanced'
      : hasHighStress
      ? 'Experiencing some stress, working on coping strategies'
      : 'Maintaining moderate stress levels'

    // Personalized recommendations
    const recommendations: string[] = []

    if (activityLevel === 'sedentary') {
      recommendations.push('Try to increase daily steps - start with a 10-minute walk')
    }
    if (stressResilience === 'low') {
      recommendations.push('Regular mindfulness practice can help improve stress management')
    }
    if (sleepQuality === 'poor' || sleepQuality === 'fair') {
      recommendations.push('Establish a consistent sleep schedule for better rest')
    }
    if (hydrationHabit === 'needs-improvement') {
      recommendations.push('Set reminders to drink water throughout the day')
    }
    if (activityLevel === 'very-active' && stressResilience === 'high') {
      recommendations.push('You\'re doing great! Maintain your healthy lifestyle')
    }

    return {
      activityLevel,
      stressResilience,
      sleepQuality,
      hydrationHabit,
      emotionalPattern,
      recommendations
    }
  }

  const persona = calculatePersona()

  const getActivityLevelColor = (level: string) => {
    if (level === 'very-active') return 'from-emerald-400 to-emerald-500'
    if (level === 'active') return 'from-teal-400 to-teal-500'
    if (level === 'moderate') return 'from-amber-400 to-amber-500'
    return 'from-slate-400 to-slate-500'
  }

  const getActivityLevelLabel = (level: string) => {
    return level.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
  }

  const getResilienceColor = (level: string) => {
    if (level === 'high') return 'text-emerald-600 bg-emerald-50 border-emerald-200'
    if (level === 'medium') return 'text-amber-600 bg-amber-50 border-amber-200'
    return 'text-rose-600 bg-rose-50 border-rose-200'
  }

  const getSleepQualityColor = (quality: string) => {
    if (quality === 'excellent') return 'text-emerald-600 bg-emerald-50 border-emerald-200'
    if (quality === 'good') return 'text-teal-600 bg-teal-50 border-teal-200'
    if (quality === 'fair') return 'text-amber-600 bg-amber-50 border-amber-200'
    return 'text-rose-600 bg-rose-50 border-rose-200'
  }

  return (
    <div className="px-6 py-6 space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-slate-800">Your Wellness Persona</h2>
        <p className="text-slate-600">Personalized insights based on your activity and behavior patterns</p>
      </div>

      {/* Persona Overview */}
      <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center text-white flex-shrink-0">
              <FaUserCircle className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-slate-800 mb-2">Your Wellness Profile</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{persona.emotionalPattern}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Traits */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <FaRunning className="w-5 h-5 text-green-600" />
              Activity Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <div className="space-y-4">
              <div className="text-center">
                <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br ${getActivityLevelColor(persona.activityLevel)} text-white mb-3 shadow-lg`}>
                  <FaRunning className="w-8 h-8" />
                </div>
                <p className="text-xl font-bold text-slate-800">{getActivityLevelLabel(persona.activityLevel)}</p>
                <p className="text-xs text-slate-500 mt-1">Physical activity level</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <FaBrain className="w-5 h-5 text-purple-600" />
              Stress Resilience
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            <div className="space-y-4">
              <div className="text-center">
                <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-full border ${getResilienceColor(persona.stressResilience)} mb-3`}>
                  <FaBrain className="w-5 h-5" />
                  <span className="text-lg font-bold capitalize">{persona.stressResilience}</span>
                </div>
                <p className="text-xs text-slate-500">Ability to manage stress</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Wellness Habits */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <FaChartPie className="w-5 h-5 text-teal-600" />
            Daily Wellness Habits
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-100 to-indigo-200 flex items-center justify-center">
                <FaBed className="w-6 h-6 text-indigo-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-800">Sleep Quality</p>
                <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-medium mt-1 ${getSleepQualityColor(persona.sleepQuality)}`}>
                  <span className="capitalize">{persona.sleepQuality.replace('-', ' ')}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-100 to-cyan-200 flex items-center justify-center">
                <FaWater className="w-6 h-6 text-cyan-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-800">Hydration</p>
                <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs font-medium mt-1 ${
                  persona.hydrationHabit === 'excellent' ? 'text-emerald-600 bg-emerald-50 border-emerald-200' :
                  persona.hydrationHabit === 'good' ? 'text-teal-600 bg-teal-50 border-teal-200' :
                  'text-amber-600 bg-amber-50 border-amber-200'
                }`}>
                  <span className="capitalize">{persona.hydrationHabit.replace('-', ' ')}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personalized Recommendations */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <FaLightbulb className="w-5 h-5 text-amber-600" />
            Personalized Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          {persona.recommendations.length === 0 ? (
            <div className="text-center py-8">
              <FaStar className="w-12 h-12 text-amber-500 mx-auto mb-3" />
              <p className="text-sm text-slate-600">You're doing great! Keep up your healthy lifestyle.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {persona.recommendations.map((rec, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-gradient-to-br from-teal-50 to-emerald-50 border border-teal-200">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center text-white flex-shrink-0">
                    <FaStar className="w-4 h-4" />
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed flex-1">{rec}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Wellness Journey Timeline */}
      <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <FaTrophy className="w-5 h-5 text-amber-600" />
            Your Wellness Journey
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100">
              <FaCalendarAlt className="w-10 h-10 text-blue-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-slate-800">{wellnessData.length}</p>
              <p className="text-xs text-slate-600 mt-1">Total Check-ins</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-gradient-to-br from-green-50 to-green-100">
              <FaFire className="w-10 h-10 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-slate-800">{usageData.length}</p>
              <p className="text-xs text-slate-600 mt-1">Active Sessions</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-gradient-to-br from-purple-50 to-purple-100">
              <FaHeartbeat className="w-10 h-10 text-purple-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-slate-800">{fitnessData.length}</p>
              <p className="text-xs text-slate-600 mt-1">Fitness Records</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Chat message component
function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div className={`max-w-[80%] ${isUser ? 'order-2' : 'order-1'}`}>
        {isUser ? (
          <div className="bg-gradient-to-br from-teal-500 to-emerald-500 text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm">
            <p className="text-sm leading-relaxed">{message.content}</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="bg-white/80 backdrop-blur-sm border border-slate-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
              <p className="text-sm text-slate-700 leading-relaxed">{message.content}</p>
            </div>

            {message.stressLevel && (
              <div className="flex justify-start">
                <StressLevelBadge level={message.stressLevel} />
              </div>
            )}

            {message.copingActions && message.copingActions.length > 0 && (
              <div className="space-y-2 mt-3">
                <p className="text-xs font-medium text-slate-600 px-1">Suggested Actions:</p>
                {message.copingActions.map((action, idx) => (
                  <CopingActionCard key={idx} action={action} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showWelcome, setShowWelcome] = useState(true)
  const [currentView, setCurrentView] = useState<'chat' | 'dashboard' | 'wellbeing' | 'detox' | 'fitness' | 'health-analysis' | 'persona'>('chat')
  const [wellnessData, setWellnessData] = useState<WellnessEntry[]>([])
  const [usageData, setUsageData] = useState<UsageSession[]>([])
  const [fitnessData, setFitnessData] = useState<FitnessData[]>([])
  const [sidebarExpanded, setSidebarExpanded] = useState(false)
  const [sessionStartTime, setSessionStartTime] = useState<number>(Date.now())
  const [sessionCheckIns, setSessionCheckIns] = useState<number>(0)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)

  // Load wellness data from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        setWellnessData(JSON.parse(stored))
      } catch (e) {
        console.error('Failed to load wellness data:', e)
      }
    }

    const usageStored = localStorage.getItem(USAGE_KEY)
    if (usageStored) {
      try {
        setUsageData(JSON.parse(usageStored))
      } catch (e) {
        console.error('Failed to load usage data:', e)
      }
    }

    // Load or generate fitness data
    const fitnessStored = localStorage.getItem(FITNESS_KEY)
    if (fitnessStored) {
      try {
        setFitnessData(JSON.parse(fitnessStored))
      } catch (e) {
        console.error('Failed to load fitness data:', e)
      }
    } else {
      // Generate simulated smartwatch data for the last 7 days
      const simulatedData: FitnessData[] = []
      for (let i = 6; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        simulatedData.push({
          date: date.toISOString(),
          steps: Math.floor(5000 + Math.random() * 8000),
          heartRate: Math.floor(60 + Math.random() * 30),
          sleep: 5 + Math.random() * 3.5,
          calories: Math.floor(1800 + Math.random() * 800),
          water: Math.floor(4 + Math.random() * 6),
          activeMinutes: Math.floor(20 + Math.random() * 60)
        })
      }
      setFitnessData(simulatedData)
      localStorage.setItem(FITNESS_KEY, JSON.stringify(simulatedData))
    }

    // Initialize session start time
    const sessionStart = localStorage.getItem(SESSION_KEY)
    if (sessionStart) {
      setSessionStartTime(parseInt(sessionStart))
    } else {
      const now = Date.now()
      setSessionStartTime(now)
      localStorage.setItem(SESSION_KEY, now.toString())
    }
  }, [])

  // Track session end and save usage data on unmount or visibility change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        saveSessionData()
      }
    }

    const handleBeforeUnload = () => {
      saveSessionData()
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('beforeunload', handleBeforeUnload)
      saveSessionData()
    }
  }, [sessionStartTime, sessionCheckIns, usageData])

  const saveSessionData = () => {
    const duration = Math.floor((Date.now() - sessionStartTime) / 1000)
    if (duration < 5) return // Ignore very short sessions

    const session: UsageSession = {
      date: new Date().toISOString(),
      duration,
      checkIns: sessionCheckIns,
    }

    const updated = [...usageData, session]
    setUsageData(updated)
    localStorage.setItem(USAGE_KEY, JSON.stringify(updated))
    localStorage.removeItem(SESSION_KEY)
  }

  // Save wellness data to localStorage
  const saveWellnessEntry = (stressLevel: 'low' | 'medium' | 'high', message: string) => {
    const entry: WellnessEntry = {
      date: new Date().toISOString(),
      stressLevel,
      message,
    }
    const updated = [...wellnessData, entry]
    setWellnessData(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  }

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = async (messageText?: string) => {
    const textToSend = messageText || inputMessage.trim()
    if (!textToSend || isLoading) return

    // Hide welcome message on first interaction
    setShowWelcome(false)

    // Add user message
    const userMessage: ChatMessage = {
      role: 'user',
      content: textToSend,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMessage])
    setInputMessage('')
    setIsLoading(true)

    try {
      // Call wellness coach agent
      const result = await callAIAgent(textToSend, AGENT_ID)

      if (result.success && result.response.result) {
        // Parse the wellness response from result
        const wellnessData = result.response.result as WellnessResponse

        // Add assistant message with wellness data
        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: wellnessData.empathetic_response,
          stressLevel: wellnessData.stress_level,
          copingActions: wellnessData.coping_actions,
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, assistantMessage])

        // Save to wellness tracking
        saveWellnessEntry(wellnessData.stress_level, textToSend)

        // Increment check-in counter
        setSessionCheckIns(prev => prev + 1)
      } else {
        // Handle error response
        const errorMessage: ChatMessage = {
          role: 'assistant',
          content: "I'm here to help. Could you share a bit more about how you're feeling?",
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, errorMessage])
      }
    } catch (error) {
      // Handle network error
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const startDailyCheckIn = () => {
    handleSendMessage("I'd like to do my daily wellness check-in.")
  }

  // Calculate user stats
  const totalCheckIns = wellnessData.length
  const lowStressCount = wellnessData.filter(e => e.stressLevel === 'low').length
  const recoveryRate = totalCheckIns > 0 ? Math.floor((lowStressCount / totalCheckIns) * 100) : 0
  const totalMinutes = Math.floor(usageData.reduce((acc, s) => acc + s.duration, 0) / 60)

  return (
    <div className="min-h-screen relative flex overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-teal-50 to-emerald-50 animate-gradient-shift" />
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 left-0 w-96 h-96 bg-teal-300 rounded-full mix-blend-multiply filter blur-3xl animate-blob" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-300 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000" />
        <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-cyan-300 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000" />
      </div>

      {/* Content Layer */}
      <div className="relative z-10 flex w-full">
      {/* Left Sidebar */}
      <div
        className={`${
          sidebarExpanded ? 'w-64' : 'w-20'
        } bg-white/80 backdrop-blur-md border-r border-slate-200 shadow-sm transition-all duration-300 flex flex-col`}
      >
        {/* User Profile Section */}
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center shadow-sm flex-shrink-0">
              <FaHeart className="w-6 h-6 text-white" />
            </div>
            {sidebarExpanded && (
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-slate-800 truncate">Wellness User</h2>
                <p className="text-xs text-slate-500">{totalCheckIns} check-ins</p>
              </div>
            )}
          </div>

          {sidebarExpanded && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600">Recovery Rate</span>
                <span className="font-semibold text-emerald-600">{recoveryRate}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-500"
                  style={{ width: `${recoveryRate}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-600">Time Spent</span>
                <span className="font-semibold text-teal-600">{totalMinutes} min</span>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 py-4">
          <button
            onClick={() => setCurrentView('chat')}
            className={`w-full px-4 py-3 flex items-center gap-3 transition-colors ${
              currentView === 'chat'
                ? 'bg-teal-50 text-teal-700 border-r-4 border-teal-500'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
            title="Chat"
          >
            <FaComments className="w-5 h-5 flex-shrink-0" />
            {sidebarExpanded && <span className="text-sm font-medium">Chat</span>}
          </button>

          <button
            onClick={() => setCurrentView('dashboard')}
            className={`w-full px-4 py-3 flex items-center gap-3 transition-colors ${
              currentView === 'dashboard'
                ? 'bg-teal-50 text-teal-700 border-r-4 border-teal-500'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
            title="Dashboard"
          >
            <FaChartLine className="w-5 h-5 flex-shrink-0" />
            {sidebarExpanded && <span className="text-sm font-medium">Dashboard</span>}
          </button>

          <button
            onClick={() => setCurrentView('wellbeing')}
            className={`w-full px-4 py-3 flex items-center gap-3 transition-colors ${
              currentView === 'wellbeing'
                ? 'bg-teal-50 text-teal-700 border-r-4 border-teal-500'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
            title="Digital Wellbeing"
          >
            <FaClock className="w-5 h-5 flex-shrink-0" />
            {sidebarExpanded && <span className="text-sm font-medium">Digital Wellbeing</span>}
          </button>

          <button
            onClick={() => setCurrentView('detox')}
            className={`w-full px-4 py-3 flex items-center gap-3 transition-colors ${
              currentView === 'detox'
                ? 'bg-teal-50 text-teal-700 border-r-4 border-teal-500'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
            title="Digital Detox"
          >
            <FaSpa className="w-5 h-5 flex-shrink-0" />
            {sidebarExpanded && <span className="text-sm font-medium">Digital Detox</span>}
          </button>

          <button
            onClick={() => setCurrentView('fitness')}
            className={`w-full px-4 py-3 flex items-center gap-3 transition-colors ${
              currentView === 'fitness'
                ? 'bg-teal-50 text-teal-700 border-r-4 border-teal-500'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
            title="Fitness Tracking"
          >
            <FaHeartbeat className="w-5 h-5 flex-shrink-0" />
            {sidebarExpanded && <span className="text-sm font-medium">Fitness Tracking</span>}
          </button>

          <button
            onClick={() => setCurrentView('health-analysis')}
            className={`w-full px-4 py-3 flex items-center gap-3 transition-colors ${
              currentView === 'health-analysis'
                ? 'bg-teal-50 text-teal-700 border-r-4 border-teal-500'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
            title="Health Analysis"
          >
            <FaBrain className="w-5 h-5 flex-shrink-0" />
            {sidebarExpanded && <span className="text-sm font-medium">Health Analysis</span>}
          </button>

          <button
            onClick={() => setCurrentView('persona')}
            className={`w-full px-4 py-3 flex items-center gap-3 transition-colors ${
              currentView === 'persona'
                ? 'bg-teal-50 text-teal-700 border-r-4 border-teal-500'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
            title="Your Persona"
          >
            <FaUserCircle className="w-5 h-5 flex-shrink-0" />
            {sidebarExpanded && <span className="text-sm font-medium">Your Persona</span>}
          </button>
        </nav>

        {/* Sidebar Toggle */}
        <div className="p-4 border-t border-slate-200">
          <button
            onClick={() => setSidebarExpanded(!sidebarExpanded)}
            className="w-full px-3 py-2 flex items-center justify-center gap-2 text-slate-600 hover:text-slate-800 hover:bg-slate-50 rounded-lg transition-colors"
            title={sidebarExpanded ? 'Collapse' : 'Expand'}
          >
            {sidebarExpanded ? (
              <>
                <FaTimes className="w-4 h-4" />
                <span className="text-xs font-medium">Collapse</span>
              </>
            ) : (
              <FaBars className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
          <div className="px-6 py-4">
            <div className="flex items-center gap-3">
              <div>
                <h1 className="text-xl font-semibold text-slate-800">MindfulMe</h1>
                <p className="text-xs text-slate-500">Your wellness companion</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area - Conditional Rendering */}
        {currentView === 'dashboard' ? (
          <div className="flex-1 overflow-y-auto animate-fade-in">
            <Dashboard wellnessData={wellnessData} />
          </div>
        ) : currentView === 'wellbeing' ? (
          <div className="flex-1 overflow-y-auto animate-fade-in">
            <DigitalWellbeing usageData={usageData} wellnessData={wellnessData} />
          </div>
        ) : currentView === 'detox' ? (
          <div className="flex-1 overflow-y-auto animate-fade-in">
            <Detox />
          </div>
        ) : currentView === 'fitness' ? (
          <div className="flex-1 overflow-y-auto animate-fade-in">
            <FitnessTracking fitnessData={fitnessData} />
          </div>
        ) : currentView === 'health-analysis' ? (
          <div className="flex-1 overflow-y-auto animate-fade-in">
            <HealthAnalysis wellnessData={wellnessData} fitnessData={fitnessData} />
          </div>
        ) : currentView === 'persona' ? (
          <div className="flex-1 overflow-y-auto animate-fade-in">
            <UserPersona wellnessData={wellnessData} fitnessData={fitnessData} usageData={usageData} />
          </div>
        ) : (
          <div className="flex-1 flex overflow-hidden">
            {/* Chat Area */}
            <div className="flex-1 flex flex-col">
              <div
                ref={chatContainerRef}
                className="flex-1 overflow-y-auto px-6 py-6 space-y-4"
              >
          {/* Welcome Message */}
          {showWelcome && messages.length === 0 && (
            <div className="flex justify-center items-center h-full">
              <div className="text-center max-w-md space-y-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center mx-auto shadow-lg">
                  <FaHeart className="w-8 h-8 text-white" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-semibold text-slate-800">
                    Welcome to MindfulMe
                  </h2>
                  <p className="text-slate-600 leading-relaxed">
                    Hi there! I'm here to support you. How are you feeling today?
                  </p>
                </div>
                <Button
                  onClick={startDailyCheckIn}
                  className="bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white shadow-md"
                >
                  Start Daily Check-in
                </Button>
              </div>
            </div>
          )}

          {/* Messages */}
          {messages.map((msg, idx) => (
            <ChatBubble key={idx} message={msg} />
          ))}

          {/* Loading indicator */}
          {isLoading && (
            <div className="flex justify-start mb-6">
              <div className="bg-white/80 backdrop-blur-sm border border-slate-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                <div className="flex items-center gap-2 text-slate-500">
                  <FaSpinner className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Thinking...</span>
                </div>
              </div>
            </div>
          )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="bg-white/80 backdrop-blur-md border-t border-slate-200 px-6 py-4">
                <div className="flex gap-3 items-end">
                  <div className="flex-1">
                    <Input
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Share what's on your mind..."
                      disabled={isLoading}
                      className="bg-white border-slate-300 focus:border-teal-400 focus:ring-teal-400 rounded-xl px-4 py-3 text-sm"
                    />
                  </div>
                  <Button
                    onClick={() => handleSendMessage()}
                    disabled={isLoading || !inputMessage.trim()}
                    className="bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white px-6 py-3 rounded-xl shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FaPaperPlane className="w-4 h-4" />
                  </Button>
                </div>

                {messages.length === 0 && (
                  <div className="mt-3 flex justify-center">
                    <Button
                      onClick={startDailyCheckIn}
                      variant="ghost"
                      className="text-teal-600 hover:text-teal-700 hover:bg-teal-50 text-sm"
                    >
                      Start Daily Check-in
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Dashboard Widgets Panel - Only shown in chat view */}
            <div className="w-80 bg-white/60 backdrop-blur-sm border-l border-slate-200 overflow-y-auto">
              <div className="p-4 space-y-4">
                <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <FaChartLine className="w-4 h-4 text-teal-600" />
                  Quick Stats
                </h3>

                {/* Stats Cards */}
                <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-slate-500 font-medium mb-1">Total Check-ins</p>
                        <p className="text-2xl font-bold text-slate-800">{totalCheckIns}</p>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-100 to-emerald-100 flex items-center justify-center">
                        <FaCalendarAlt className="w-5 h-5 text-teal-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-slate-500 font-medium mb-1">Low Stress Days</p>
                        <p className="text-2xl font-bold text-emerald-600">{lowStressCount}</p>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center text-emerald-600">
                        <FaSmile className="w-5 h-5" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-slate-500 font-medium">Recovery Rate</p>
                        <p className="text-lg font-bold text-emerald-600">{recoveryRate}%</p>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-500"
                          style={{ width: `${recoveryRate}%` }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Recent Check-in */}
                {wellnessData.length > 0 && (
                  <>
                    <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2 pt-2">
                      <FaCalendarAlt className="w-4 h-4 text-teal-600" />
                      Recent Activity
                    </h3>
                    <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-sm">
                      <CardContent className="p-4">
                        {wellnessData.slice(-3).reverse().map((entry, idx) => {
                          const getStressColor = (level: 'low' | 'medium' | 'high') => {
                            if (level === 'low') return 'from-emerald-400 to-emerald-500'
                            if (level === 'medium') return 'from-amber-400 to-amber-500'
                            return 'from-rose-400 to-rose-500'
                          }
                          const getStressIcon = (level: 'low' | 'medium' | 'high') => {
                            if (level === 'low') return <FaSmile className="w-4 h-4" />
                            if (level === 'medium') return <FaMeh className="w-4 h-4" />
                            return <FaFrown className="w-4 h-4" />
                          }
                          return (
                            <div key={idx} className={`flex items-start gap-2 ${idx > 0 ? 'mt-3 pt-3 border-t border-slate-100' : ''}`}>
                              <div className={`flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br ${getStressColor(entry.stressLevel)} flex items-center justify-center text-white`}>
                                {getStressIcon(entry.stressLevel)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-slate-800">
                                  {new Date(entry.date).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric'
                                  })}
                                </p>
                                <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">{entry.message}</p>
                              </div>
                            </div>
                          )
                        })}
                      </CardContent>
                    </Card>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      </div>

      <style jsx global>{`
        @keyframes gradient-shift {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        @keyframes blob {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }

        @keyframes fade-in {
          0% {
            opacity: 0;
            transform: translateY(10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-gradient-shift {
          background-size: 200% 200%;
          animation: gradient-shift 15s ease infinite;
        }

        .animate-blob {
          animation: blob 20s infinite;
        }

        .animation-delay-2000 {
          animation-delay: 2s;
        }

        .animation-delay-4000 {
          animation-delay: 4s;
        }

        .animate-fade-in {
          animation: fade-in 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  )
}
