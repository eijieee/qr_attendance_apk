"use client"

import type { Student } from "@/types/database"
import { useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { X, Download } from "lucide-react"
import QRCode from "qrcode"

interface QRCodeGeneratorProps {
  student?: Student
  studentData?: any // For backward compatibility
  onClose?: () => void
  showDownload?: boolean
}

export default function QRCodeGenerator({ student, studentData, onClose, showDownload = false }: QRCodeGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Use either student or studentData
  const studentInfo = student || studentData

  useEffect(() => {
    if (canvasRef.current && studentInfo) {
      // Generate QR code with student LRN
      QRCode.toCanvas(canvasRef.current, studentInfo.lrn, {
        width: 256,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
      })
    }
  }, [studentInfo]) // Updated to use studentInfo instead of studentInfo?.lrn

  const downloadQR = () => {
    if (canvasRef.current && studentInfo) {
      const link = document.createElement("a")
      link.download = `${studentInfo.name.replace(/\s+/g, "_")}_QR.png`
      link.href = canvasRef.current.toDataURL()
      link.click()
    }
  }

  if (!studentInfo) {
    return <div>No student data available</div>
  }

  if (showDownload) {
    // Inline display for student registration success
    return (
      <div className="text-center space-y-4">
        <div className="bg-gray-50 p-4 rounded-lg inline-block">
          <canvas ref={canvasRef} className="mx-auto" />
        </div>

        <div className="text-sm text-gray-600">
          <p>
            <strong>Name:</strong> {studentInfo.name}
          </p>
          <p>
            <strong>LRN:</strong> {studentInfo.lrn}
          </p>
          <p>
            <strong>Grade & Section:</strong> {studentInfo.grade} - {studentInfo.section}
          </p>
        </div>

        <Button onClick={downloadQR} className="bg-green-600 hover:bg-green-700">
          <Download className="w-4 h-4 mr-2" />
          Download QR Code
        </Button>
      </div>
    )
  }

  // Modal display for existing functionality
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">QR Code for {studentInfo.name}</h3>
          {onClose && (
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>

        <div className="text-center space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <canvas ref={canvasRef} className="mx-auto" />
          </div>

          <div className="text-sm text-gray-600">
            <p>
              <strong>Name:</strong> {studentInfo.name}
            </p>
            <p>
              <strong>LRN:</strong> {studentInfo.lrn}
            </p>
            <p>
              <strong>Section:</strong> {studentInfo.section}
            </p>
          </div>

          <div className="flex space-x-2">
            <Button onClick={downloadQR} className="flex-1">
              <Download className="w-4 h-4 mr-2" />
              Download QR
            </Button>
            {onClose && (
              <Button variant="outline" onClick={onClose} className="flex-1 bg-transparent">
                Close
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
