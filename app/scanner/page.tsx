import QRScanner from "@/components/qr-scanner"
import Link from "next/link"
import { Camera } from "lucide-react"

export default function ScannerPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                <Camera className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">QR Code Scanner</h1>
                <p className="text-sm text-gray-600">Scan student QR codes for attendance</p>
              </div>
            </div>
            <Link href="/" className="text-green-600 hover:text-green-700 text-sm">
              ← Dashboard
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="p-6">
            <div className="text-center mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Ready to Scan</h2>
              <p className="text-sm text-gray-600">
                Position the QR code within the camera frame. The system will automatically detect and process the code.
              </p>
            </div>

            <QRScanner />

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-medium text-blue-900 mb-2">Instructions:</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Hold your device steady and point the camera at the QR code</li>
                <li>• Make sure the QR code is well-lit and clearly visible</li>
                <li>• The scanner will automatically detect and process valid codes</li>
                <li>• Students will receive SMS notifications upon successful scan</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
