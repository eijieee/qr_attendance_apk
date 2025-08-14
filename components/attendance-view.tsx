"use client"

import type { Attendance, Student } from "@/types/database"
import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, Download, Search } from "lucide-react"
import AttendanceStats from "./attendance-stats"
import AttendanceTable from "./attendance-table"

interface AttendanceViewProps {
  attendanceRecords: (Attendance & { student: Student })[]
  allStudents: Student[]
}

export default function AttendanceView({ attendanceRecords, allStudents }: AttendanceViewProps) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])
  const [searchTerm, setSearchTerm] = useState("")
  const [sectionFilter, setSectionFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  // Get unique sections
  const sections = useMemo(() => {
    const sectionSet = new Set(allStudents.map((student) => student.section))
    return Array.from(sectionSet).sort()
  }, [allStudents])

  // Process attendance data
  const attendanceData = useMemo(() => {
    const presentStudentIds = new Set(attendanceRecords.map((record) => record.student_id))

    return allStudents.map((student) => {
      const attendanceRecord = attendanceRecords.find((record) => record.student_id === student.id)

      let status: "present" | "absent" | "late" = "absent"
      let timeIn: string | null = null
      let timeOut: string | null = null

      if (attendanceRecord) {
        status = "present"
        timeIn = attendanceRecord.time_in
        timeOut = attendanceRecord.time_out

        // Check if late (after 8:00 AM)
        if (timeIn) {
          const timeInDate = new Date(timeIn)
          const cutoffTime = new Date(timeInDate)
          cutoffTime.setHours(8, 0, 0, 0) // 8:00 AM

          if (timeInDate > cutoffTime) {
            status = "late"
          }
        }
      }

      return {
        student,
        status,
        timeIn,
        timeOut,
        attendanceRecord,
      }
    })
  }, [attendanceRecords, allStudents])

  // Filter data
  const filteredData = useMemo(() => {
    return attendanceData.filter((item) => {
      const matchesSearch =
        item.student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.student.lrn.includes(searchTerm) ||
        item.student.section.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesSection = sectionFilter === "all" || item.student.section === sectionFilter
      const matchesStatus = statusFilter === "all" || item.status === statusFilter

      return matchesSearch && matchesSection && matchesStatus
    })
  }, [attendanceData, searchTerm, sectionFilter, statusFilter])

  // Calculate stats
  const stats = useMemo(() => {
    const total = attendanceData.length
    const present = attendanceData.filter((item) => item.status === "present").length
    const late = attendanceData.filter((item) => item.status === "late").length
    const absent = attendanceData.filter((item) => item.status === "absent").length

    return { total, present, late, absent }
  }, [attendanceData])

  const handleDateChange = async (newDate: string) => {
    setSelectedDate(newDate)
    // Reload page with new date
    window.location.href = `/attendance?date=${newDate}`
  }

  const exportToCSV = () => {
    const headers = ["Name", "LRN", "Section", "Status", "Time In", "Time Out"]
    const csvData = filteredData.map((item) => [
      item.student.name,
      item.student.lrn,
      item.student.section,
      item.status,
      item.timeIn ? new Date(item.timeIn).toLocaleTimeString() : "",
      item.timeOut ? new Date(item.timeOut).toLocaleTimeString() : "",
    ])

    const csvContent = [headers, ...csvData].map((row) => row.map((field) => `"${field}"`).join(",")).join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `attendance_${selectedDate}.csv`
    link.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <AttendanceStats stats={stats} />

      {/* Controls */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Attendance for {new Date(selectedDate).toLocaleDateString()}
          </h2>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="w-auto"
              />
            </div>

            <Button onClick={exportToCSV} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={sectionFilter} onValueChange={setSectionFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Sections" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sections</SelectItem>
              {sections.map((section) => (
                <SelectItem key={section} value={section}>
                  {section}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="present">Present</SelectItem>
              <SelectItem value="late">Late</SelectItem>
              <SelectItem value="absent">Absent</SelectItem>
            </SelectContent>
          </Select>

          <div className="text-sm text-gray-600 flex items-center">
            Showing {filteredData.length} of {attendanceData.length} students
          </div>
        </div>

        {/* Attendance Table */}
        <AttendanceTable data={filteredData} />
      </div>
    </div>
  )
}
