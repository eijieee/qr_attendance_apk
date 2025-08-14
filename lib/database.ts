import { createClient } from "./supabase/server"
import { createClient as createBrowserClient } from "./supabase/client"
import type { Student, Teacher, Attendance } from "@/types/database"

// Server-side database operations
export async function getStudents(): Promise<Student[]> {
  const supabase = createClient()
  const { data, error } = await supabase.from("students").select("*").order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching students:", error)
    return []
  }

  return data || []
}

export async function getStudentByLRN(lrn: string): Promise<Student | null> {
  const supabase = createClient()
  const { data, error } = await supabase.from("students").select("*").eq("lrn", lrn).single()

  if (error) {
    console.error("Error fetching student:", error)
    return null
  }

  return data
}

export async function createStudent(
  student: Omit<Student, "id" | "created_at" | "updated_at">,
): Promise<Student | null> {
  const supabase = createClient()
  const { data, error } = await supabase.from("students").insert(student).select().single()

  if (error) {
    console.error("Error creating student:", error)
    return null
  }

  return data
}

export async function getTeachers(): Promise<Teacher[]> {
  const supabase = createClient()
  const { data, error } = await supabase.from("teachers").select("*").order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching teachers:", error)
    return []
  }

  return data || []
}

export async function createTeacher(
  teacher: Omit<Teacher, "id" | "created_at" | "updated_at">,
): Promise<Teacher | null> {
  const supabase = createClient()
  const { data, error } = await supabase.from("teachers").insert(teacher).select().single()

  if (error) {
    console.error("Error creating teacher:", error)
    return null
  }

  return data
}

export async function createAttendance(attendance: Omit<Attendance, "id" | "created_at">): Promise<Attendance | null> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("attendance")
    .insert(attendance)
    .select(`
      *,
      student:students(*),
      teacher:teachers(*)
    `)
    .single()

  if (error) {
    console.error("Error creating attendance:", error)
    return null
  }

  return data
}

export async function getAttendanceRecords(limit = 50): Promise<Attendance[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from("attendance")
    .select(`
      *,
      student:students(*),
      teacher:teachers(*)
    `)
    .order("scan_time", { ascending: false })
    .limit(limit)

  if (error) {
    console.error("Error fetching attendance:", error)
    return []
  }

  return data || []
}

// Client-side database operations
export const clientDb = {
  createStudent: async (student: Omit<Student, "id" | "created_at" | "updated_at">) => {
    const supabase = createBrowserClient()
    const { data, error } = await supabase.from("students").insert(student).select().single()

    return { data, error }
  },

  createTeacher: async (teacher: Omit<Teacher, "id" | "created_at" | "updated_at">) => {
    const supabase = createBrowserClient()
    const { data, error } = await supabase.from("teachers").insert(teacher).select().single()

    return { data, error }
  },

  recordAttendance: async (attendance: Omit<Attendance, "id" | "created_at">) => {
    const supabase = createBrowserClient()
    const { data, error } = await supabase
      .from("attendance")
      .insert(attendance)
      .select(`
        *,
        student:students(*),
        teacher:teachers(*)
      `)
      .single()

    return { data, error }
  },
}
