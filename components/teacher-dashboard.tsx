"use client"

import type { Attendance, Student } from "@/types/database"
import { useState, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Users,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Download,
  RefreshCw,
  Search,
  Filter,
  FileText,
  Printer,
} from "lucide-react"
import DashboardStats from "./dashboard-stats"
import RecentActivity from "./recent-activity"

interface TeacherDashboardProps {
  attendanceRecords: (Attendance & { student: Student })[]
  allStudents: Student[]
  recentActivity: (Attendance & { student: Pick<Student, "name" | "lrn" | "section"> })[]
}

export default function TeacherDashboard({
  attendanceRecords: initialAttendance,
  allStudents,
  recentActivity: initialActivity,
}: TeacherDashboardProps) {
  const [attendanceRecords, setAttendanceRecords] = useState(initialAttendance)
  const [recentActivity, setRecentActivity] = useState(initialActivity)
  const [searchTerm, setSearchTerm] = useState("")
  const [sectionFilter, setSectionFilter] = useState("all")
  const [gradeFilter, setGradeFilter] = useState("all")
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split("T")[0])
  const [statusFilter, setStatusFilter] = useState("all")
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [lastRefresh, setLastRefresh] = useState(new Date())

  // Get unique sections and grades
  const sections = useMemo(() => {
    const sectionSet = new Set(allStudents.map((student) => student.section))
    return Array.from(sectionSet).sort()
  }, [allStudents])

  const grades = useMemo(() => {
    const gradeSet = new Set(allStudents.map((student) => student.grade))
    return Array.from(gradeSet).sort()
  }, [allStudents])

  // Process attendance data for table display
  const attendanceTableData = useMemo(() => {
    return attendanceRecords
      .filter((record) => {
        const recordDate = new Date(record.created_at).toISOString().split("T")[0]
        return recordDate === dateFilter
      })
      .filter((record) => {
        const matchesSearch =
          record.student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          record.student.lrn.includes(searchTerm) ||
          record.student.section.toLowerCase().includes(searchTerm.toLowerCase())

        const matchesSection = sectionFilter === "all" || record.student.section === sectionFilter
        const matchesGrade = gradeFilter === "all" || record.student.grade === gradeFilter

        return matchesSearch && matchesSection && matchesGrade
      })
      .map((record) => {
        let status = "Time In"
        if (record.time_out) {
          status = "Time Out"
        }

        return {
          date: new Date(record.created_at).toLocaleDateString(),
          time: record.time_out
            ? new Date(record.time_out).toLocaleTimeString()
            : new Date(record.time_in).toLocaleTimeString(),
          name: record.student.name,
          lrn: record.student.lrn,
          status: status,
          grade: record.student.grade,
          section: record.student.section,
          rawRecord: record,
        }
      })
      .sort((a, b) => new Date(b.rawRecord.created_at).getTime() - new Date(a.rawRecord.created_at).getTime())
  }, [attendanceRecords, dateFilter, searchTerm, sectionFilter, gradeFilter])

  // Calculate stats
  const stats = useMemo(() => {
    const total = allStudents.length
    const present = attendanceRecords.filter(
      (record) => new Date(record.created_at).toISOString().split("T")[0] === dateFilter,
    ).length
    const absent = total - present
    const attendanceRate = total > 0 ? Math.round((present / total) * 100) : 0

    return {
      total,
      present,
      late: 0, // Can be calculated based on time_in if needed
      absent,
      attendanceRate,
      recentScans: recentActivity.length,
    }
  }, [allStudents, attendanceRecords, dateFilter, recentActivity])

  // Auto-refresh functionality
  useEffect(() => {
    const interval = setInterval(() => {
      refreshData()
    }, 30000) // Refresh every 30 seconds

    return () => clearInterval(interval)
  }, [])

  const refreshData = async () => {
    setIsRefreshing(true)
    try {
      const [attendanceRes, activityRes] = await Promise.all([
        fetch(`/api/attendance/today?date=${dateFilter}`),
        fetch("/api/attendance/recent"),
      ])

      if (attendanceRes.ok && activityRes.ok) {
        const attendanceData = await attendanceRes.json()
        const activityData = await activityRes.json()

        setAttendanceRecords(attendanceData)
        setRecentActivity(activityData)
        setLastRefresh(new Date())
      }
    } catch (error) {
      console.error("Error refreshing data:", error)
    } finally {
      setIsRefreshing(false)
    }
  }

  const exportCSV = () => {
    const headers = ["Date", "Time", "Name", "LRN", "Grade & Section", "Status"]
    const csvData = attendanceTableData.map((item) => [
      item.date,
      item.time,
      item.name,
      item.lrn,
      `${item.grade} - ${item.section}`,
      item.status,
    ])

    const csvContent = [headers, ...csvData].map((row) => row.map((field) => `"${field}"`).join(",")).join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `attendance_report_${dateFilter}.csv`
    link.click()
    window.URL.revokeObjectURL(url)
  }

  const exportExcel = () => {
    const headers = ["Date", "Time", "Name", "LRN", "Grade & Section", "Status"]
    const excelData = attendanceTableData.map((item) => [
      item.date,
      item.time,
      item.name,
      item.lrn,
      `${item.grade} - ${item.section}`,
      item.status,
    ])

    // Create a simple Excel-compatible format (tab-separated values)
    const excelContent = [headers, ...excelData].map((row) => row.join("\t")).join("\n")

    const blob = new Blob([excelContent], { type: "application/vnd.ms-excel" })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `attendance_report_${dateFilter}.xls`
    link.click()
    window.URL.revokeObjectURL(url)
  }

  const printReport = () => {
    const printWindow = window.open("", "_blank")
    if (printWindow) {
      const printContent = `
        <html>
          <head>
            <title>Attendance Report - ${dateFilter}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              h1 { color: #333; text-align: center; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; font-weight: bold; }
              .header { text-align: center; margin-bottom: 20px; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>BUKIDNON NATIONAL HIGH SCHOOL</h1>
              <h2>Attendance Report</h2>
              <p>Date: ${new Date(dateFilter).toLocaleDateString()}</p>
              <p>Generated: ${new Date().toLocaleString()}</p>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Name</th>
                  <th>LRN</th>
                  <th>Grade & Section</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${attendanceTableData
                  .map(
                    (item) => `
                  <tr>
                    <td>${item.date}</td>
                    <td>${item.time}</td>
                    <td>${item.name}</td>
                    <td>${item.lrn}</td>
                    <td>${item.grade} - ${item.section}</td>
                    <td>${item.status}</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>
            <div style="margin-top: 20px; text-align: center;">
              <p>Total Records: ${attendanceTableData.length}</p>
            </div>
          </body>
        </html>
      `
      printWindow.document.write(printContent)
      printWindow.document.close()
      printWindow.print()
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Stats Row */}
      <DashboardStats stats={stats} />

      {/* Main Attendance Table */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Attendance Logs</h2>
            <p className="text-sm text-gray-600">View, search, and export attendance records</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button onClick={refreshData} disabled={isRefreshing} variant="outline" size="sm">
              <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button onClick={exportCSV} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
            <Button onClick={exportExcel} variant="outline" size="sm">
              <FileText className="w-4 h-4 mr-2" />
              Export Excel
            </Button>
            <Button onClick={printReport} variant="outline" size="sm">
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />

          <Select value={gradeFilter} onValueChange={setGradeFilter}>
            <SelectTrigger>
              <SelectValue placeholder="All Grades" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Grades</SelectItem>
              {grades.map((grade) => (
                <SelectItem key={grade} value={grade}>
                  Grade {grade}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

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

          <div className="flex items-center text-sm text-gray-600">
            <Filter className="w-4 h-4 mr-2" />
            {attendanceTableData.length} records
          </div>
        </div>

        {/* Attendance Table */}
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>LRN</TableHead>
                <TableHead>Grade & Section</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attendanceTableData.length > 0 ? (
                attendanceTableData.map((record, index) => (
                  <TableRow key={index}>
                    <TableCell>{record.date}</TableCell>
                    <TableCell>{record.time}</TableCell>
                    <TableCell className="font-medium">{record.name}</TableCell>
                    <TableCell>{record.lrn}</TableCell>
                    <TableCell>
                      {record.grade} - {record.section}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          record.status === "Time In" ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {record.status}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    No attendance records found for the selected filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentActivity activities={recentActivity} />
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Button className="w-full justify-start bg-transparent" variant="outline" asChild>
              <a href="/scanner">
                <CheckCircle className="w-4 h-4 mr-2" />
                Open QR Scanner
              </a>
            </Button>
            <Button className="w-full justify-start bg-transparent" variant="outline" asChild>
              <a href="/students/add">
                <Users className="w-4 h-4 mr-2" />
                Add New Student
              </a>
            </Button>
            <Button className="w-full justify-start bg-transparent" variant="outline" asChild>
              <a href="/attendance">
                <TrendingUp className="w-4 h-4 mr-2" />
                View Reports
              </a>
            </Button>
            <Button className="w-full justify-start bg-transparent" variant="outline" asChild>
              <a href="/settings">
                <AlertCircle className="w-4 h-4 mr-2" />
                SMS Settings
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
