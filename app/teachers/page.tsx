import Link from "next/link"
import { ArrowLeft, UserCheck, Users } from "lucide-react"

export default function TeachersPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Back Button */}
        <div className="mb-8">
          <Link href="/generate" className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Generate
          </Link>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserCheck className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Teacher QR Codes</h1>
          <p className="text-gray-600">Generate QR codes for teachers and advisers</p>
        </div>

        {/* Coming Soon Message */}
        <div className="bg-white rounded-xl shadow-sm border p-8 text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Coming Soon</h2>
          <p className="text-gray-600 mb-6">
            Teacher QR code generation will be available in the next update. For now, please use the student QR code
            system.
          </p>
          <Link
            href="/students"
            className="inline-flex items-center bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            <Users className="w-5 h-5 mr-2" />
            Go to Students
          </Link>
        </div>
      </div>
    </div>
  )
}
