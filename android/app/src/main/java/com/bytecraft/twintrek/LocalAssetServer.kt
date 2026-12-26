package com.bytecraft.twintrek

import android.content.Context
import android.net.Uri
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import java.io.IOException
import java.io.InputStream

/**
 * Option A local asset provider for TwinTrek.
 *
 * Serves bundled frontend assets (CSS, JS, images, manifest, Three.js r128, and
 * Google Fonts) directly from APK assets while keeping the WebView origin on the
 * production HTTPS domain so API calls, HTTP-only `sid` cookies, and WSS sockets
 * continue to work with zero backend changes.
 */
class LocalAssetServer(context: Context) {

    private val appContext = context.applicationContext
    private val assetManager = appContext.assets

    fun intercept(request: WebResourceRequest): WebResourceResponse? {
        if (!request.method.equals("GET", ignoreCase = true)) return null
        val uri = request.url ?: return null
        if (!uri.scheme.equals("https", ignoreCase = true)) return null

        val host = uri.host?.lowercase() ?: return null
        val path = uri.path ?: return null

        // 1. Exact external CDN intercepts (Three.js r128 & Google Fonts).
        if (host == CDN_THREE_HOST && path == CDN_THREE_PATH) {
            return openAssetResponse("vendor/three.min.js", "text/javascript")
        }

        if (host == CDN_FONTS_HOST && path == CDN_FONTS_PATH) {
            val family = uri.getQueryParameter("family") ?: return null
            return when {
                family.contains("Cinzel", ignoreCase = true) ||
                    family.contains("Outfit", ignoreCase = true) -> {
                    openAssetResponse("vendor/fonts/cinzel-outfit.css", "text/css")
                }
                family.contains("Baloo", ignoreCase = true) -> {
                    openAssetResponse("vendor/fonts/baloo2.css", "text/css")
                }
                else -> null
            }
        }

        // 2. Same-origin TwinTrek static assets.
        if (host != BuildConfig.GAME_HOST.lowercase()) return null

        return when {
            path == "/logo-192.png" -> {
                openAssetResponse("web/static/images/logo-192.png", "image/png")
            }
            path == "/logo-512.png" -> {
                openAssetResponse("web/static/images/logo-512.png", "image/png")
            }
            path == "/manifest.webmanifest" -> {
                openAssetResponse("web/static/manifest.webmanifest", "application/manifest+json")
            }
            path.startsWith(VIRTUAL_FONTS_PREFIX) -> {
                val fileName = path.removePrefix(VIRTUAL_FONTS_PREFIX)
                if (!isSafeSingleFileName(fileName) || !fileName.endsWith(".woff2")) {
                    null
                } else {
                    openAssetResponse(
                        assetPath = "vendor/fonts/$fileName",
                        mimeType = "font/woff2",
                        extraHeaders = mapOf("Access-Control-Allow-Origin" to GAME_ORIGIN)
                    )
                }
            }
            path.startsWith("/static/") -> {
                val relative = path.removePrefix("/static/")
                if (!isSafeRelativePath(relative)) {
                    null
                } else {
                    openAssetResponse("web/static/$relative", mimeTypeFor(relative))
                }
            }
            else -> null
        }
    }

    /**
     * Returns the bundled TwinTrek homepage HTML augmented with a tiny offline-mode
     * click guard so online-only buttons show a friendly message without modifying
     * any original file under `app/`.
     */
    fun loadOfflineHomepageHtml(): String? {
        return try {
            val baseHtml = assetManager.open("web/templates/index.html")
                .bufferedReader(Charsets.UTF_8)
                .use { it.readText() }
            baseHtml + OFFLINE_GUARD_SCRIPT
        } catch (_: IOException) {
            null
        }
    }

    fun isHomepagePath(uri: Uri?): Boolean {
        if (uri == null) return false
        val path = uri.path ?: "/"
        return path == "/" || path == "/index.html" || path == "/adventure"
    }

    fun isLoginPath(uri: Uri?): Boolean {
        if (uri == null) return false
        val path = uri.path ?: return false
        return path == "/login" || path == "/login.html"
    }

    private fun openAssetResponse(
        assetPath: String,
        mimeType: String,
        extraHeaders: Map<String, String> = emptyMap()
    ): WebResourceResponse? {
        val stream: InputStream = try {
            assetManager.open(assetPath)
        } catch (_: IOException) {
            return null
        }
        val headers = HashMap<String, String>(extraHeaders.size + 1)
        headers["Cache-Control"] = "public, max-age=31536000, immutable"
        headers.putAll(extraHeaders)
        return WebResourceResponse(
            mimeType,
            "UTF-8",
            200,
            "OK",
            headers,
            stream
        )
    }

    private fun isSafeSingleFileName(name: String): Boolean {
        return name.isNotEmpty() && !name.contains('/') && !name.contains('\\') && !name.contains("..")
    }

    private fun isSafeRelativePath(path: String): Boolean {
        return path.isNotEmpty() &&
            !path.startsWith('/') &&
            !path.contains('\\') &&
            !path.contains("..") &&
            !path.contains('\u0000')
    }

    private fun mimeTypeFor(path: String): String {
        val lower = path.lowercase()
        return when {
            lower.endsWith(".js") || lower.endsWith(".mjs") -> "text/javascript"
            lower.endsWith(".css") -> "text/css"
            lower.endsWith(".png") -> "image/png"
            lower.endsWith(".jpg") || lower.endsWith(".jpeg") -> "image/jpeg"
            lower.endsWith(".svg") -> "image/svg+xml"
            lower.endsWith(".webp") -> "image/webp"
            lower.endsWith(".woff2") -> "font/woff2"
            lower.endsWith(".woff") -> "font/woff"
            lower.endsWith(".json") -> "application/json"
            lower.endsWith(".webmanifest") -> "application/manifest+json"
            lower.endsWith(".html") -> "text/html"
            else -> "application/octet-stream"
        }
    }

    private companion object {
        const val CDN_THREE_HOST = "cdnjs.cloudflare.com"
        const val CDN_THREE_PATH = "/ajax/libs/three.js/r128/three.min.js"
        const val CDN_FONTS_HOST = "fonts.googleapis.com"
        const val CDN_FONTS_PATH = "/css2"
        const val VIRTUAL_FONTS_PREFIX = "/__android_assets__/fonts/"
        const val GAME_ORIGIN = "https://${BuildConfig.GAME_HOST}"

        // Only injected into the offline fallback page; never injected when online.
        val OFFLINE_GUARD_SCRIPT = """
            <script>
            (function(){
              window.__twintrekOffline = true;
              var ONLINE_ONLY = '#pub,#create,#join,#pfind,#csend,#vcMic,#psave,#delyes';
              var MSG = 'Internet connection required for this feature.';
              function notify(){
                var d = document.getElementById('info');
                if (d && d.showModal) {
                  var p = d.querySelector('p');
                  if (p) p.textContent = MSG;
                  if (!d.open) d.showModal();
                  return;
                }
                var t = document.getElementById('toast');
                if (t) {
                  t.textContent = MSG;
                  t.style.opacity = '1';
                  setTimeout(function(){ t.textContent = ''; }, 2600);
                  return;
                }
                alert(MSG);
              }
              document.addEventListener('click', function(e){
                if (!window.__twintrekOffline) return;
                if (e.target && e.target.closest && e.target.closest(ONLINE_ONLY)) {
                  e.preventDefault();
                  e.stopPropagation();
                  notify();
                }
              }, true);
            })();
            </script>
        """.trimIndent()
    }
}
