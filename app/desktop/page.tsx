import { createClient } from "@/lib/supabase/server"
import TeacherDashboard from "@/components/teacher-dashboard"
import Link from "next/link"
import { Monitor } from "lucide-react"

export default async function DesktopPage() {
  const supabase = createClient()

  // Get today's date
  const today = new Date().toISOString().split("T")[0]

  // Fetch comprehensive data for the dashboard
  const [attendanceResult, studentsResult, recentActivityResult] = await Promise.all([
    // Today's attendance with student details
    supabase
      .from("attendance")
      .select(`
        *,
        student:students(*)
      `)
      .eq("date", today)
      .order("created_at", { ascending: false }),

    // All students
    supabase
      .from("students")
      .select("*")
      .order("name"),

    // Recent attendance activity (last 10 records)
    supabase
      .from("attendance")
      .select(`
        *,
        student:students(name, lrn, section)
      `)
      .order("created_at", { ascending: false })
      .limit(10),
  ])

  const attendanceRecords = attendanceResult.data || []
  const allStudents = studentsResult.data || []
  const recentActivity = recentActivityResult.data || []

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-full mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center">
                <Monitor className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Teacher Dashboard</h1>
                <p className="text-sm text-gray-600">Desktop interface for attendance management</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                {new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </div>
              <Link href="/" className="text-orange-600 hover:text-orange-700 text-sm">
                ← Main Menu
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-full mx-auto px-6 lg:px-8 py-6">
        <TeacherDashboard
          attendanceRecords={attendanceRecords}
          allStudents={allStudents}
          recentActivity={recentActivity}
        />
      </main>
    </div>
  )
}
