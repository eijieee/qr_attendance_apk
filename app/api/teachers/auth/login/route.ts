import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, password } = body

    if (!username || !password) {
      return NextResponse.json({ message: "Username and password are required" }, { status: 400 })
    }

    const supabase = createClient()

    // Find teacher by username
    const { data: teacher, error } = await supabase.from("teachers").select("*").eq("username", username).single()

    if (error || !teacher) {
      return NextResponse.json({ message: "Invalid credentials" }, { status: 401 })
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, teacher.password_hash)

    if (!isValidPassword) {
      return NextResponse.json({ message: "Invalid credentials" }, { status: 401 })
    }

    // Create JWT token
    const token = jwt.sign(
      {
        teacherId: teacher.id,
        username: teacher.username,
      },
      process.env.JWT_SECRET || "fallback-secret",
      { expiresIn: "24h" },
    )

    const response = NextResponse.json(
      {
        message: "Login successful",
        teacher: {
          id: teacher.id,
          username: teacher.username,
          email: teacher.email,
          name: `${teacher.first_name} ${teacher.last_name}`,
        },
      },
      { status: 200 },
    )

    // Set JWT token as HTTP-only cookie
    response.cookies.set("teacher-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 86400, // 24 hours
    })

    return response
  } catch (error) {
    console.error("Error logging in teacher:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
