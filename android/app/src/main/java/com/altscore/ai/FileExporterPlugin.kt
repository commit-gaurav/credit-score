package com.altscore.ai

import android.content.ContentValues
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.util.Base64
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.io.File
import java.io.FileOutputStream

/**
 * FileExporterPlugin — Native Android Downloads saver for CredMitra.
 *
 * Saves PDFs and CSV reports directly into the phone's public Downloads folder
 * via MediaStore.Downloads (no legacy storage permissions needed on Android 10+).
 */
@CapacitorPlugin(name = "FileExporter")
class FileExporterPlugin : Plugin() {

    @PluginMethod
    fun saveToDownloads(call: PluginCall) {
        val rawFilename = call.getString("filename")?.trim().orEmpty()
        val mimeType = call.getString("mimeType")?.trim().orEmpty().ifEmpty { "application/pdf" }
        val base64Data = call.getString("base64Data")?.trim().orEmpty()

        if (rawFilename.isEmpty() || base64Data.isEmpty()) {
            call.reject("Missing filename or file content.", "INVALID_ARGS")
            return
        }

        // Sanitize filename to prevent path traversal
        val safeFilename = rawFilename.replace(Regex("[\\\\/:*?\"<>|]"), "_")

        val bytes: ByteArray = try {
            val cleanBase64 = base64Data.substringAfter("base64,", base64Data)
            Base64.decode(cleanBase64, Base64.DEFAULT)
        } catch (e: Exception) {
            call.reject("Could not decode file data: ${e.message}", "DECODE_ERROR")
            return
        }

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val resolver = context.contentResolver
                val values = ContentValues().apply {
                    put(MediaStore.Downloads.DISPLAY_NAME, safeFilename)
                    put(MediaStore.Downloads.MIME_TYPE, mimeType)
                    put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                    put(MediaStore.Downloads.IS_PENDING, 1)
                }

                val uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                    ?: throw IllegalStateException("Could not create Downloads entry.")

                try {
                    resolver.openOutputStream(uri)?.use { out ->
                        out.write(bytes)
                        out.flush()
                    } ?: throw IllegalStateException("Could not open Downloads stream.")

                    val completeValues = ContentValues().apply {
                        put(MediaStore.Downloads.IS_PENDING, 0)
                    }
                    resolver.update(uri, completeValues, null, null)
                } catch (writeErr: Exception) {
                    // Remove incomplete pending entry if writing failed
                    resolver.delete(uri, null, null)
                    throw writeErr
                }

                val result = JSObject().apply {
                    put("saved", true)
                    put("filename", safeFilename)
                    put("location", "Downloads/$safeFilename")
                    put("uri", uri.toString())
                }
                call.resolve(result)
                return
            }

            // Fallback for Android 9 and earlier
            @Suppress("DEPRECATION")
            val downloadsDir =
                Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
                    ?: context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS)
                    ?: context.filesDir
            if (!downloadsDir.exists()) downloadsDir.mkdirs()

            val targetFile = File(downloadsDir, safeFilename)
            FileOutputStream(targetFile).use { out ->
                out.write(bytes)
                out.flush()
            }

            val result = JSObject().apply {
                put("saved", true)
                put("filename", safeFilename)
                put("location", targetFile.absolutePath)
                put("uri", targetFile.toURI().toString())
            }
            call.resolve(result)
        } catch (e: Exception) {
            call.reject("Failed to save file to Downloads: ${e.message}", "SAVE_ERROR")
        }
    }
}
