import { isTwilioConfigured } from "@/lib/sms"
import { NextResponse } from "next/server"

export async function GET() {
  return NextResponse.json({
    configured: isTwilioConfigured,
    message: isTwilioConfigured ? "Twilio SMS service is configured" : "Twilio SMS service is not configured",
  })
}
