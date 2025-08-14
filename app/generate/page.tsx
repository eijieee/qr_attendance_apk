import Link from "next/link"
import { Users, UserCheck, ArrowLeft } from "lucide-react"

export default function GeneratePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="max-w-2xl mx-auto px-4 text-center">
        {/* Back Button */}
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Main Menu
          </Link>
        </div>

        {/* Header */}
        <div className="mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Sign Up</h1>
          <p className="text-lg text-gray-600">Choose who you want to register</p>
        </div>

        {/* Registration Options */}
        <div className="space-y-6">
          <Link href="/students/add" className="block">
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-4 text-xl">
              <Users className="w-8 h-8" />
              <span>Students</span>
            </button>
          </Link>

          <Link href="/teachers/add" className="block">
            <button className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-6 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-4 text-xl">
              <UserCheck className="w-8 h-8" />
              <span>Adviser</span>
            </button>
          </Link>
        </div>

        <div className="mt-12 text-gray-500">
          <p className="text-sm">For Academic Research Only</p>
        </div>
      </div>
    </div>
  )
}
