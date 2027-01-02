import java.security.MessageDigest

plugins {
    id("com.android.application")
}

// Same fingerprint the server puts in "?v=" (app/main.py). When they match,
// the app loads the game files from the APK instead of downloading them.
fun gameFilesVersion(): String {
    val digest = MessageDigest.getInstance("MD5")
    for (name in listOf("static", "templates")) {
        val dir = rootProject.file("../app/$name")
        dir.walkTopDown()
            .filter { it.isFile && "__pycache__" !in it.path }
            .map { it.relativeTo(dir).invariantSeparatorsPath to it }
            .sortedWith { a, b -> a.first.replace('/', '\u0001').compareTo(b.first.replace('/', '\u0001')) }
            .forEach { digest.update(it.second.readBytes()) }
    }
    return digest.digest().joinToString("") { "%02x".format(it) }.take(10)
}

android {
    namespace = "com.bytecraft.twintrek"
    compileSdk = 37
    buildToolsVersion = "36.0.0"

    defaultConfig {
        applicationId = "com.bytecraft.twintrek"
        minSdk = 24
        targetSdk = 36
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"

        buildConfigField(
            "String",
            "GAME_HOST",
            "\"defiant-ellynn-goflixbots-c1e5ba2a.cloud.mistral.run\""
        )
        buildConfigField(
            "String",
            "GAME_URL",
            "\"https://defiant-ellynn-goflixbots-c1e5ba2a.cloud.mistral.run/\""
        )
        buildConfigField("String", "ASSET_VERSION", "\"${gameFilesVersion()}\"")
    }

    signingConfigs {
        create("release") {
            val keystoreFile = file("twintrek-release.jks")
            if (keystoreFile.exists()) {
                storeFile = keystoreFile
                storePassword = System.getenv("KEYSTORE_PASSWORD") ?: "twintrek_secure_release_key_2026"
                keyAlias = System.getenv("KEY_ALIAS") ?: "twintrek"
                keyPassword = System.getenv("KEY_PASSWORD") ?: "twintrek_secure_release_key_2026"
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    buildFeatures {
        buildConfig = true
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.core:core-splashscreen:1.0.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.activity:activity-ktx:1.10.1")
    implementation("com.google.android.material:material:1.12.0")
    // WebView utilities (prepared for Stage 5 WebViewAssetLoader as well).
    implementation("androidx.webkit:webkit:1.13.0")
}

val syncWebAssets = tasks.register<Sync>("syncWebAssets") {
    group = "assets"
    description = "Synchronizes frontend web assets from app/ source into android/app/src/main/assets/web/"

    val sourceAppDir = rootProject.file("../app")

    into(layout.projectDirectory.dir("src/main/assets/web"))

    from(sourceAppDir.resolve("templates")) {
        into("templates")
        include("index.html")
    }

    from(sourceAppDir.resolve("static")) {
        into("static")
        exclude("sw.js")
        exclude(".well-known/**")
        exclude("**/*.py")
        exclude("**/*.pyc")
        exclude("**/__pycache__/**")
    }
}

tasks.matching { it.name.startsWith("merge") && it.name.endsWith("Assets") }.configureEach {
    dependsOn(syncWebAssets)
}

tasks.named("preBuild").configure {
    dependsOn(syncWebAssets)
}
