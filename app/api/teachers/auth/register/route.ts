import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import bcrypt from "bcryptjs"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, password, email, first_name, last_name, employee_id, department } = body

    if (!username || !password || !email || !first_name || !last_name) {
      return NextResponse.json({ message: "All fields are required" }, { status: 400 })
    }

    const supabase = createClient()

    // Check if username or email already exists
    const { data: existingTeacher } = await supabase
      .from("teachers")
      .select("id")
      .or(`username.eq.${username},email.eq.${email}`)
      .single()

    if (existingTeacher) {
      return NextResponse.json({ message: "Username or email already exists" }, { status: 400 })
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 12)

    const { data, error } = await supabase
      .from("teachers")
      .insert([
        {
          username,
          password_hash,
          email,
          first_name,
          last_name,
          employee_id: employee_id || null,
          department: department || null,
        },
      ])
      .select()
      .single()

    if (error) {
      console.error("Database error:", error)
      return NextResponse.json({ message: `Database error: ${error.message}` }, { status: 500 })
    }

    return NextResponse.json(
      {
        message: "Teacher registered successfully",
        teacher: {
          id: data.id,
          username: data.username,
          email: data.email,
          name: `${data.first_name} ${data.last_name}`,
        },
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error registering teacher:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
