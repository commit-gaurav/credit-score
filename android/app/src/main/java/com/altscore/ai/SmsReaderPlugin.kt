package com.altscore.ai

import android.Manifest
import android.net.Uri
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.PermissionState
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission
import com.getcapacitor.annotation.PermissionCallback
import java.util.Calendar

/**
 * SmsReaderPlugin — Native Android bridge for AltScore AI.
 *
 * Lets our React code ask the user for SMS permission and scan the phone's
 * SMS inbox from the last 6 months completely offline (no internet needed).
 */
@CapacitorPlugin(
    name = "SmsReader",
    permissions = [
        // Give the dangerous READ_SMS permission a simple alias ("sms")
        Permission(
            alias = "sms",
            strings = [Manifest.permission.READ_SMS]
        )
    ]
)
class SmsReaderPlugin : Plugin() {

    /**
     * Step 1: Check if READ_SMS is already allowed; if not, pop up Android's permission dialog.
     * JavaScript calls: SmsReader.requestSmsPermission()
     */
    @PluginMethod
    fun requestSmsPermission(call: PluginCall) {
        // Check Android's current permission status for our "sms" alias
        if (getPermissionState("sms") == PermissionState.GRANTED) {
            val result = JSObject()
            result.put("granted", true)
            result.put("status", "granted")
            call.resolve(result)
            return
        }

        // Permission not granted yet -> show Android's system popup and send result to smsPermissionCallback
        requestPermissionForAlias("sms", call, "smsPermissionCallback")
    }

    /**
     * Callback invoked automatically by Capacitor right after the user taps "Allow" or "Deny"
     * in Android's system SMS permission popup.
     */
    @PermissionCallback
    private fun smsPermissionCallback(call: PluginCall) {
        val granted = getPermissionState("sms") == PermissionState.GRANTED
        val result = JSObject()
        result.put("granted", granted)
        result.put("status", if (granted) "granted" else "denied")
        call.resolve(result)
    }

    /**
     * Step 2: Read incoming SMS messages from the phone's Inbox for the last 6 months.
     * JavaScript calls: SmsReader.readRecentSms() or SmsReader.readRecentSms({ months: 6 })
     */
    @PluginMethod
    fun readRecentSms(call: PluginCall) {
        // Guard: Never read the inbox if the user hasn't granted READ_SMS permission
        if (getPermissionState("sms") != PermissionState.GRANTED) {
            call.reject(
                "SMS permission is required to scan transaction alerts.",
                "PERMISSION_DENIED"
            )
            return
        }

        // Calculate the exact cutoff time (6 calendar months ago in milliseconds)
        val monthsBack = (call.getInt("months", 6) ?: 6).coerceIn(1, 24)
        val calendar = Calendar.getInstance()
        calendar.add(Calendar.MONTH, -monthsBack)
        val cutoffTimestamp = calendar.timeInMillis

        // Only fetch the 3 fields we need (sender address, message body, and timestamp) to save RAM
        val smsInboxUri = Uri.parse("content://sms/inbox")
        val projection = arrayOf("address", "body", "date")
        val selection = "date >= ?"
        val selectionArgs = arrayOf(cutoffTimestamp.toString())
        val sortOrder = "date DESC"

        val messagesArray = JSArray()

        try {
            // Query Android's SMS database using ContentResolver
            val cursor = context.contentResolver.query(
                smsInboxUri,
                projection,
                selection,
                selectionArgs,
                sortOrder
            )

            // If cursor is null (e.g., restricted device or empty store), return an empty list safely
            if (cursor == null) {
                val emptyResult = JSObject()
                emptyResult.put("messages", messagesArray)
                emptyResult.put("count", 0)
                emptyResult.put("cutoffTimestamp", cutoffTimestamp)
                call.resolve(emptyResult)
                return
            }

            // .use {} guarantees the cursor is automatically closed when finished, preventing memory leaks
            cursor.use { c ->
                val addressIdx = c.getColumnIndex("address")
                val bodyIdx = c.getColumnIndex("body")
                val dateIdx = c.getColumnIndex("date")

                // Walk through each matching SMS row from newest to oldest
                while (c.moveToNext()) {
                    val address = if (addressIdx >= 0) c.getString(addressIdx) ?: "" else ""
                    val body = if (bodyIdx >= 0) c.getString(bodyIdx) ?: "" else ""
                    val date = if (dateIdx >= 0) c.getLong(dateIdx) else 0L

                    // Skip blank rows just in case
                    if (body.isBlank()) continue

                    val smsObject = JSObject()
                    smsObject.put("address", address)
                    smsObject.put("body", body)
                    smsObject.put("date", date)
                    messagesArray.put(smsObject)
                }
            }

            // Send the collected SMS list back across the Capacitor bridge to React
            val result = JSObject()
            result.put("messages", messagesArray)
            result.put("count", messagesArray.length())
            result.put("cutoffTimestamp", cutoffTimestamp)
            call.resolve(result)
        } catch (secEx: SecurityException) {
            call.reject("SMS access was blocked by the OS: ${secEx.message}", "SECURITY_ERROR")
        } catch (ex: Exception) {
            call.reject("Failed to read SMS inbox: ${ex.message}", "READ_ERROR")
        }
    }
}
