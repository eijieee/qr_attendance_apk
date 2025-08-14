import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = Number.parseInt(searchParams.get("limit") || "20")

    const supabase = createClient()

    // Fetch recent attendance records with student details
    const { data: recentRecords, error } = await supabase
      .from("attendance")
      .select(`
        *,
        student:students(name, lrn, section)
      `)
      .order("created_at", { ascending: false })
      .limit(limit)

    if (error) {
      console.error("Error fetching recent attendance:", error)
      return NextResponse.json({ message: "Failed to fetch recent attendance" }, { status: 500 })
    }

    return NextResponse.json(recentRecords || [])
  } catch (error) {
    console.error("Recent attendance error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
