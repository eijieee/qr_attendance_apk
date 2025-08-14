import { createClient } from "@/lib/supabase/server"
import StudentList from "@/components/student-list"
import { Plus } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function StudentsPage() {
  const supabase = createClient()

  // Fetch all students
  const { data: students, error } = await supabase.from("students").select("*").order("first_name")

  if (error) {
    console.error("Error fetching students:", error)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Student Management</h1>
              <p className="text-sm text-gray-600">Manage student records and QR codes</p>
            </div>
            <Link href="/students/add">
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Student
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold text-gray-900">All Students ({students?.length || 0})</h2>
              <Link href="/" className="text-blue-600 hover:text-blue-700 text-sm">
                ← Back to Dashboard
              </Link>
            </div>

            <StudentList students={students || []} />
          </div>
        </div>
      </main>
    </div>
  )
}
