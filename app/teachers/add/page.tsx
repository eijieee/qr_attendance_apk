import AdviserForm from "@/components/adviser-form"
import Link from "next/link"

export default function AddAdviserPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Register Adviser</h1>
              <p className="text-sm text-gray-600">Create a new adviser account</p>
            </div>
            <Link href="/generate" className="text-blue-600 hover:text-blue-700 text-sm">
              ← Back to Sign Up
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <AdviserForm />
        </div>
      </main>
    </div>
  )
}
