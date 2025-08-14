import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import bcrypt from "bcryptjs"

export async function POST(request: NextRequest) {
  try {
    const { name, username, password, email } = await request.json()

    if (!name?.trim() || !username?.trim() || !password?.trim()) {
      return NextResponse.json({ message: "Name, username, and password are required" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ message: "Password must be at least 6 characters long" }, { status: 400 })
    }

    const supabase = createClient()

    // Check if username already exists
    const { data: existingTeacher, error: checkError } = await supabase
      .from("teachers")
      .select("id")
      .eq("username", username.trim())
      .single()

    if (checkError && checkError.code !== "PGRST116") {
      console.error("Error checking existing teacher:", checkError)
      return NextResponse.json({ message: "Database error while checking username" }, { status: 500 })
    }

    if (existingTeacher) {
      return NextResponse.json({ message: "Username already exists" }, { status: 400 })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password.trim(), 10)

    const nameParts = name
      .trim()
      .split(" ")
      .filter((part) => part.length > 0)
    const firstName = nameParts[0] || ""
    const lastName = nameParts[nameParts.length - 1] || ""
    const middleName = nameParts.length > 2 ? nameParts.slice(1, -1).join(" ") : ""

    console.log("Attempting to insert teacher:", { firstName, lastName, middleName, username: username.trim() })

    // Insert new teacher
    const { data, error } = await supabase
      .from("teachers")
      .insert([
        {
          first_name: firstName,
          last_name: lastName,
          middle_name: middleName || null,
          username: username.trim(),
          password_hash: hashedPassword,
          email: email?.trim() || null,
        },
      ])
      .select()
      .single()

    if (error) {
      console.error("Database error:", error)
      return NextResponse.json(
        {
          message: "Failed to register teacher",
          error: error.message,
        },
        { status: 500 },
      )
    }

    const fullName = `${data.first_name} ${data.middle_name ? data.middle_name + " " : ""}${data.last_name}`.trim()

    return NextResponse.json(
      {
        message: "Teacher registered successfully",
        teacher: { id: data.id, name: fullName, username: data.username },
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error registering teacher:", error)
    return NextResponse.json(
      {
        message: "Internal server error",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

export async function GET() {
  try {
    const supabase = createClient()

    const { data: teachers, error } = await supabase
      .from("teachers")
      .select("id, first_name, last_name, middle_name, username, email, created_at")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Database error:", error)
      return NextResponse.json({ message: "Failed to fetch teachers" }, { status: 500 })
    }

    const teachersWithFullNames = teachers.map((teacher) => ({
      ...teacher,
      name: `${teacher.first_name} ${teacher.middle_name ? teacher.middle_name + " " : ""}${teacher.last_name}`.trim(),
    }))

    return NextResponse.json({ teachers: teachersWithFullNames })
  } catch (error) {
    console.error("Error fetching teachers:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
