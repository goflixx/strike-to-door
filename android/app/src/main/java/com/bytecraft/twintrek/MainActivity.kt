package com.bytecraft.twintrek

import android.Manifest
import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.pm.ActivityInfo
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import android.net.Uri
import android.net.http.SslError
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import android.view.WindowManager
import android.webkit.CookieManager
import android.webkit.PermissionRequest
import android.webkit.RenderProcessGoneDetail
import android.webkit.SslErrorHandler
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.core.content.ContextCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.google.android.material.button.MaterialButton
import com.google.android.material.dialog.MaterialAlertDialogBuilder
import com.google.android.material.snackbar.Snackbar

/**
 * Fullscreen landscape WebView host for TwinTrek (Stage 5: Offline-First Option A).
 *
 * - Keeps the WebView origin on the production HTTPS domain so API calls, HTTP-only
 *   `sid` cookies, and WSS sockets work without backend changes.
 * - Serves bundled CSS, JS, images, Three.js r128, and Google Fonts from APK assets.
 * - Automatically falls back to the bundled homepage for offline Solo Mode when the
 *   server is unreachable, while keeping online-only features guarded.
 */
class MainActivity : AppCompatActivity() {

    private lateinit var rootContainer: FrameLayout
    private lateinit var webView: WebView
    private lateinit var fullscreenContainer: FrameLayout
    private lateinit var loadingOverlay: LinearLayout
    private lateinit var loadingProgress: ProgressBar
    private lateinit var errorOverlay: LinearLayout
    private lateinit var errorTitle: TextView
    private lateinit var errorMessage: TextView
    private lateinit var retryButton: MaterialButton
    private lateinit var localAssetServer: LocalAssetServer

    private val mainHandler = Handler(Looper.getMainLooper())
    private var connectivityManager: ConnectivityManager? = null
    private var networkCallbackRegistered = false
    private var backOnlineSnackbar: Snackbar? = null

    private var customFullscreenView: View? = null
    private var customFullscreenCallback: WebChromeClient.CustomViewCallback? = null

    private var pendingMicRequest: PermissionRequest? = null
    private var hasMainFrameError = false
    private var rendererCrashed = false
    private var isOfflineFallbackActive = false
    private var isLoadingOfflineHtml = false
    private var clearHistoryOnFinish = false
    private var initialOnlineLoadInFlight = false
    private var lastFailedUrl: String = BuildConfig.GAME_URL
    private var isNetworkError = false
    private var lastAutoRetryAt = 0L

    private val initialLoadTimeoutRunnable = Runnable {
        if (isFinishing || isDestroyed) return@Runnable
        if (initialOnlineLoadInFlight && !isOfflineFallbackActive && !rendererCrashed) {
            initialOnlineLoadInFlight = false
            webView.stopLoading()
            loadOfflineHomepage(showNotice = true)
        }
    }

    private val requestMicPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
            val request = pendingMicRequest
            pendingMicRequest = null
            if (request == null) return@registerForActivityResult

