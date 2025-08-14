"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useRouter } from "next/navigation"
import { Loader2, Upload } from "lucide-react"
import QRCodeGenerator from "./qr-code-generator"

interface StudentFormProps {
  student?: {
    id: number
    lrn: string
    name: string
    grade: string
    section: string
    phone_number?: string
    parent_phone?: string
    photo_url?: string
  }
}

export default function StudentForm({ student }: StudentFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showQRCode, setShowQRCode] = useState(false)
  const [createdStudent, setCreatedStudent] = useState<any>(null)
  const [formData, setFormData] = useState({
    lrn: student?.lrn || "",
    name: student?.name || "",
    grade: student?.grade || "",
    section: student?.section || "",
    phone_number: student?.phone_number || "",
    parent_phone: student?.parent_phone || "",
    photo: null as File | null,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const submitData = new FormData()
      submitData.append("lrn", formData.lrn)
      submitData.append("name", formData.name)
      submitData.append("grade", formData.grade)
      submitData.append("section", formData.section)
      submitData.append("phone_number", formData.phone_number)
      submitData.append("parent_phone", formData.parent_phone)
      if (formData.photo) {
        submitData.append("photo", formData.photo)
      }

      const url = student ? `/api/students/${student.id}` : "/api/students"
      const method = student ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        body: submitData, // Send FormData instead of JSON
      })

      if (response.ok) {
        const result = await response.json()
        if (!student) {
          setCreatedStudent(result)
          setShowQRCode(true)
        } else {
          router.push("/students")
        }
      } else {
        const error = await response.json()
        alert(error.message || "Failed to save student")
      }
    } catch (error) {
      console.error("Error saving student:", error)
      alert("Error saving student")
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.type === "file") {
      setFormData({
        ...formData,
        photo: e.target.files?.[0] || null,
      })
    } else {
      setFormData({
        ...formData,
        [e.target.name]: e.target.value,
      })
    }
  }

  if (showQRCode && createdStudent) {
    return (
      <div className="space-y-6 text-center">
        <div>
          <h2 className="text-2xl font-bold text-green-600 mb-2">Student Registered Successfully!</h2>
          <p className="text-gray-600">QR Code generated for {createdStudent.name}</p>
        </div>

        <QRCodeGenerator studentData={createdStudent} showDownload={true} />

        <div className="flex space-x-4">
          <Button onClick={() => router.push("/students")} className="flex-1">
            View All Students
          </Button>
          <Button onClick={() => router.push("/generate")} variant="outline" className="flex-1">
            Register Another
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name *</Label>
          <Input
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Juan Dela Cruz"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="lrn">LRN (Learner Reference Number) *</Label>
          <Input
            id="lrn"
            name="lrn"
            value={formData.lrn}
            onChange={handleChange}
            placeholder="123456789012"
            required
            maxLength={20}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="grade">Grade *</Label>
          <Input id="grade" name="grade" value={formData.grade} onChange={handleChange} placeholder="10" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="section">Section *</Label>
          <Input
            id="section"
            name="section"
            value={formData.section}
            onChange={handleChange}
            placeholder="Einstein"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone_number">Student Contact Number</Label>
          <Input
            id="phone_number"
            name="phone_number"
            value={formData.phone_number}
            onChange={handleChange}
            placeholder="09123456789"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="parent_phone">Guardian Contact Number</Label>
          <Input
            id="parent_phone"
            name="parent_phone"
            value={formData.parent_phone}
            onChange={handleChange}
            placeholder="09987654321"
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="photo">Upload Photo (Optional)</Label>
          <div className="flex items-center space-x-2">
            <Input id="photo" name="photo" type="file" accept="image/*" onChange={handleChange} className="flex-1" />
            <Upload className="w-5 h-5 text-gray-400" />
          </div>
        </div>
      </div>

      <div className="flex space-x-4">
        <Button type="submit" disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-700">
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            "Generate Code"
          )}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push("/generate")} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  )
}
