import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { qrData } = await request.json()

    if (!qrData) {
      return NextResponse.json({ message: "QR data is required" }, { status: 400 })
    }

    let lrn: string
    try {
      // Try to parse as JSON first (for complex QR codes)
      const studentData = JSON.parse(qrData)
      lrn = studentData.lrn
      if (!lrn || studentData.type !== "student") {
        return NextResponse.json({ message: "Invalid student QR code" }, { status: 400 })
      }
    } catch (error) {
      // If JSON parsing fails, treat as plain LRN
      lrn = qrData.trim()
      if (!lrn) {
        return NextResponse.json({ message: "Invalid QR code format" }, { status: 400 })
      }
    }

    const supabase = createClient()

    // Find student by LRN in database
    const { data: student, error: studentError } = await supabase.from("students").select("*").eq("lrn", lrn).single()

    if (studentError || !student) {
      return NextResponse.json({ message: "Student not found. Please check the QR code." }, { status: 404 })
    }

    // Check last attendance record for this student today
    const today = new Date().toISOString().split("T")[0]
    const { data: lastRecord } = await supabase
      .from("attendance")
      .select("*")
      .eq("student_id", student.id)
      .eq("attendance_date", today) // Use correct column name
      .order("created_at", { ascending: false })
      .limit(1)
      .single()

    // Determine action (time-in or time-out)
    const action: "time-in" | "time-out" = !lastRecord || lastRecord.time_out ? "time-in" : "time-out"
    const timestamp = new Date().toISOString()

    let attendanceRecord
    if (action === "time-in") {
      // Create new attendance record
      const { data, error } = await supabase
        .from("attendance")
        .insert([
          {
            student_id: student.id,
            time_in: timestamp,
            attendance_date: today, // Use correct column name
            status: "present",
          },
        ])
        .select()
        .single()

      if (error) {
        console.error("Error creating attendance record:", error)
        return NextResponse.json({ message: "Failed to record attendance" }, { status: 500 })
      }
      attendanceRecord = data
    } else {
      // Update existing record with time-out
      const { data, error } = await supabase
        .from("attendance")
        .update({
          time_out: timestamp,
          updated_at: timestamp,
        })
        .eq("id", lastRecord.id)
        .select()
        .single()

      if (error) {
        console.error("Error updating attendance record:", error)
        return NextResponse.json({ message: "Failed to record time-out" }, { status: 500 })
      }
      attendanceRecord = data
    }

    const fullName =
      `${student.first_name} ${student.middle_name ? student.middle_name + " " : ""}${student.last_name}`.trim()

    // Send SMS notification (if phone numbers are available)
    if (student.contact_number || student.guardian_contact) {
      try {
        const message = `${fullName} has ${action === "time-in" ? "arrived at" : "left"} school at ${new Date(timestamp).toLocaleTimeString()}`

        // Send to student if phone number exists
        if (student.contact_number) {
          await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/sms/send`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              to: student.contact_number,
              message,
              student_id: student.id,
            }),
          })
        }

        // Send to guardian if phone number exists
        if (student.guardian_contact) {
          await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/sms/send`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              to: student.guardian_contact,
              message,
              student_id: student.id,
            }),
          })
        }
      } catch (smsError) {
        console.error("SMS sending error:", smsError)
        // Don't fail the attendance recording if SMS fails
      }
    }

    return NextResponse.json({
      success: true,
      message: `${fullName} successfully ${action === "time-in" ? "timed in" : "timed out"}`,
      student: {
        name: fullName, // Use constructed full name
        lrn: student.lrn,
        grade: student.grade_level, // Use correct field name
        section: student.section,
        student_contact: student.contact_number, // Use correct field names
        guardian_contact: student.guardian_contact,
        photo_url: student.photo_url,
      },
      action,
      timestamp,
      attendance: attendanceRecord,
    })
  } catch (error) {
    console.error("Error processing attendance scan:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
