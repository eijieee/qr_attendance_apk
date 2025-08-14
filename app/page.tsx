import Link from "next/link"
import { QrCode, Scan, Monitor } from "lucide-react"

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="max-w-2xl mx-auto px-4 text-center">
        {/* Welcome Header */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">WELCOME TO BNHS QR CODE SYSTEM</h1>
          <p className="text-xl text-gray-600">PLEASE CHOOSE AN OPTION TO CONTINUE</p>
        </div>

        {/* Main Action Buttons */}
        <div className="space-y-6">
          <Link href="/generate" className="block">
            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-4 text-xl">
              <QrCode className="w-8 h-8" />
              <span>Generate QR Code or Passcode</span>
            </button>
          </Link>

          <Link href="/scanner" className="block">
            <button className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-6 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-4 text-xl">
              <Scan className="w-8 h-8" />
              <span>Scan QR Code</span>
            </button>
          </Link>

          <Link href="/desktop-login" className="block">
            <button className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-6 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-4 text-xl">
              <Monitor className="w-8 h-8" />
              <span>Desktop</span>
            </button>
          </Link>
        </div>

        {/* School Branding */}
        <div className="mt-12 text-gray-500">
          <p className="text-sm">Bukidnon National High School</p>
          <p className="text-xs">QR Code Attendance System</p>
        </div>
      </div>
    </div>
  )
}
