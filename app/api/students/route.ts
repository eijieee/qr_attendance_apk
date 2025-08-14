import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()

    const lrn = formData.get("lrn") as string
    const name = formData.get("name") as string
    const grade = formData.get("grade") as string
    const section = formData.get("section") as string
    const phone_number = formData.get("phone_number") as string
    const parent_phone = formData.get("parent_phone") as string
    const photo = formData.get("photo") as File | null

    if (!lrn || !name || !grade || !section) {
      return NextResponse.json({ message: "LRN, name, grade, and section are required" }, { status: 400 })
    }

    const supabase = createClient()

    // Check if LRN already exists
    const { data: existingStudent } = await supabase.from("students").select("id").eq("lrn", lrn).single()

    if (existingStudent) {
      return NextResponse.json({ message: "Student with this LRN already exists" }, { status: 400 })
    }

    const nameParts = name.trim().split(" ")
    const first_name = nameParts[0] || ""
    const last_name = nameParts.length > 1 ? nameParts[nameParts.length - 1] : ""
    const middle_name = nameParts.length > 2 ? nameParts.slice(1, -1).join(" ") : ""

    let photo_url = null
    if (photo && photo.size > 0) {
      const fileExt = photo.name.split(".").pop()
      const fileName = `${lrn}-${Date.now()}.${fileExt}`

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("student-photos")
        .upload(fileName, photo, {
          cacheControl: "3600",
          upsert: false,
        })

      if (uploadError) {
        console.error("Photo upload error:", uploadError)
        // Continue without photo if upload fails
      } else {
        const {
          data: { publicUrl },
        } = supabase.storage.from("student-photos").getPublicUrl(fileName)
        photo_url = publicUrl
      }
    }

    // Create QR code data
    const qrData = JSON.stringify({
      lrn,
      name,
      grade,
      section,
      type: "student",
    })

    const { data, error } = await supabase
      .from("students")
      .insert([
        {
          lrn,
          first_name,
          last_name,
          middle_name,
          grade_level: grade,
          section,
          contact_number: phone_number || null,
          guardian_contact: parent_phone || null,
          qr_code_data: qrData, // Updated from qr_code to qr_code_data to match database schema
          photo_url,
        },
      ])
      .select()
      .single()

    if (error) {
      console.error("Database error:", error)
      return NextResponse.json({ message: `Database error: ${error.message}` }, { status: 500 })
    }

    const responseData = {
      id: data.id,
      lrn: data.lrn,
      name: `${data.first_name} ${data.middle_name ? data.middle_name + " " : ""}${data.last_name}`.trim(),
      grade: data.grade_level,
      section: data.section,
      phone_number: data.contact_number,
      parent_phone: data.guardian_contact,
      qr_code: data.qr_code_data, // Updated to read from qr_code_data column
      photo_url: data.photo_url,
      created_at: data.created_at,
    }

    return NextResponse.json(
      {
        message: "Student registered successfully",
        ...responseData,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error creating student:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function GET() {
  try {
    const supabase = createClient()

    const { data: students, error } = await supabase
      .from("students")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Database error:", error)
      return NextResponse.json({ message: "Failed to fetch students" }, { status: 500 })
    }

    const mappedStudents = students.map((student) => ({
      id: student.id,
      lrn: student.lrn,
      name: `${student.first_name} ${student.middle_name ? student.middle_name + " " : ""}${student.last_name}`.trim(),
      grade: student.grade_level,
      section: student.section,
      phone_number: student.contact_number,
      parent_phone: student.guardian_contact,
      qr_code: student.qr_code_data, // Updated to read from qr_code_data column
      photo_url: student.photo_url,
      created_at: student.created_at,
    }))

    return NextResponse.json({ students: mappedStudents })
  } catch (error) {
    console.error("Error fetching students:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
