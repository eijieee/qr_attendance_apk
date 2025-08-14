"use client"

import type { Student } from "@/types/database"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { QrCode, Edit, Trash2, Search } from "lucide-react"
import Link from "next/link"
import QRCodeGenerator from "./qr-code-generator"

interface StudentListProps {
  students: Student[]
}

export default function StudentList({ students }: StudentListProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)

  const filteredStudents = students.filter((student) => {
    const fullName = `${student.first_name} ${student.middle_name || ""} ${student.last_name}`.toLowerCase()
    return (
      fullName.includes(searchTerm.toLowerCase()) ||
      student.lrn.includes(searchTerm) ||
      student.section.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })

  const handleDeleteStudent = async (studentId: string) => {
    if (confirm("Are you sure you want to delete this student?")) {
      try {
        const response = await fetch(`/api/students/${studentId}`, {
          method: "DELETE",
        })

        if (response.ok) {
          window.location.reload()
        } else {
          alert("Failed to delete student")
        }
      } catch (error) {
        console.error("Error deleting student:", error)
        alert("Error deleting student")
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <Input
          placeholder="Search by name, LRN, or section..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Students Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-medium text-gray-900">Name</th>
              <th className="text-left py-3 px-4 font-medium text-gray-900">LRN</th>
              <th className="text-left py-3 px-4 font-medium text-gray-900">Grade</th>
              <th className="text-left py-3 px-4 font-medium text-gray-900">Section</th>
              <th className="text-left py-3 px-4 font-medium text-gray-900">Phone</th>
              <th className="text-left py-3 px-4 font-medium text-gray-900">QR Code</th>
              <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((student) => {
              const fullName = `${student.first_name} ${student.middle_name ? student.middle_name + " " : ""}${student.last_name}`

              return (
                <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div>
                      <div className="font-medium text-gray-900">{fullName}</div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-600">{student.lrn}</td>
                  <td className="py-3 px-4 text-gray-600">{student.grade_level || "N/A"}</td>
                  <td className="py-3 px-4 text-gray-600">{student.section}</td>
                  <td className="py-3 px-4 text-gray-600">{student.contact_number || "N/A"}</td>
                  <td className="py-3 px-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedStudent(student)}
                      className="text-blue-600 hover:text-blue-700"
                    >
                      <QrCode className="w-4 h-4 mr-1" />
                      View QR
                    </Button>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex space-x-2">
                      <Link href={`/students/edit/${student.id}`}>
                        <Button variant="outline" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteStudent(student.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {filteredStudents.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            {searchTerm ? "No students found matching your search." : "No students found."}
          </div>
        )}
      </div>

      {/* QR Code Modal */}
      {selectedStudent && <QRCodeGenerator student={selectedStudent} onClose={() => setSelectedStudent(null)} />}
    </div>
  )
}
