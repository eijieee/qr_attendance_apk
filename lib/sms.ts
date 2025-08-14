import twilio from "twilio"

// Twilio configuration
const accountSid = process.env.TWILIO_ACCOUNT_SID
const authToken = process.env.TWILIO_AUTH_TOKEN
const fromNumber = process.env.TWILIO_PHONE_NUMBER

// Check if Twilio is configured
export const isTwilioConfigured = !!(accountSid && authToken && fromNumber)

// Initialize Twilio client
const client = isTwilioConfigured ? twilio(accountSid, authToken) : null

export interface SMSMessage {
  to: string
  message: string
}

export interface SMSResult {
  success: boolean
  messageId?: string
  error?: string
}

export async function sendSMS(to: string, message: string): Promise<SMSResult> {
  if (!isTwilioConfigured || !client) {
    console.warn("Twilio is not configured. SMS not sent.")
    return {
      success: false,
      error: "SMS service not configured",
    }
  }

  try {
    // Clean phone number (remove spaces, dashes, etc.)
    const cleanNumber = to.replace(/\D/g, "")

    // Add Philippines country code if not present
    const phoneNumber = cleanNumber.startsWith("63") ? `+${cleanNumber}` : `+63${cleanNumber.substring(1)}`

    const result = await client.messages.create({
      body: message,
      from: fromNumber,
      to: phoneNumber,
    })

    return {
      success: true,
      messageId: result.sid,
    }
  } catch (error) {
    console.error("SMS sending error:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown SMS error",
    }
  }
}

export async function sendBulkSMS(messages: SMSMessage[]): Promise<SMSResult[]> {
  const results: SMSResult[] = []

  for (const { to, message } of messages) {
    const result = await sendSMS(to, message)
    results.push(result)

    // Add small delay between messages to avoid rate limiting
    await new Promise((resolve) => setTimeout(resolve, 100))
  }

  return results
}

export function formatAttendanceMessage(
  studentName: string,
  action: "time-in" | "time-out",
  timestamp: string,
): string {
  const time = new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  })

  const actionText = action === "time-in" ? "arrived at school" : "left school"

  return `Hi! ${studentName} has ${actionText} at ${time}. - Bukidnon National High School`
}

export function formatParentMessage(studentName: string, action: "time-in" | "time-out", timestamp: string): string {
  const time = new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  })

  const actionText = action === "time-in" ? "arrived at school" : "left school"

  return `Dear Parent/Guardian, your child ${studentName} has ${actionText} at ${time}. - Bukidnon National High School`
}
