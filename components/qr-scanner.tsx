"use client"

import { useEffect, useRef, useState } from "react"
import { Html5QrcodeScanner, type Html5QrcodeScannerConfig, Html5QrcodeScanType } from "html5-qrcode"
import { CheckCircle, XCircle, Clock, User } from "lucide-react"

interface ScanResult {
  success: boolean
  message: string
  student?: {
    name: string
    grade: string
    section: string
    lrn: string
    student_contact: string
    guardian_contact: string
    photo_url?: string
  }
  action?: "time-in" | "time-out"
  timestamp?: string
}

export default function QRScanner() {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null)
  const [scanResult, setScanResult] = useState<ScanResult | null>(null)
  const [isScanning, setIsScanning] = useState(true)

  useEffect(() => {
    const config: Html5QrcodeScannerConfig = {
      fps: 10,
      qrbox: { width: 250, height: 250 },
      aspectRatio: 1.0,
      supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA],
    }

    const scanner = new Html5QrcodeScanner("qr-reader", config, false)
    scannerRef.current = scanner

    const onScanSuccess = async (decodedText: string) => {
      setIsScanning(false)
      scanner.pause(true)

      try {
        // Process the scanned QR code (should contain student LRN)
        const response = await fetch("/api/attendance/scan", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ qrData: decodedText.trim() }),
        })

        const result = await response.json()

        if (response.ok) {
          setScanResult({
            success: true,
            message: result.message,
            student: result.student,
            action: result.action,
            timestamp: result.timestamp,
          })
        } else {
          setScanResult({
            success: false,
            message: result.message || "Failed to process attendance",
          })
        }
      } catch (error) {
        console.error("Error processing scan:", error)
        setScanResult({
          success: false,
          message: "Error processing scan. Please try again.",
        })
      }

      // Auto-resume scanning after 3 seconds
      setTimeout(() => {
        setScanResult(null)
        setIsScanning(true)
        scanner.resume()
      }, 3000)
    }

    const onScanFailure = (error: string) => {
      // Handle scan failure silently - this happens frequently during normal scanning
      console.debug("Scan failed:", error)
    }

    scanner.render(onScanSuccess, onScanFailure)

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error)
      }
    }
  }, [])

  return (
    <div className="space-y-4">
      {/* Scanner Container */}
      <div className="relative">
        <div id="qr-reader" className="w-full" />

        {/* Scan Result Overlay */}
        {scanResult && (
          <div className="absolute inset-0 bg-black bg-opacity-75 flex items-center justify-center rounded-lg">
            <div className="bg-white rounded-lg p-6 max-w-sm mx-4 text-center">
              {scanResult.success ? (
                <div className="space-y-4">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Success!</h3>
                    <p className="text-sm text-gray-600 mb-4">{scanResult.message}</p>

                    {scanResult.student && (
                      <div className="bg-gray-50 rounded-lg p-4 text-left space-y-3">
                        {scanResult.student.photo_url && (
                          <div className="flex justify-center">
                            <img
                              src={scanResult.student.photo_url || "/placeholder.svg"}
                              alt={scanResult.student.name}
                              className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
                            />
                          </div>
                        )}

                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4 text-gray-500" />
                          <span className="font-medium text-lg">{scanResult.student.name}</span>
                        </div>

                        <div className="text-sm text-gray-600 space-y-1">
                          <p>
                            <span className="font-medium">LRN:</span> {scanResult.student.lrn}
                          </p>
                          <p>
                            <span className="font-medium">Grade & Section:</span> {scanResult.student.grade} -{" "}
                            {scanResult.student.section}
                          </p>
                          <p>
                            <span className="font-medium">Student Contact:</span> {scanResult.student.student_contact}
                          </p>
                          <p>
                            <span className="font-medium">Guardian Contact:</span> {scanResult.student.guardian_contact}
                          </p>
                        </div>

                        {scanResult.action && (
                          <div className="flex items-center justify-between pt-3 border-t">
                            <div className="flex items-center space-x-2">
                              <Clock className="w-4 h-4 text-blue-500" />
                              <span className="text-sm font-medium text-blue-600">
                                {scanResult.action === "time-in" ? "Time In" : "Time Out"}
                              </span>
                            </div>
                            {scanResult.timestamp && (
                              <span className="text-xs text-gray-500">
                                {new Date(scanResult.timestamp).toLocaleTimeString()}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <XCircle className="w-12 h-12 text-red-500 mx-auto" />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Scan Failed</h3>
                    <p className="text-sm text-gray-600">{scanResult.message}</p>
                  </div>
                </div>
              )}

              <div className="mt-4 text-xs text-gray-500">Resuming scan in 3 seconds...</div>
            </div>
          </div>
        )}
      </div>

      {/* Status */}
      <div className="text-center">
        <div
          className={`inline-flex items-center space-x-2 px-3 py-2 rounded-full text-sm ${
            isScanning ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
          }`}
        >
          <div className={`w-2 h-2 rounded-full ${isScanning ? "bg-green-500" : "bg-yellow-500"}`} />
          <span>{isScanning ? "Scanning..." : "Processing..."}</span>
        </div>
      </div>
    </div>
  )
}