            if (granted) {
                request.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
            } else {
                request.deny()
                Toast.makeText(
                    this,
                    R.string.mic_permission_denied,
                    Toast.LENGTH_LONG
                ).show()
            }
        }

    private val networkCallback = object : ConnectivityManager.NetworkCallback() {
        override fun onAvailable(network: Network) {
            // Brief delay lets routing/DNS settle after exiting Airplane Mode or switching radios.
            mainHandler.postDelayed({
                if (isFinishing || isDestroyed) return@postDelayed
                val now = System.currentTimeMillis()
                if (now - lastAutoRetryAt < AUTO_RETRY_COOLDOWN_MS) return@postDelayed

                if (hasMainFrameError && isNetworkError && !rendererCrashed) {
                    lastAutoRetryAt = now
                    retryLoading()
                } else if (isOfflineFallbackActive && !rendererCrashed) {
                    lastAutoRetryAt = now
                    showBackOnlinePrompt()
                }
            }, AUTO_RETRY_DELAY_MS)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)

        // Reinforce landscape mode and keep screen awake during active play.
        requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        setContentView(R.layout.activity_main)
        applyImmersiveFullscreen()

        rootContainer = findViewById(R.id.root_container)
        webView = findViewById(R.id.game_webview)
        fullscreenContainer = findViewById(R.id.fullscreen_container)
        loadingOverlay = findViewById(R.id.loading_overlay)
        loadingProgress = findViewById(R.id.loading_progress)
        errorOverlay = findViewById(R.id.error_overlay)
        errorTitle = findViewById(R.id.error_title)
        errorMessage = findViewById(R.id.error_message)
        retryButton = findViewById(R.id.retry_button)

        localAssetServer = LocalAssetServer(this)
        connectivityManager = getSystemService(ConnectivityManager::class.java)

        retryButton.setOnClickListener { retryLoading() }
        setupBackNavigation()
        configureWebView()

        if (savedInstanceState != null) {
            isOfflineFallbackActive = savedInstanceState.getBoolean(KEY_OFFLINE_MODE, false)
            val restored = webView.restoreState(savedInstanceState)
            if (restored != null) {
                hideLoadingOverlay()
            } else {
                loadGameUrl(BuildConfig.GAME_URL)
            }
        } else {
            loadGameUrl(BuildConfig.GAME_URL)
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebView() {
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)

        val cookieManager = CookieManager.getInstance()
        cookieManager.setAcceptCookie(true)
        cookieManager.setAcceptThirdPartyCookies(webView, false)

        with(webView.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = false
            cacheMode = WebSettings.LOAD_DEFAULT
            useWideViewPort = true
            loadWithOverviewMode = true

            // Keep game viewport consistent across Android devices.
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            textZoom = 100

            // Security hardening: HTTPS only, no unnecessary local/content file access.
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            allowFileAccess = false
            allowContentAccess = false
            @Suppress("DEPRECATION")
            allowFileAccessFromFileURLs = false
            @Suppress("DEPRECATION")
            allowUniversalAccessFromFileURLs = false
            javaScriptCanOpenWindowsAutomatically = false
            setSupportMultipleWindows(false)
        }

        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null)
        webView.isVerticalScrollBarEnabled = false
        webView.isHorizontalScrollBarEnabled = false

        webView.webViewClient = TwinTrekWebViewClient()
        webView.webChromeClient = TwinTrekWebChromeClient()
    }

    private fun loadGameUrl(url: String) {
        cancelInitialLoadTimeout()
        dismissBackOnlinePrompt()

        val uri = Uri.parse(url)
        if (!isOnline()) {
            if (localAssetServer.isHomepagePath(uri)) {
                loadOfflineHomepage(showNotice = true)
            } else {
                Toast.makeText(this, R.string.internet_required_feature, Toast.LENGTH_SHORT).show()
            }
            return
        }

        hasMainFrameError = false
        isNetworkError = false
        isOfflineFallbackActive = false
        isLoadingOfflineHtml = false
        errorOverlay.visibility = View.GONE
        showLoadingOverlay()

        if (localAssetServer.isHomepagePath(uri)) {
            initialOnlineLoadInFlight = true
            mainHandler.postDelayed(initialLoadTimeoutRunnable, INITIAL_LOAD_TIMEOUT_MS)
        }
        webView.loadUrl(url)
    }

    /**
     * Loads the bundled TwinTrek homepage using the production HTTPS origin as base URL.
     * This preserves the exact same `localStorage` partition and relative API/WS URLs
     * without switching to `file://` or `appassets.androidplatform.net`.
     */
    private fun loadOfflineHomepage(showNotice: Boolean) {
        cancelInitialLoadTimeout()
        val offlineHtml = localAssetServer.loadOfflineHomepageHtml()
        if (offlineHtml == null) {
            showErrorOverlay(
                titleRes = R.string.error_title,
                messageRes = R.string.error_offline_message,
                networkFailure = true
            )
            return
        }

        hasMainFrameError = false
        isNetworkError = false
        isOfflineFallbackActive = true
        isLoadingOfflineHtml = true
        clearHistoryOnFinish = true
        errorOverlay.visibility = View.GONE
        showLoadingOverlay()

        webView.loadDataWithBaseURL(
            BuildConfig.GAME_URL,
            offlineHtml,
            "text/html",
            "UTF-8",
            BuildConfig.GAME_URL
        )

        mainHandler.postDelayed({
            if (!hasMainFrameError && isOfflineFallbackActive) {
                hideLoadingOverlay()
            }
        }, 800L)

        if (showNotice) {
            Toast.makeText(this, R.string.offline_mode_notice, Toast.LENGTH_LONG).show()
        }
    }

    private fun cancelInitialLoadTimeout() {
        initialOnlineLoadInFlight = false
        mainHandler.removeCallbacks(initialLoadTimeoutRunnable)
    }

    private fun retryLoading() {
        if (rendererCrashed) {
            rendererCrashed = false
            recreate()
            return
        }
        val targetUrl = if (isTrustedGameUrl(Uri.parse(lastFailedUrl))) {
            lastFailedUrl
        } else {
            BuildConfig.GAME_URL
        }
        loadGameUrl(targetUrl)
    }

    private fun showBackOnlinePrompt() {
        if (backOnlineSnackbar?.isShown == true) return
        // Do not force-reload while the user may be playing Solo Mode.
        // Anchor near the top so bottom touch controls are never covered.
        val snackbar = Snackbar.make(
            rootContainer,
            R.string.back_online_prompt,
            Snackbar.LENGTH_LONG
        ).setAction(R.string.connect_online) {
            loadGameUrl(BuildConfig.GAME_URL)
        }
        val params = snackbar.view.layoutParams
        if (params is FrameLayout.LayoutParams) {
            params.gravity = android.view.Gravity.TOP or android.view.Gravity.CENTER_HORIZONTAL
            params.topMargin = (16 * resources.displayMetrics.density).toInt()
            snackbar.view.layoutParams = params
        }
        snackbar.show()
        backOnlineSnackbar = snackbar
    }

    private fun dismissBackOnlinePrompt() {
        backOnlineSnackbar?.dismiss()
        backOnlineSnackbar = null
    }

    private fun isTrustedGameUrl(uri: Uri?): Boolean {
        if (uri == null) return false
        val scheme = uri.scheme?.lowercase() ?: return false
        val host = uri.host?.lowercase() ?: return false
        val portOk = uri.port == -1 || uri.port == 443
        return scheme == "https" && host == BuildConfig.GAME_HOST.lowercase() && portOk
    }

    private fun isOnline(): Boolean {
        val cm = connectivityManager ?: return false
        val activeNetwork = cm.activeNetwork ?: return false
        val caps = cm.getNetworkCapabilities(activeNetwork) ?: return false
        // Rely on NET_CAPABILITY_INTERNET instead of NET_CAPABILITY_VALIDATED so
        // emulators, VPNs, and proxies where captive-portal checks fail can still connect;
        // real connectivity failures are caught by onReceivedError / timeout fallback.
        return caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }

    private fun openExternalUri(uri: Uri) {
        val scheme = uri.scheme?.lowercase() ?: return
        if (scheme != "https" && scheme != "mailto" && scheme != "tel") {
            return
        }
        try {
            startActivity(Intent(Intent.ACTION_VIEW, uri).apply {
                addCategory(Intent.CATEGORY_BROWSABLE)
            })
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(this, R.string.open_in_browser_error, Toast.LENGTH_SHORT).show()
        }
    }

    private fun showLoadingOverlay() {
        loadingProgress.progress = 10
        loadingOverlay.visibility = View.VISIBLE
    }

    private fun hideLoadingOverlay() {
        loadingOverlay.visibility = View.GONE
        if (!hasMainFrameError && customFullscreenView == null) {
            webView.visibility = View.VISIBLE
        }
    }

    private fun showErrorOverlay(titleRes: Int, messageRes: Int, networkFailure: Boolean) {
        cancelInitialLoadTimeout()
        dismissBackOnlinePrompt()
        hasMainFrameError = true
        isNetworkError = networkFailure
        hideLoadingOverlay()
        // Hide the underlying WebView so Chromium's built-in error page is never
        // exposed visually or to accessibility services.
        webView.visibility = View.INVISIBLE
        errorTitle.setText(titleRes)
        errorMessage.setText(messageRes)
        errorOverlay.visibility = View.VISIBLE
    }

    private fun applyImmersiveFullscreen() {
        WindowCompat.setDecorFitsSystemWindows(window, false)
        val controller = WindowCompat.getInsetsController(window, window.decorView)
        controller.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        controller.hide(WindowInsetsCompat.Type.systemBars())
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (customFullscreenView != null) {
                    hideCustomFullscreenView()
                    return
                }
                if (errorOverlay.visibility != View.VISIBLE &&
                    !isOfflineFallbackActive &&
                    webView.canGoBack()
                ) {
                    webView.goBack()
                    return
                }
                showExitConfirmationDialog()
            }
        })
    }

    private fun showExitConfirmationDialog() {
        MaterialAlertDialogBuilder(this)
            .setTitle(R.string.exit_title)
            .setMessage(R.string.exit_message)
            .setNegativeButton(R.string.exit_cancel, null)
            .setPositiveButton(R.string.exit_confirm) { _, _ -> finish() }
            .show()
    }

    private fun hideCustomFullscreenView() {
        val view = customFullscreenView ?: return
        fullscreenContainer.removeView(view)
        fullscreenContainer.visibility = View.GONE
        if (!hasMainFrameError) {
            webView.visibility = View.VISIBLE
        }
        customFullscreenView = null
        customFullscreenCallback?.onCustomViewHidden()
        customFullscreenCallback = null
        applyImmersiveFullscreen()
    }

    private fun handlePermissionRequest(request: PermissionRequest) {
        val origin = request.origin
        val requestedAudio = request.resources.contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)

        if (!isTrustedGameUrl(origin) || !requestedAudio) {
            request.deny()
            return
        }

        val hasMicPermission = ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.RECORD_AUDIO
        ) == PackageManager.PERMISSION_GRANTED

        if (hasMicPermission) {
            request.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
        } else {
            pendingMicRequest?.deny()
            pendingMicRequest = request
            requestMicPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
        }
    }

    private inner class TwinTrekWebViewClient : WebViewClient() {

        override fun shouldInterceptRequest(
            view: WebView?,
            request: WebResourceRequest?
        ): WebResourceResponse? {
            if (request == null) return null
            return localAssetServer.intercept(request)
        }

        override fun shouldOverrideUrlLoading(
            view: WebView?,
            request: WebResourceRequest?
        ): Boolean {
            val uri = request?.url ?: return true
            if (isTrustedGameUrl(uri)) {
                // Keep online-only login page from breaking offline Solo Mode.
                if (localAssetServer.isLoginPath(uri) && !isOnline()) {
                    Toast.makeText(
                        this@MainActivity,
                        R.string.internet_required_feature,
                        Toast.LENGTH_SHORT
                    ).show()
                    return true
                }
                // User explicitly navigated to the production homepage/login online.
                if (localAssetServer.isHomepagePath(uri) && isOfflineFallbackActive && !isOnline()) {
                    loadOfflineHomepage(showNotice = false)
                    return true
                }
                return false
            }
            openExternalUri(uri)
            return true
        }

        override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
            super.onPageStarted(view, url, favicon)
            if (url != null && isTrustedGameUrl(Uri.parse(url))) {
                lastFailedUrl = url
            }
            if (!hasMainFrameError) {
                showLoadingOverlay()
            }
        }

        override fun onPageFinished(view: WebView?, url: String?) {
            super.onPageFinished(view, url)
            cancelInitialLoadTimeout()
            CookieManager.getInstance().flush()
            if (isLoadingOfflineHtml) {
                isLoadingOfflineHtml = false
            }
            if (clearHistoryOnFinish) {
                clearHistoryOnFinish = false
                view?.clearHistory()
            }
            if (!hasMainFrameError) {
                hideLoadingOverlay()
            }
            applyImmersiveFullscreen()
        }

        override fun onReceivedError(
            view: WebView?,
            request: WebResourceRequest?,
            error: WebResourceError?
        ) {
            super.onReceivedError(view, request, error)
            if (request?.isForMainFrame != true) return

            cancelInitialLoadTimeout()
            val failedUri = request.url
            lastFailedUrl = failedUri?.toString() ?: BuildConfig.GAME_URL

            // Automatically open offline Solo Mode instead of blocking the user.
            if (localAssetServer.isHomepagePath(failedUri)) {
                loadOfflineHomepage(showNotice = true)
                return
            }
            if (localAssetServer.isLoginPath(failedUri)) {
                Toast.makeText(
                    this@MainActivity,
                    R.string.internet_required_feature,
                    Toast.LENGTH_LONG
                ).show()
                loadOfflineHomepage(showNotice = false)
                return
            }

            showErrorOverlay(
                titleRes = R.string.error_title,
                messageRes = R.string.error_offline_message,
                networkFailure = true
            )
        }

        override fun onReceivedHttpError(
            view: WebView?,
            request: WebResourceRequest?,
            errorResponse: WebResourceResponse?
        ) {
            super.onReceivedHttpError(view, request, errorResponse)
            val statusCode = errorResponse?.statusCode ?: return
            if (request?.isForMainFrame != true || statusCode < 500) return

            cancelInitialLoadTimeout()
            val failedUri = request.url
            lastFailedUrl = failedUri?.toString() ?: BuildConfig.GAME_URL

            if (localAssetServer.isHomepagePath(failedUri)) {
                loadOfflineHomepage(showNotice = true)
                return
            }

            showErrorOverlay(
                titleRes = R.string.error_title,
                messageRes = R.string.error_server_message,
                networkFailure = false
            )
        }

        override fun onReceivedSslError(
            view: WebView?,
            handler: SslErrorHandler?,
            error: SslError?
        ) {
            // Never bypass SSL certificate verification.
            handler?.cancel()
            showErrorOverlay(
                titleRes = R.string.error_title,
                messageRes = R.string.error_ssl_message,
                networkFailure = false
            )
        }

        override fun onRenderProcessGone(
            view: WebView?,
            detail: RenderProcessGoneDetail?
        ): Boolean {
            cancelInitialLoadTimeout()
            rendererCrashed = true
            pendingMicRequest?.deny()
            pendingMicRequest = null
            showErrorOverlay(
                titleRes = R.string.error_title,
                messageRes = R.string.error_renderer_message,
                networkFailure = false
            )
            return true
        }
    }

    private inner class TwinTrekWebChromeClient : WebChromeClient() {

        override fun onProgressChanged(view: WebView?, newProgress: Int) {
            super.onProgressChanged(view, newProgress)
            loadingProgress.progress = newProgress.coerceIn(10, 100)
            if (newProgress >= 100 && !hasMainFrameError) {
                cancelInitialLoadTimeout()
                hideLoadingOverlay()
            }
        }

        override fun onPermissionRequest(request: PermissionRequest?) {
            if (request == null) return
            mainHandler.post {
                if (isFinishing || isDestroyed) {
                    request.deny()
                    return@post
                }
                handlePermissionRequest(request)
            }
        }

        override fun onPermissionRequestCanceled(request: PermissionRequest?) {
            if (pendingMicRequest == request) {
                pendingMicRequest = null
            }
        }

        override fun onShowCustomView(view: View?, callback: CustomViewCallback?) {
            if (view == null) return
            if (customFullscreenView != null) {
                callback?.onCustomViewHidden()
                return
            }
            customFullscreenView = view
            customFullscreenCallback = callback
            webView.visibility = View.GONE
            fullscreenContainer.addView(view)
            fullscreenContainer.visibility = View.VISIBLE
            applyImmersiveFullscreen()
        }

        override fun onHideCustomView() {
            hideCustomFullscreenView()
        }
    }

    override fun onStart() {
        super.onStart()
        registerNetworkCallback()
    }

    override fun onResume() {
        super.onResume()
        applyImmersiveFullscreen()
        if (!rendererCrashed) {
            webView.onResume()
        }
    }

    override fun onPause() {
        cancelInitialLoadTimeout()
        if (!rendererCrashed) {
            webView.onPause()
        }
        CookieManager.getInstance().flush()
        super.onPause()
    }

    override fun onStop() {
        unregisterNetworkCallback()
        super.onStop()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            applyImmersiveFullscreen()
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        outState.putBoolean(KEY_OFFLINE_MODE, isOfflineFallbackActive)
        if (!rendererCrashed) {
            webView.saveState(outState)
        }
    }

    override fun onDestroy() {
        cancelInitialLoadTimeout()
        dismissBackOnlinePrompt()
        pendingMicRequest?.deny()
        pendingMicRequest = null
        mainHandler.removeCallbacksAndMessages(null)
        unregisterNetworkCallback()
        if (customFullscreenView != null) {
            hideCustomFullscreenView()
        }
        if (!rendererCrashed) {
            (webView.parent as? FrameLayout)?.removeView(webView)
            webView.stopLoading()
            webView.webChromeClient = null
            webView.destroy()
        }
        super.onDestroy()
    }

    private fun registerNetworkCallback() {
        if (networkCallbackRegistered) return
        val cm = connectivityManager ?: return
        val request = NetworkRequest.Builder()
            .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            .build()
        try {
            cm.registerNetworkCallback(request, networkCallback)
            networkCallbackRegistered = true
        } catch (_: SecurityException) {
            // Ignored; ACCESS_NETWORK_STATE is declared in the manifest.
        }
    }

    private fun unregisterNetworkCallback() {
        if (!networkCallbackRegistered) return
        try {
            connectivityManager?.unregisterNetworkCallback(networkCallback)
        } catch (_: IllegalArgumentException) {
            // Already unregistered.
        } finally {
            networkCallbackRegistered = false
        }
    }

    private companion object {
        const val AUTO_RETRY_COOLDOWN_MS = 4000L
        const val AUTO_RETRY_DELAY_MS = 1000L
        const val INITIAL_LOAD_TIMEOUT_MS = 12_000L
        const val KEY_OFFLINE_MODE = "offline_fallback_active"
    }
}
