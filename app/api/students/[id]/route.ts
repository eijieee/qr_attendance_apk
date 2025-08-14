import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const supabase = createClient()

  try {
    const body = await request.json()
    const { lrn, name, section, phone_number, parent_phone } = body
    const studentId = Number.parseInt(params.id)

    // Validate required fields
    if (!lrn || !name || !section) {
      return NextResponse.json({ message: "LRN, name, and section are required" }, { status: 400 })
    }

    const { data: student, error } = await supabase
      .from("students")
      .update({
        lrn,
        name,
        section,
        phone_number: phone_number || null,
        parent_phone: parent_phone || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", studentId)
      .select()
      .single()

    if (error) {
      if (error.code === "23505") {
        // Unique constraint violation
        return NextResponse.json({ message: "A student with this LRN already exists" }, { status: 400 })
      }
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(student)
  } catch (error) {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const supabase = createClient()

  try {
    const studentId = Number.parseInt(params.id)

    const { error } = await supabase.from("students").delete().eq("id", studentId)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ message: "Student deleted successfully" })
  } catch (error) {
    return NextResponse.json({ message: "Invalid student ID" }, { status: 400 })
  }
}
