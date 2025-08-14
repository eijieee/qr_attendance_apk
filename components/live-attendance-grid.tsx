"use client"

import type { Student } from "@/types/database"
import { CheckCircle, XCircle, AlertCircle, Clock } from "lucide-react"

interface LiveAttendanceGridProps {
  data: Array<{
    student: Student
    status: "present" | "absent" | "late"
    timeIn: string | null
    timeOut: string | null
    attendanceRecord?: any
  }>
}

export default function LiveAttendanceGrid({ data }: LiveAttendanceGridProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "present":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "late":
        return <AlertCircle className="w-4 h-4 text-orange-600" />
      case "absent":
        return <XCircle className="w-4 h-4 text-red-600" />
      default:
        return <XCircle className="w-4 h-4 text-gray-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "present":
        return "border-l-green-500 bg-green-50"
      case "late":
        return "border-l-orange-500 bg-orange-50"
      case "absent":
        return "border-l-red-500 bg-red-50"
      default:
        return "border-l-gray-300 bg-gray-50"
    }
  }

  const formatTime = (timeString: string | null) => {
    if (!timeString) return "—"
    return new Date(timeString).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {data.map((item) => (
        <div
          key={item.student.id}
          className={`border-l-4 bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow ${getStatusColor(
            item.status,
          )}`}
        >
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-gray-900 truncate">{item.student.name}</h4>
              <p className="text-sm text-gray-600">LRN: {item.student.lrn}</p>
              <p className="text-sm text-gray-600">{item.student.section}</p>
            </div>
            <div className="flex-shrink-0 ml-2">{getStatusIcon(item.status)}</div>
          </div>

          <div className="space-y-1 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Time In:</span>
              <div className="flex items-center space-x-1">
                <Clock className="w-3 h-3 text-gray-400" />
                <span className="font-mono text-gray-900">{formatTime(item.timeIn)}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Time Out:</span>
              <div className="flex items-center space-x-1">
                <Clock className="w-3 h-3 text-gray-400" />
                <span className="font-mono text-gray-900">{formatTime(item.timeOut)}</span>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2 border-t border-gray-200">
            <span
              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                item.status === "present"
                  ? "bg-green-100 text-green-800"
                  : item.status === "late"
                    ? "bg-orange-100 text-orange-800"
                    : "bg-red-100 text-red-800"
              }`}
            >
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </span>
          </div>
        </div>
      ))}

      {data.length === 0 && (
        <div className="col-span-full text-center py-8 text-gray-500">No students found matching your criteria.</div>
      )}
    </div>
  )
}
