"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { MessageSquare, Send, CheckCircle, XCircle } from "lucide-react"

export default function SMSSettings() {
  const [settings, setSettings] = useState({
    enabled: true,
    sendToStudents: true,
    sendToParents: true,
    testPhoneNumber: "",
  })
  const [testMessage, setTestMessage] = useState("")
  const [isTestingSMS, setIsTestingSMS] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)
  const [twilioStatus, setTwilioStatus] = useState<"checking" | "configured" | "not-configured">("checking")

  useEffect(() => {
    // Check Twilio configuration status
    fetch("/api/sms/status")
      .then((res) => res.json())
      .then((data) => {
        setTwilioStatus(data.configured ? "configured" : "not-configured")
      })
      .catch(() => {
        setTwilioStatus("not-configured")
      })
  }, [])

  const handleTestSMS = async () => {
    if (!settings.testPhoneNumber || !testMessage) {
      setTestResult({
        success: false,
        message: "Please enter both phone number and test message",
      })
      return
    }

    setIsTestingSMS(true)
    setTestResult(null)

    try {
      const response = await fetch("/api/sms/test", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phoneNumber: settings.testPhoneNumber,
          message: testMessage,
        }),
      })

      const result = await response.json()

      setTestResult({
        success: result.success,
        message: result.success ? "Test SMS sent successfully!" : result.error || "Failed to send test SMS",
      })
    } catch (error) {
      setTestResult({
        success: false,
        message: "Error sending test SMS",
      })
    } finally {
      setIsTestingSMS(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Twilio Status */}
      <div className="flex items-center justify-between p-4 rounded-lg border">
        <div className="flex items-center space-x-3">
          <MessageSquare className="w-5 h-5 text-blue-600" />
          <div>
            <h3 className="font-medium text-gray-900">SMS Service Status</h3>
            <p className="text-sm text-gray-600">
              {twilioStatus === "checking"
                ? "Checking configuration..."
                : twilioStatus === "configured"
                  ? "Twilio SMS service is configured and ready"
                  : "SMS service not configured. Add Twilio credentials to environment variables."}
            </p>
          </div>
        </div>
        <div className="flex items-center">
          {twilioStatus === "configured" ? (
            <CheckCircle className="w-5 h-5 text-green-600" />
          ) : twilioStatus === "not-configured" ? (
            <XCircle className="w-5 h-5 text-red-600" />
          ) : (
            <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          )}
        </div>
      </div>

      {/* SMS Settings */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="sms-enabled">Enable SMS Notifications</Label>
            <p className="text-sm text-gray-600">Send SMS notifications when students scan QR codes</p>
          </div>
          <Switch
            id="sms-enabled"
            checked={settings.enabled}
            onCheckedChange={(checked) => setSettings({ ...settings, enabled: checked })}
          />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="send-to-students">Send to Students</Label>
            <p className="text-sm text-gray-600">Send notifications to student phone numbers</p>
          </div>
          <Switch
            id="send-to-students"
            checked={settings.sendToStudents}
            onCheckedChange={(checked) => setSettings({ ...settings, sendToStudents: checked })}
            disabled={!settings.enabled}
          />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="send-to-parents">Send to Parents</Label>
            <p className="text-sm text-gray-600">Send notifications to parent/guardian phone numbers</p>
          </div>
          <Switch
            id="send-to-parents"
            checked={settings.sendToParents}
            onCheckedChange={(checked) => setSettings({ ...settings, sendToParents: checked })}
            disabled={!settings.enabled}
          />
        </div>
      </div>

      {/* Test SMS */}
      {twilioStatus === "configured" && (
        <div className="border-t pt-6">
          <h3 className="font-medium text-gray-900 mb-4">Test SMS Functionality</h3>
          <div className="space-y-4">
            <div>
              <Label htmlFor="test-phone">Test Phone Number</Label>
              <Input
                id="test-phone"
                placeholder="09123456789"
                value={settings.testPhoneNumber}
                onChange={(e) => setSettings({ ...settings, testPhoneNumber: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="test-message">Test Message</Label>
              <Textarea
                id="test-message"
                placeholder="This is a test message from the QR Attendance System"
                value={testMessage}
                onChange={(e) => setTestMessage(e.target.value)}
                rows={3}
              />
            </div>

            <Button onClick={handleTestSMS} disabled={isTestingSMS} className="w-full">
              {isTestingSMS ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Sending Test SMS...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Test SMS
                </>
              )}
            </Button>

            {testResult && (
              <div
                className={`p-3 rounded-lg ${
                  testResult.success
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}
              >
                <div className="flex items-center space-x-2">
                  {testResult.success ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  <span className="text-sm">{testResult.message}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Configuration Instructions */}
      {twilioStatus === "not-configured" && (
        <div className="border-t pt-6">
          <h3 className="font-medium text-gray-900 mb-4">SMS Configuration Required</h3>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800 mb-3">
              To enable SMS notifications, add the following environment variables to your project:
            </p>
            <div className="bg-yellow-100 rounded p-3 font-mono text-xs text-yellow-900">
              <div>TWILIO_ACCOUNT_SID=your_account_sid</div>
              <div>TWILIO_AUTH_TOKEN=your_auth_token</div>
              <div>TWILIO_PHONE_NUMBER=your_twilio_phone_number</div>
            </div>
            <p className="text-sm text-yellow-800 mt-3">
              Get these credentials from your{" "}
              <a href="https://console.twilio.com" target="_blank" rel="noopener noreferrer" className="underline">
                Twilio Console
              </a>
              .
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
