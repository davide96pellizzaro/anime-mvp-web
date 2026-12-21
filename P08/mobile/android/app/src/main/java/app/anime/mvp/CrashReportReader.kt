package app.anime.mvp

import android.app.ActivityManager
import android.content.ContentValues
import android.content.Context
import android.os.Build
import android.provider.MediaStore
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * CrashReportReader — usa ApplicationExitInfo (API 30+) per leggere laстория delle
 * mortidel processo (inclusi crash NATIVI/signal che il CrashLogger Java NON cattura)
 * e scaricare la trace su file in Download / cartella-app.
 *
 * Da chiamare ALL'INIZIO di onCreate (prima del caricamento RN): cosi' ad ogni
 * lancio viene salvato il report del CRASH PRECEDENTE, anche se l'app crua subito.
 */
object CrashReportReader {

    private val tsFmt = SimpleDateFormat("yyyyMMdd-HHmmss", Locale.US)
    private val humanFmt = SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US)

    fun dumpPreviousCrashes(context: Context) {
        val appContext = context.applicationContext
        // Marker di lancio: conferma che la nuova build e' installata e la scrittura funziona.
        val launchNote = buildString {
            append("=== ANIME MVP — LAUNCH ===\n")
            append("Time: ").append(humanFmt.format(Date())).append("\n")
            append("Android: ").append(Build.VERSION.RELEASE).append(" (SDK ").append(Build.VERSION.SDK_INT).append(")\n")
        }
        saveText(appContext, "launch-", launchNote)

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) return // ApplicationExitInfo: API 30+
        try {
            val am = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            // userId 0 = utente principale (phone standard). packageName = propria app.
            val exits = am.getHistoricalProcessExitReasons(context.packageName, 0, 16) ?: return
            val sb = StringBuilder()
            sb.append("=== ANIME MVP — EXIT / CRASH HISTORY ===\n")
            sb.append("Generated: ").append(humanFmt.format(Date())).append("\n")
            sb.append("Entries: ").append(exits.size).append("\n\n")
            var idx = 0
            for (info in exits) {
                idx++
                sb.append("--- Entry #$idx ---\n")
                sb.append("Timestamp: ").append(info.timestamp)
                    .append(" (").append(humanFmt.format(Date(info.timestamp))).append(")\n")
                sb.append("Reason code: ").append(info.reason).append("\n")
                val desc = info.description
                if (desc != null) sb.append("Description: ").append(desc).append("\n")
                val trace = info.traceInputStream
                if (trace != null) {
                    sb.append("Trace:\n")
                    try {
                        trace.bufferedReader().use { r ->
                            var line: String? = r.readLine()
                            var count = 0
                            while (line != null && count < 500) {
                                sb.append(line).append("\n")
                                line = r.readLine()
                                count++
                            }
                        }
                    } catch (ignored: Throwable) { }
                }
                sb.append("\n")
            }
            saveText(appContext, "exit-history-", sb.toString())
        } catch (ignored: Throwable) { }
    }

    private fun saveText(context: Context, prefix: String, text: String) {
        val name = "$prefix${tsFmt.format(Date())}.txt"
        // 1) Download pubblica (Android 10+) via MediaStore — no permission.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            try {
                val values = ContentValues().apply {
                    put(MediaStore.Downloads.DISPLAY_NAME, name)
                    put(MediaStore.Downloads.MIME_TYPE, "text/plain")
                }
                val uri = context.contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                if (uri != null) {
                    context.contentResolver.openOutputStream(uri)?.use { it.write(text.toByteArray()) }
                    return
                }
            } catch (ignored: Throwable) { }
        }
        // 2) Fallback: cartella-app esterna.
        try {
            val ext = context.getExternalFilesDir(null)
            if (ext != null) {
                val sub = File(ext, "crash-logs")
                if (!sub.exists()) sub.mkdirs()
                File(sub, name).writeText(text)
                return
            }
        } catch (ignored: Throwable) { }
        // 3) Last resort: internal files dir.
        try {
            val dir = File(context.filesDir, "crash-logs")
            if (!dir.exists()) dir.mkdirs()
            File(dir, name).writeText(text)
        } catch (ignored: Throwable) { }
    }
}