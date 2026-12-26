# TwinTrek WebView ProGuard / R8 rules (to be extended in Stage 6 as needed).
-keepattributes *Annotation*
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
