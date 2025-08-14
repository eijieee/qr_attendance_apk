import { sendSMS } from "@/lib/sms"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { phoneNumber, message } = body

    if (!phoneNumber || !message) {
      return NextResponse.json({ success: false, error: "Phone number and message are required" }, { status: 400 })
    }

    const result = await sendSMS(phoneNumber, message)

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: "Test SMS sent successfully",
        messageId: result.messageId,
      })
    } else {
      return NextResponse.json({
        success: false,
        error: result.error || "Failed to send SMS",
      })
    }
  } catch (error) {
    console.error("Error sending test SMS:", error)
    return NextResponse.json({
      success: false,
      error: "Internal server error",
    })
  }
}
