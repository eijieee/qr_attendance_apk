import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    if (!username || !password) {
      return NextResponse.json({ message: "Username and password are required" }, { status: 400 })
    }

    const supabase = createClient()

    // Find teacher by username
    const { data: teacher, error } = await supabase
      .from("teachers")
      .select("id, name, username, password, email")
      .eq("username", username)
      .single()

    if (error || !teacher) {
      return NextResponse.json({ message: "Invalid username or password" }, { status: 401 })
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, teacher.password)

    if (!isValidPassword) {
      return NextResponse.json({ message: "Invalid username or password" }, { status: 401 })
    }

    // Create JWT token
    const token = jwt.sign(
      {
        teacherId: teacher.id,
        username: teacher.username,
        name: teacher.name,
      },
      process.env.JWT_SECRET || "fallback-secret",
      { expiresIn: "24h" },
    )

    // Return success with teacher info (excluding password)
    const { password: _, ...teacherInfo } = teacher

    return NextResponse.json({
      message: "Login successful",
      teacher: teacherInfo,
      token,
    })
  } catch (error) {
    console.error("Error during login:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
