"use client"

import type { Student } from "@/types/database"
import { CheckCircle, XCircle, AlertCircle, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"

interface AttendanceTableProps {
  data: Array<{
    student: Student
    status: "present" | "absent" | "late"
    timeIn: string | null
    timeOut: string | null
    attendanceRecord?: any
  }>
}

export default function AttendanceTable({ data }: AttendanceTableProps) {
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

  const getStatusBadge = (status: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"

    switch (status) {
      case "present":
        return `${baseClasses} bg-green-100 text-green-800`
      case "late":
        return `${baseClasses} bg-orange-100 text-orange-800`
      case "absent":
        return `${baseClasses} bg-red-100 text-red-800`
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`
    }
  }

  const formatTime = (timeString: string | null) => {
    if (!timeString) return "—"
    return new Date(timeString).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const handleManualAttendance = async (studentId: number, action: "mark-present" | "mark-absent") => {
    try {
      const response = await fetch("/api/attendance/manual", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          studentId,
          action,
          date: new Date().toISOString().split("T")[0],
        }),
      })

      if (response.ok) {
        window.location.reload()
      } else {
        alert("Failed to update attendance")
      }
    } catch (error) {
      console.error("Error updating attendance:", error)
      alert("Error updating attendance")
    }
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-3 px-4 font-medium text-gray-900">Student</th>
            <th className="text-left py-3 px-4 font-medium text-gray-900">Section</th>
            <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
            <th className="text-left py-3 px-4 font-medium text-gray-900">Time In</th>
            <th className="text-left py-3 px-4 font-medium text-gray-900">Time Out</th>
            <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.student.id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="py-3 px-4">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(item.status)}
                  <div>
                    <div className="font-medium text-gray-900">{item.student.name}</div>
                    <div className="text-sm text-gray-500">LRN: {item.student.lrn}</div>
                  </div>
                </div>
              </td>
              <td className="py-3 px-4 text-gray-600">{item.student.section}</td>
              <td className="py-3 px-4">
                <span className={getStatusBadge(item.status)}>
                  {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                </span>
              </td>
              <td className="py-3 px-4 text-gray-600">
                <div className="flex items-center space-x-1">
                  <Clock className="w-3 h-3 text-gray-400" />
                  <span>{formatTime(item.timeIn)}</span>
                </div>
              </td>
              <td className="py-3 px-4 text-gray-600">
                <div className="flex items-center space-x-1">
                  <Clock className="w-3 h-3 text-gray-400" />
                  <span>{formatTime(item.timeOut)}</span>
                </div>
              </td>
              <td className="py-3 px-4">
                <div className="flex space-x-2">
                  {item.status === "absent" ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleManualAttendance(item.student.id, "mark-present")}
                      className="text-green-600 hover:text-green-700"
                    >
                      Mark Present
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleManualAttendance(item.student.id, "mark-absent")}
                      className="text-red-600 hover:text-red-700"
                    >
                      Mark Absent
                    </Button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {data.length === 0 && (
        <div className="text-center py-8 text-gray-500">No students found matching your criteria.</div>
      )}
    </div>
  )
}
