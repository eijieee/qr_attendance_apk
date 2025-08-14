import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { studentId, action, date } = await request.json()

    if (!studentId || !action || !date) {
      return NextResponse.json({ message: "Missing required fields" }, { status: 400 })
    }

    const supabase = createClient()

    // Get student details
    const { data: student, error: studentError } = await supabase
      .from("students")
      .select("*")
      .eq("id", studentId)
      .single()

    if (studentError || !student) {
      return NextResponse.json({ message: "Student not found" }, { status: 404 })
    }

    if (action === "mark-present") {
      // Create attendance record for time-in
      const { data: attendance, error: attendanceError } = await supabase
        .from("attendance")
        .insert({
          student_id: studentId,
          time_in: new Date().toISOString(),
          date: date,
          status: "present",
        })
        .select()
        .single()

      if (attendanceError) {
        console.error("Error creating attendance:", attendanceError)
        return NextResponse.json({ message: "Failed to mark attendance" }, { status: 500 })
      }

      return NextResponse.json({
        message: `${student.name} marked as present`,
        attendance,
      })
    } else if (action === "mark-absent") {
      // Remove any existing attendance record for today
      const { error: deleteError } = await supabase
        .from("attendance")
        .delete()
        .eq("student_id", studentId)
        .eq("date", date)

      if (deleteError) {
        console.error("Error removing attendance:", deleteError)
        return NextResponse.json({ message: "Failed to mark as absent" }, { status: 500 })
      }

      return NextResponse.json({
        message: `${student.name} marked as absent`,
      })
    }

    return NextResponse.json({ message: "Invalid action" }, { status: 400 })
  } catch (error) {
    console.error("Manual attendance error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
