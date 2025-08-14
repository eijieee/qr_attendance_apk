import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { to, message, student_id } = await request.json()

    if (!to || !message) {
      return NextResponse.json({ message: "Phone number and message are required" }, { status: 400 })
    }

    const supabase = createClient()

    // Log SMS attempt
    const { data: smsLog, error: logError } = await supabase
      .from("sms_logs")
      .insert([
        {
          student_id,
          phone_number: to,
          message,
          status: "pending",
        },
      ])
      .select()
      .single()

    if (logError) {
      console.error("Error logging SMS:", logError)
    }

    // Send SMS using Twilio (if credentials are available)
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
      try {
        const accountSid = process.env.TWILIO_ACCOUNT_SID
        const authToken = process.env.TWILIO_AUTH_TOKEN
        const fromNumber = process.env.TWILIO_PHONE_NUMBER

        const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
          method: "POST",
          headers: {
            Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            From: fromNumber,
            To: to,
            Body: message,
          }),
        })

        if (response.ok) {
          // Update SMS log as sent
          if (smsLog) {
            await supabase.from("sms_logs").update({ status: "sent" }).eq("id", smsLog.id)
          }

          return NextResponse.json({ success: true, message: "SMS sent successfully" })
        } else {
          const error = await response.text()

          // Update SMS log with error
          if (smsLog) {
            await supabase
              .from("sms_logs")
              .update({
                status: "failed",
                error_message: error,
              })
              .eq("id", smsLog.id)
          }

          return NextResponse.json({ success: false, message: "Failed to send SMS", error }, { status: 500 })
        }
      } catch (twilioError) {
        console.error("Twilio error:", twilioError)

        // Update SMS log with error
        if (smsLog) {
          await supabase
            .from("sms_logs")
            .update({
              status: "failed",
              error_message: String(twilioError),
            })
            .eq("id", smsLog.id)
        }

        return NextResponse.json({ success: false, message: "SMS service error" }, { status: 500 })
      }
    } else {
      // No Twilio credentials - just log as sent for demo
      console.log(`SMS would be sent to ${to}: ${message}`)

      if (smsLog) {
        await supabase.from("sms_logs").update({ status: "sent" }).eq("id", smsLog.id)
      }

      return NextResponse.json({ success: true, message: "SMS logged (demo mode)" })
    }
  } catch (error) {
    console.error("Error sending SMS:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
