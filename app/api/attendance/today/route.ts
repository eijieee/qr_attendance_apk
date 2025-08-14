import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const date = searchParams.get("date") || new Date().toISOString().split("T")[0]

    const supabase = createClient()

    // Fetch today's attendance with student details
    const { data: attendanceRecords, error } = await supabase
      .from("attendance")
      .select(`
        *,
        student:students(*)
      `)
      .eq("date", date)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching today's attendance:", error)
      return NextResponse.json({ message: "Failed to fetch attendance" }, { status: 500 })
    }

    return NextResponse.json(attendanceRecords || [])
  } catch (error) {
    console.error("Today's attendance error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
