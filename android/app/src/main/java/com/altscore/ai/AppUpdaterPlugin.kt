package com.altscore.ai

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.FileProvider
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

/**
 * AppUpdaterPlugin — In-app GitHub Releases APK downloader & installer for CredMitra.
 *
 * Downloads the update APK directly into the app's private cache directory
 * (no Chrome browser tab and no external storage permissions required) and launches
 * Android's built-in package installer sheet.
 */
@CapacitorPlugin(name = "AppUpdater")
class AppUpdaterPlugin : Plugin() {

    private val downloadExecutor = Executors.newSingleThreadExecutor()

    @PluginMethod
    fun downloadAndInstall(call: PluginCall) {
        val rawUrl = call.getString("url")?.trim().orEmpty()
        val rawFilename = call.getString("filename")?.trim().orEmpty().ifEmpty { "CredMitra-update.apk" }
        val safeFilename = rawFilename.replace(Regex("[^a-zA-Z0-9._-]"), "_")

        val isTrustedUrl =
            rawUrl.startsWith("https://github.com/") ||
                rawUrl.startsWith("https://objects.githubusercontent.com/") ||
                rawUrl.startsWith("https://release-assets.githubusercontent.com/")

        if (!isTrustedUrl) {
            call.reject("Blocked untrusted update URL.", "UNTRUSTED_URL")
            return
        }

        downloadExecutor.execute {
            try {
                // Keep updates strictly in app-private cache and remove older cached APKs
                val updatesDir = File(context.cacheDir, "updates").apply { mkdirs() }
                updatesDir.listFiles()?.forEach { oldFile ->
                    if (oldFile.name.endsWith(".apk")) oldFile.delete()
                }

                val apkFile = File(updatesDir, safeFilename)
                downloadFollowingRedirects(rawUrl, apkFile)

                if (!apkFile.exists() || apkFile.length() < 100_000L) {
                    throw IllegalStateException("Downloaded APK file appears incomplete.")
                }

                // On Android 8.0+, user must toggle "Install unknown apps" for CredMitra once
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
                    !context.packageManager.canRequestPackageInstalls()
                ) {
                    val permIntent = Intent(
                        Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:${context.packageName}")
                    ).apply {
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    context.startActivity(permIntent)

                    val permResult = JSObject().apply {
                        put("started", false)
                        put("needsInstallPermission", true)
                        put(
                            "message",
                            "Update downloaded! Enable 'Allow from this source' for CredMitra, then tap Download Update again to install."
                        )
                    }
                    call.resolve(permResult)
                    return@execute
                }

                val apkUri = FileProvider.getUriForFile(
                    context,
                    "${context.packageName}.fileprovider",
                    apkFile
                )

                val installIntent = Intent(Intent.ACTION_VIEW).apply {
                    setDataAndType(apkUri, "application/vnd.android.package-archive")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                }
                context.startActivity(installIntent)

                val okResult = JSObject().apply {
                    put("started", true)
                    put("needsInstallPermission", false)
                    put("message", "Update ready — tap Update in the Android installer popup.")
                }
                call.resolve(okResult)
            } catch (e: Exception) {
                call.reject("In-app update failed: ${e.message}", "UPDATE_ERROR")
            }
        }
    }

    private fun downloadFollowingRedirects(startUrl: String, targetFile: File) {
        var currentUrl = startUrl
        var redirects = 0
        var connection: HttpURLConnection? = null

        try {
            while (redirects < 6) {
                val url = URL(currentUrl)
                connection = (url.openConnection() as HttpURLConnection).apply {
                    instanceFollowRedirects = false
                    connectTimeout = 15_000
                    readTimeout = 30_000
                    setRequestProperty("Accept", "application/octet-stream")
                }

                val code = connection.responseCode
                if (code in 300..399) {
                    val location = connection.getHeaderField("Location")
                        ?: throw IllegalStateException("Redirect missing Location header.")
                    val nextUrl = URL(url, location).toString()
                    if (!nextUrl.startsWith("https://")) {
                        throw IllegalStateException("Blocked non-HTTPS update redirect.")
                    }
                    connection.disconnect()
                    currentUrl = nextUrl
                    redirects += 1
                    continue
                }

                if (code !in 200..299) {
                    throw IllegalStateException("Server returned HTTP $code while downloading update.")
                }

                connection.inputStream.use { input ->
                    FileOutputStream(targetFile).use { output ->
                        val buffer = ByteArray(16 * 1024)
                        while (true) {
                            val read = input.read(buffer)
                            if (read == -1) break
                            output.write(buffer, 0, read)
                        }
                        output.flush()
                    }
                }
                return
            }
            throw IllegalStateException("Too many redirects while fetching update.")
        } finally {
            connection?.disconnect()
        }
    }
}
