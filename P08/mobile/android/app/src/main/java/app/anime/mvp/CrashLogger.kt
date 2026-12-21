package app.anime.mvp

import android.content.ContentValues
import android.content.Context
import android.os.Build
import android.provider.MediaStore
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * CrashLogger — cattura le uncaught exception (Java/Kotlin) e le salva su file
 * nella cartella Download del telefono (Android 10+ via MediaStore) con fallback
 * sulla cartella-app esterna (sempre accessibile, no permission).
 *
 * Utile per诊断 le-crash-istantanei senza PC/logcat: il log resta sul telefono.
 * Nota: un crash puramente nativo (signal SIGSEGV in C++) NON passa da questo
 * handler; per quelli serve comunque logcat/tombstone.
 */
object CrashLogger {

    fun install(context: Context) {
        val appContext = context.applicationContext
        val previous = Thread.getDefaultUncaughtExceptionHandler()
        Thread.setDefaultUncaughtExceptionHandler { thread, ex ->
            try {
                writeLog(appContext, "crash-", buildReport(thread, ex))
            } catch (ignored: Throwable) {
                // non far mai fallire il logging: la crash-report deve solo attempt
            }
            // preserves original behaviour (process termination / crash dialog)
            try { previous?.uncaughtException(thread, ex) } catch (ignored: Throwable) { }
        }
    }

    private fun buildReport(thread: Thread, ex: Throwable): String {
        val sb = StringBuilder()
        sb.append("=== ANIME MVP — CRASH REPORT ===\n")
        sb.append("Time: ").append(SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US).format(Date())).append("\n")
        sb.append("Thread: ").append(thread.name).append("\n")
        sb.append("Android: ").append(Build.VERSION.RELEASE).append(" (SDK ").append(Build.VERSION.SDK_INT).append(")\n")
        sb.append("Brand/Device: ").append(Build.BRAND).append(" ").append(Build.MODEL).append("\n")
        sb.append("\n--- Exception ---\n")
        sb.append(ex.toString()).append("\n")
        sb.append("\n--- Stack trace ---\n")
        for (s in (ex.stackTrace ?: emptyArray())) sb.append(s.toString()).append("\n")
        sb.append("\n--- Cause chain ---\n")
        var cause: Throwable? = ex
        var depth = 0
        while (cause != null && depth < 12) {
            sb.append(cause.toString()).append("\n")
            cause = cause.cause
            depth++
        }
        return sb.toString()
    }

    private fun writeLog(context: Context, prefix: String, text: String) {
        val ts = SimpleDateFormat("yyyyMMdd-HHmmss", Locale.US).format(Date())
        val name = "$prefix$ts.txt"

        // 1) Cartella Download pubblica (Android 10+/Q) via MediaStore — no permission.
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

        // 2) Fallback: cartella-app esterna (sempre accessibile, nessuna permission).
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