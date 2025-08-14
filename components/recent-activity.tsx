"use client"

import type { Attendance, Student } from "@/types/database"
import { Clock, User, LogIn, LogOut } from "lucide-react"

interface RecentActivityProps {
  activities: (Attendance & { student: Pick<Student, "name" | "lrn" | "section"> })[]
}

export default function RecentActivity({ activities }: RecentActivityProps) {
  const formatTimeAgo = (timestamp: string) => {
    const now = new Date()
    const activityTime = new Date(timestamp)
    const diffInMinutes = Math.floor((now.getTime() - activityTime.getTime()) / (1000 * 60))

    if (diffInMinutes < 1) return "Just now"
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`
    return activityTime.toLocaleDateString()
  }

  const getActivityIcon = (activity: Attendance) => {
    if (activity.time_out) {
      return <LogOut className="w-4 h-4 text-red-500" />
    }
    return <LogIn className="w-4 h-4 text-green-500" />
  }

  const getActivityText = (activity: Attendance) => {
    if (activity.time_out) {
      return "scanned out"
    }
    return "scanned in"
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
        <Clock className="w-5 h-5 text-gray-400" />
      </div>

      <div className="space-y-4">
        {activities.length > 0 ? (
          activities.map((activity) => (
            <div key={activity.id} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50">
              <div className="flex-shrink-0">{getActivityIcon(activity)}</div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <User className="w-3 h-3 text-gray-400" />
                  <span className="font-medium text-gray-900">{activity.student.name}</span>
                </div>
                <p className="text-sm text-gray-600">
                  {getActivityText(activity)} • {activity.student.section}
                </p>
                <p className="text-xs text-gray-500">LRN: {activity.student.lrn}</p>
              </div>

              <div className="flex-shrink-0 text-right">
                <p className="text-sm font-medium text-gray-900">
                  {new Date(activity.time_out || activity.time_in || activity.created_at).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
                <p className="text-xs text-gray-500">{formatTimeAgo(activity.created_at)}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Clock className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p>No recent activity</p>
          </div>
        )}
      </div>
    </div>
  )
}
