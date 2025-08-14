import { createClient } from "@/lib/supabase/server"
import AttendanceView from "@/components/attendance-view"
import Link from "next/link"
import { BarChart3 } from "lucide-react"

export default async function AttendancePage() {
  const supabase = createClient()

  // Get today's date
  const today = new Date().toISOString().split("T")[0]

  // Fetch today's attendance with student details
  const { data: attendanceRecords, error: attendanceError } = await supabase
    .from("attendance")
    .select(`
      *,
      student:students(*)
    `)
    .eq("date", today)
    .order("created_at", { ascending: false })

  // Fetch all students for comparison
  const { data: allStudents, error: studentsError } = await supabase.from("students").select("*").order("name")

  if (attendanceError || studentsError) {
    console.error("Error fetching data:", attendanceError || studentsError)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Attendance Tracking</h1>
                <p className="text-sm text-gray-600">Monitor and manage student attendance</p>
              </div>
            </div>
            <Link href="/" className="text-purple-600 hover:text-purple-700 text-sm">
              ← Dashboard
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AttendanceView attendanceRecords={attendanceRecords || []} allStudents={allStudents || []} />
      </main>
    </div>
  )
}
