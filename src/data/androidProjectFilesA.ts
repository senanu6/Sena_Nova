export interface ProjectFile {
  path: string;
  module: string;
  language: 'kotlin' | 'toml' | 'xml' | 'md' | 'properties' | 'm3u';
  phase: string;
  description: string;
  content: string;
}

export const ANDROID_FILES_CORE: ProjectFile[] = [
  {
    path: 'settings.gradle.kts',
    module: 'root',
    language: 'kotlin',
    phase: 'Phase 1',
    description: '14-module Gradle workspace definition',
    content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "SenaNova"

include(
    ":app",
    ":core-common",
    ":core-ui",
    ":core-network",
    ":core-database",
    ":core-player",
    ":feature-onboarding",
    ":feature-home",
    ":feature-live-tv",
    ":feature-movies",
    ":feature-series",
    ":feature-epg",
    ":feature-search",
    ":feature-settings"
)`,
  },
  {
    path: 'build.gradle.kts',
    module: 'root',
    language: 'kotlin',
    phase: 'Phase 1',
    description: 'Root Gradle plugin declarations',
    content: `plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.android.library) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
    alias(libs.plugins.kotlin.serialization) apply false
    alias(libs.plugins.hilt) apply false
    alias(libs.plugins.ksp) apply false
}`,
  },
  {
    path: 'gradle/libs.versions.toml',
    module: 'root',
    language: 'toml',
    phase: 'Phase 1',
    description: 'Centralized Gradle version catalog with compatible stable dependencies',
    content: `[versions]
agp = "8.8.2"
kotlin = "2.1.10"
ksp = "2.1.10-1.0.30"
coreKtx = "1.15.0"
lifecycle = "2.8.7"
activityCompose = "1.10.1"
composeBom = "2025.02.00"
tvCompose = "1.0.0"
navigation = "2.8.8"
hilt = "2.55"
hiltNavigation = "1.2.0"
room = "2.6.1"
paging = "3.3.6"
retrofit = "2.11.0"
okhttp = "4.12.0"
serialization = "1.8.0"
media3 = "1.5.1"
datastore = "1.1.3"
coil = "2.7.0"
work = "2.10.0"
securityCrypto = "1.1.0-alpha06"
coroutines = "1.10.1"
junit = "4.13.2"
turbine = "1.2.0"
mockk = "1.13.16"
androidxTestExt = "1.2.1"
espresso = "3.6.1"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-lifecycle-runtime = { group = "androidx.lifecycle", name = "lifecycle-runtime-compose", version.ref = "lifecycle" }
androidx-lifecycle-viewmodel = { group = "androidx.lifecycle", name = "lifecycle-viewmodel-compose", version.ref = "lifecycle" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }

compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
compose-ui = { group = "androidx.compose.ui", name = "ui" }
compose-foundation = { group = "androidx.compose.foundation", name = "foundation" }
compose-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
compose-material3 = { group = "androidx.compose.material3", name = "material3" }
compose-material-icons = { group = "androidx.compose.material", name = "material-icons-extended" }
compose-tv-foundation = { group = "androidx.tv", name = "tv-foundation", version.ref = "tvCompose" }
compose-tv-material = { group = "androidx.tv", name = "tv-material", version.ref = "tvCompose" }
compose-ui-test = { group = "androidx.compose.ui", name = "ui-test-junit4" }

navigation-compose = { group = "androidx.navigation", name = "navigation-compose", version.ref = "navigation" }

hilt-android = { group = "com.google.dagger", name = "hilt-android", version.ref = "hilt" }
hilt-compiler = { group = "com.google.dagger", name = "hilt-compiler", version.ref = "hilt" }
hilt-androidx-compiler = { group = "androidx.hilt", name = "hilt-compiler", version.ref = "hiltNavigation" }
hilt-navigation-compose = { group = "androidx.hilt", name = "hilt-navigation-compose", version.ref = "hiltNavigation" }
hilt-work = { group = "androidx.hilt", name = "hilt-work", version.ref = "hiltNavigation" }

room-runtime = { group = "androidx.room", name = "room-runtime", version.ref = "room" }
room-ktx = { group = "androidx.room", name = "room-ktx", version.ref = "room" }
room-paging = { group = "androidx.room", name = "room-paging", version.ref = "room" }
room-compiler = { group = "androidx.room", name = "room-compiler", version.ref = "room" }
room-testing = { group = "androidx.room", name = "room-testing", version.ref = "room" }

paging-runtime = { group = "androidx.paging", name = "paging-runtime", version.ref = "paging" }
paging-compose = { group = "androidx.paging", name = "paging-compose", version.ref = "paging" }

retrofit-core = { group = "com.squareup.retrofit2", name = "retrofit", version.ref = "retrofit" }
retrofit-serialization = { group = "com.squareup.retrofit2", name = "converter-kotlinx-serialization", version.ref = "retrofit" }
okhttp-core = { group = "com.squareup.okhttp3", name = "okhttp", version.ref = "okhttp" }
okhttp-logging = { group = "com.squareup.okhttp3", name = "logging-interceptor", version.ref = "okhttp" }
kotlinx-serialization-json = { group = "org.jetbrains.kotlinx", name = "kotlinx-serialization-json", version.ref = "serialization" }
kotlinx-coroutines-android = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-android", version.ref = "coroutines" }
kotlinx-coroutines-test = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-test", version.ref = "coroutines" }

media3-exoplayer = { group = "androidx.media3", name = "media3-exoplayer", version.ref = "media3" }
media3-hls = { group = "androidx.media3", name = "media3-exoplayer-hls", version.ref = "media3" }
media3-dash = { group = "androidx.media3", name = "media3-exoplayer-dash", version.ref = "media3" }
media3-ui = { group = "androidx.media3", name = "media3-ui", version.ref = "media3" }
media3-session = { group = "androidx.media3", name = "media3-session", version.ref = "media3" }
media3-datasource-okhttp = { group = "androidx.media3", name = "media3-datasource-okhttp", version.ref = "media3" }

datastore-preferences = { group = "androidx.datastore", name = "datastore-preferences", version.ref = "datastore" }
coil-compose = { group = "io.coil-kt", name = "coil-compose", version.ref = "coil" }
work-runtime = { group = "androidx.work", name = "work-runtime-ktx", version.ref = "work" }
security-crypto = { group = "androidx.security", name = "security-crypto", version.ref = "securityCrypto" }

junit = { group = "junit", name = "junit", version.ref = "junit" }
turbine = { group = "app.cash.turbine", name = "turbine", version.ref = "turbine" }
mockk = { group = "io.mockk", name = "mockk", version.ref = "mockk" }
androidx-test-ext = { group = "androidx.test.ext", name = "junit", version.ref = "androidxTestExt" }
espresso-core = { group = "androidx.test.espresso", name = "espresso-core", version.ref = "espresso" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
android-library = { id = "com.android.library", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
kotlin-serialization = { id = "org.jetbrains.kotlin.plugin.serialization", version.ref = "kotlin" }
hilt = { id = "com.google.dagger.hilt.android", version.ref = "hilt" }
ksp = { id = "com.google.devtools.ksp", version.ref = "ksp" }`,
  },
  {
    path: 'gradle.properties',
    module: 'root',
    language: 'properties',
    phase: 'Phase 1',
    description: 'Memory-tuned Gradle properties',
    content: `org.gradle.jvmargs=-Xmx4096m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.nonTransitiveRClass=true
kotlin.code.style=official`,
  },
  {
    path: 'README.md',
    module: 'root',
    language: 'md',
    phase: 'Phase 7',
    description: 'Complete architecture, setup, security, and signed APK/AAB release guide',
    content: `# SenaNova — Production Android IPTV Player

SenaNova is a clean-architecture, 14-module Kotlin/Jetpack Compose IPTV player built for **Android smartphones, tablets, Android TV, Google TV, and Fire TV**.

It is strictly a media player for **user-supplied, authorized playlists and Xtream Codes accounts**. No pirated feeds, stolen credentials, or unauthorized streams are included.

## Modules

- \`:app\` — Application entry point, Hilt bootstrap, Mobile + TV Leanback manifest, navigation graph
- \`:core-common\` — Result types, dispatcher abstraction, CredentialRedactor, DataStore settings
- \`:core-ui\` — Dark AMOLED & Light themes, 5 customizable accents, TV D-pad focus modifiers, skeletons
- \`:core-database\` — Room schema, DAOs, Paging 3 queries, Migrations (v1 → v2)
- \`:core-network\` — OkHttp interceptors, Retrofit Xtream API, streaming M3U & XMLTV parsers, Android Keystore credential storage
- \`:core-player\` — Custom Media3 ExoPlayer controller, adaptive buffering, HW/SW decode fallback, auto-recovery, diagnostics, multi-screen pool
- \`:feature-onboarding\` — Welcome walkthrough + Add M3U / Xtream provider wizard
- \`:feature-home\` — Responsive mobile & 10-foot Android TV home dashboard
- \`:feature-live-tv\` — Channel groups, sorting, duplicate detection, zapping, parental PIN lock
- \`:feature-movies\` — VOD grid, synopsis, resume playback
- \`:feature-series\` — Season/episode picker and progress tracking
- \`:feature-epg\` — Timeline guide, timezone adjustment, WorkManager sync, catch-up playback, reminders
- \`:feature-search\` — Cross-catalog & EPG program search
- \`:feature-settings\` — Theme, accents, player engine, backup/restore JSON, profiles, privacy consent

## Build & Install

1. Open the unzipped folder in **Android Studio Ladybug (2024.2.1)+** with JDK 17.
2. Sync Gradle (\`File → Sync Project with Gradle Files\`).
3. Select a Phone, Tablet, or Android TV emulator (API 24+).
4. Run \`:app\`.

## Generating a Signed APK & AAB

Create a keystore (keep it out of version control):

\`\`\`bash
keytool -genkey -v -keystore senanova-release.jks -alias senanova -keyalg RSA -keysize 2048 -validity 10000
\`\`\`

Add signing properties to \`local.properties\`, then run:

\`\`\`bash
./gradlew :app:bundleRelease   # Google Play App Bundle (.aab)
./gradlew :app:assembleRelease # Sideload / Fire TV APK (.apk)
\`\`\`

## Security Notes & Cleartext HTTP Limitation

- SenaNova uses **HTTPS by default**. Some legacy IPTV providers still serve unencrypted \`http://\` endpoints; these are explicitly opted into via \`network_security_config.xml\` and user confirmation.
- Credentials sent over cleartext HTTP cannot be shielded in transit; credentials stored on-device are encrypted with **Android Keystore** via \`EncryptedSharedPreferences\` and automatically redacted by \`CredentialRedactor\`.
- Chromecast support requires adding the Google Cast SDK dependency and your registered Cast Receiver App ID in Google Cast Console.
- Cloud sync is intentionally disabled by default and requires a user-authorized HTTPS backend endpoint.`,
  },
  {
    path: 'app/build.gradle.kts',
    module: 'app',
    language: 'kotlin',
    phase: 'Phase 1',
    description: 'App module build script with Compose, Hilt, Media3, and Leanback support',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.hilt)
    alias(libs.plugins.ksp)
}

android {
    namespace = "com.senanova.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.senanova.app"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        compose = true
        buildConfig = true
    }
}

dependencies {
    implementation(project(":core-common"))
    implementation(project(":core-ui"))
    implementation(project(":core-network"))
    implementation(project(":core-database"))
    implementation(project(":core-player"))
    implementation(project(":feature-onboarding"))
    implementation(project(":feature-home"))
    implementation(project(":feature-live-tv"))
    implementation(project(":feature-movies"))
    implementation(project(":feature-series"))
    implementation(project(":feature-epg"))
    implementation(project(":feature-search"))
    implementation(project(":feature-settings"))

    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.activity.compose)
    implementation(libs.androidx.lifecycle.runtime)
    implementation(libs.navigation.compose)
    implementation(libs.hilt.android)
    implementation(libs.hilt.navigation.compose)
    ksp(libs.hilt.compiler)
    ksp(libs.hilt.androidx.compiler)
    implementation(libs.hilt.work)
    implementation(libs.work.runtime)
    implementation(libs.media3.ui)
    implementation(platform(libs.compose.bom))
    implementation(libs.compose.ui)
    implementation(libs.compose.foundation)
    implementation(libs.compose.material3)
    implementation(libs.compose.material.icons)
    implementation(libs.compose.tv.foundation)
    implementation(libs.compose.tv.material)
}`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    module: 'app',
    language: 'xml',
    phase: 'Phase 1',
    description: 'Minimal permissions manifest supporting mobile, tablet, Android TV, Google TV, and Fire TV',
    content: `<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <uses-feature android:name="android.hardware.touchscreen" android:required="false" />
    <uses-feature android:name="android.software.leanback" android:required="false" />

    <application
        android:name=".SenaNovaApp"
        android:allowBackup="false"
        android:banner="@drawable/tv_banner"
        android:fullBackupContent="false"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:networkSecurityConfig="@xml/network_security_config"
        android:supportsRtl="true"
        android:theme="@style/Theme.SenaNova">

        <activity
            android:name=".MainActivity"
            android:configChanges="screenSize|smallestScreenSize|screenLayout|orientation|keyboard|keyboardHidden|navigation"
            android:exported="true"
            android:launchMode="singleTask"
            android:supportsPictureInPicture="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
                <category android:name="android.intent.category.LEANBACK_LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`,
  },
  {
    path: 'app/src/main/res/xml/network_security_config.xml',
    module: 'app',
    language: 'xml',
    phase: 'Phase 2',
    description: 'HTTPS-first policy with documented user-provider cleartext caveat',
    content: `<network-security-config>
    <!-- SenaNova defaults to HTTPS. Cleartext HTTP is disabled globally;
         users with legacy authorized HTTP-only providers must opt in explicitly. -->
    <base-config cleartextTrafficPermitted="false">
        <trust-anchors>
            <certificates src="system" />
        </trust-anchors>
    </base-config>
</network-security-config>`,
  },
  {
    path: 'app/src/main/java/com/senanova/app/SenaNovaApp.kt',
    module: 'app',
    language: 'kotlin',
    phase: 'Phase 1',
    description: 'Hilt application with WorkManager periodic EPG sync scheduler',
    content: `package com.senanova.app

import android.app.Application
import androidx.hilt.work.HiltWorkerFactory
import androidx.work.Configuration
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import com.senanova.feature.epg.EpgSyncWorker
import dagger.hilt.android.HiltAndroidApp
import java.util.concurrent.TimeUnit
import javax.inject.Inject

@HiltAndroidApp
class SenaNovaApp : Application(), Configuration.Provider {

    @Inject lateinit var workerFactory: HiltWorkerFactory

    override val workManagerConfiguration: Configuration
        get() = Configuration.Builder()
            .setWorkerFactory(workerFactory)
            .build()

    override fun onCreate() {
        super.onCreate()
        scheduleEpgRefresh()
    }

    private fun scheduleEpgRefresh() {
        val constraints = Constraints.Builder()
            .setRequiredNetworkType(NetworkType.CONNECTED)
            .setRequiresBatteryNotLow(true)
            .build()

        val request = PeriodicWorkRequestBuilder<EpgSyncWorker>(6, TimeUnit.HOURS)
            .setConstraints(constraints)
            .build()

        WorkManager.getInstance(this).enqueueUniquePeriodicWork(
            "senanova_epg_sync",
            ExistingPeriodicWorkPolicy.KEEP,
            request
        )
    }
}`,
  },
  {
    path: 'app/src/main/java/com/senanova/app/MainActivity.kt',
    module: 'app',
    language: 'kotlin',
    phase: 'Phase 3',
    description: 'Responsive Mobile + TV Activity with auto Picture-in-Picture and remote key routing',
    content: `package com.senanova.app

import android.app.PictureInPictureParams
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.util.Rational
import android.view.KeyEvent
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import com.senanova.app.navigation.SenaNovaNavHost
import com.senanova.core.common.SenaNovaPreferences
import com.senanova.core.player.SenaNovaPlayerController
import com.senanova.core.ui.SenaNovaTheme
import dagger.hilt.android.AndroidEntryPoint
import javax.inject.Inject

@AndroidEntryPoint
class MainActivity : ComponentActivity() {

    @Inject lateinit var preferences: SenaNovaPreferences
    @Inject lateinit var playerController: SenaNovaPlayerController

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val isTvDevice = packageManager.hasSystemFeature(PackageManager.FEATURE_LEANBACK)

        setContent {
            val prefs by preferences.state.collectAsState()
            SenaNovaTheme(
                darkTheme = prefs.isDarkTheme,
                accent = prefs.accentTheme
            ) {
                SenaNovaNavHost(
                    isTvDevice = isTvDevice,
                    playerController = playerController
                )
            }
        }
    }

    override fun onUserLeaveHint() {
        super.onUserLeaveHint()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
            preferences.state.value.autoPipOnLeave &&
            playerController.isActivelyPlaying.value
        ) {
            val params = PictureInPictureParams.Builder()
                .setAspectRatio(Rational(16, 9))
                .build()
            enterPictureInPictureMode(params)
        }
    }

    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        if (event.action == KeyEvent.ACTION_DOWN) {
            when (event.keyCode) {
                KeyEvent.KEYCODE_CHANNEL_UP -> {
                    playerController.zapRelative(+1)
                    return true
                }
                KeyEvent.KEYCODE_CHANNEL_DOWN -> {
                    playerController.zapRelative(-1)
                    return true
                }
                KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE -> {
                    playerController.togglePlayPause()
                    return true
                }
            }
        }
        return super.dispatchKeyEvent(event)
    }
}`,
  },
  {
    path: 'app/src/main/assets/sample_authorized.m3u',
    module: 'app',
    language: 'm3u',
    phase: 'Phase 2',
    description: 'Public-domain / open-source test playlist with zero copyrighted streams',
    content: `#EXTM3U x-tvg-url="https://example.org/epg.xml"
#EXTINF:-1 tvg-id="orbital.sci" group-title="Science & Space" catchup="default" catchup-days="3",Orbital Science HD
https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
#EXTINF:-1 tvg-id="alpine.doc" group-title="Documentary" catchup="default" catchup-days="7",Alpine Horizon 4K
https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8
#EXTINF:-1 tvg-id="tears.vod" group-title="Movies",Tears of Steel (1080p)
https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4`,
  },
  {
    path: 'core-common/src/main/java/com/senanova/core/common/CredentialRedactor.kt',
    module: 'core-common',
    language: 'kotlin',
    phase: 'Phase 2',
    description: 'Redacts usernames, passwords, and tokens from OkHttp and crash logs',
    content: `package com.senanova.core.common

object CredentialRedactor {
    private val paramRegex = Regex(
        pattern = "(password|pass|token|api_key|sig|auth|username|user)=([^&\\\\s]+)",
        option = RegexOption.IGNORE_CASE
    )
    private val basicAuthRegex = Regex("://([^:/@\\\\s]+):([^@/\\\\s]+)@")

    fun redact(raw: String): String {
        return raw
            .replace(paramRegex) { match -> "\${match.groupValues[1]}=[REDACTED]" }
            .replace(basicAuthRegex, "://[REDACTED]:[REDACTED]@")
    }
}`,
  },
  {
    path: 'core-common/src/main/java/com/senanova/core/common/SenaNovaPreferences.kt',
    module: 'core-common',
    language: 'kotlin',
    phase: 'Phase 1',
    description: 'DataStore-backed reactive preferences repository',
    content: `package com.senanova.core.common

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject
import javax.inject.Singleton

private val Context.dataStore by preferencesDataStore(name = "senanova_settings")

enum class AccentOption { CRIMSON, COBALT, EMERALD, AMBER, TEAL }
enum class BufferProfile { LOW_LATENCY, BALANCED, HIGH_STABILITY }
enum class DecoderMode { AUTO, HARDWARE, SOFTWARE_FALLBACK }

data class UserPreferencesState(
    val isDarkTheme: Boolean = true,
    val accentTheme: AccentOption = AccentOption.CRIMSON,
    val bufferProfile: BufferProfile = BufferProfile.BALANCED,
    val decoderMode: DecoderMode = DecoderMode.AUTO,
    val autoPipOnLeave: Boolean = true,
    val customUserAgent: String = "SenaNova/1.0 (Android; Media3 ExoPlayer)",
    val epgTimezoneOffsetHours: Int = 0,
    val parentalPinEnabled: Boolean = true
)

@Singleton
class SenaNovaPreferences @Inject constructor(
    @ApplicationContext private val context: Context
) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val _state = MutableStateFlow(UserPreferencesState())
    val state: StateFlow<UserPreferencesState> = _state.asStateFlow()

    private object Keys {
        val DARK_THEME = booleanPreferencesKey("dark_theme")
        val ACCENT = stringPreferencesKey("accent")
        val BUFFER = stringPreferencesKey("buffer_profile")
        val DECODER = stringPreferencesKey("decoder_mode")
        val AUTO_PIP = booleanPreferencesKey("auto_pip")
        val USER_AGENT = stringPreferencesKey("user_agent")
        val EPG_TZ = intPreferencesKey("epg_tz_offset")
    }

    init {
        scope.launch {
            context.dataStore.data.collect { p ->
                _state.value = UserPreferencesState(
                    isDarkTheme = p[Keys.DARK_THEME] ?: true,
                    accentTheme = p[Keys.ACCENT]?.let { runCatching { AccentOption.valueOf(it) }.getOrNull() }
                        ?: AccentOption.CRIMSON,
                    bufferProfile = p[Keys.BUFFER]?.let { runCatching { BufferProfile.valueOf(it) }.getOrNull() }
                        ?: BufferProfile.BALANCED,
                    decoderMode = p[Keys.DECODER]?.let { runCatching { DecoderMode.valueOf(it) }.getOrNull() }
                        ?: DecoderMode.AUTO,
                    autoPipOnLeave = p[Keys.AUTO_PIP] ?: true,
                    customUserAgent = p[Keys.USER_AGENT] ?: "SenaNova/1.0 (Android; Media3 ExoPlayer)",
                    epgTimezoneOffsetHours = p[Keys.EPG_TZ] ?: 0
                )
            }
        }
    }

    suspend fun setDarkTheme(enabled: Boolean) {
        context.dataStore.edit { it[Keys.DARK_THEME] = enabled }
    }

    suspend fun setAccent(accent: AccentOption) {
        context.dataStore.edit { it[Keys.ACCENT] = accent.name }
    }

    suspend fun setBufferProfile(profile: BufferProfile) {
        context.dataStore.edit { it[Keys.BUFFER] = profile.name }
    }

    suspend fun setDecoderMode(mode: DecoderMode) {
        context.dataStore.edit { it[Keys.DECODER] = mode.name }
    }

    suspend fun setAutoPip(enabled: Boolean) {
        context.dataStore.edit { it[Keys.AUTO_PIP] = enabled }
    }

    suspend fun setUserAgent(agent: String) {
        context.dataStore.edit { it[Keys.USER_AGENT] = agent }
    }

    suspend fun setEpgTimezone(offsetHours: Int) {
        context.dataStore.edit { it[Keys.EPG_TZ] = offsetHours }
    }
}`,
  },
  {
    path: 'core-ui/src/main/java/com/senanova/core/ui/SenaNovaTheme.kt',
    module: 'core-ui',
    language: 'kotlin',
    phase: 'Phase 3',
    description: 'Dark AMOLED & Light Material 3 theme with dynamic accent colors and TV focus modifier',
    content: `package com.senanova.core.ui

import androidx.compose.foundation.border
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.senanova.core.common.AccentOption

private fun accentColor(option: AccentOption): Color = when (option) {
    AccentOption.CRIMSON -> Color(0xFFE11D48)
    AccentOption.COBALT -> Color(0xFF2563EB)
    AccentOption.EMERALD -> Color(0xFF059669)
    AccentOption.AMBER -> Color(0xFFD97706)
    AccentOption.TEAL -> Color(0xFF0D9488)
}

@Composable
fun SenaNovaTheme(
    darkTheme: Boolean = true,
    accent: AccentOption = AccentOption.CRIMSON,
    content: @Composable () -> Unit
) {
    val primary = accentColor(accent)
    val scheme = if (darkTheme) {
        darkColorScheme(
            primary = primary,
            onPrimary = Color.White,
            background = Color(0xFF050507), // True AMOLED Black
            surface = Color(0xFF0D0E12),
            surfaceVariant = Color(0xFF16181F),
            onBackground = Color(0xFFF4F5F7),
            onSurface = Color(0xFFF4F5F7)
        )
    } else {
        lightColorScheme(
            primary = primary,
            onPrimary = Color.White,
            background = Color(0xFFF6F7F9),
            surface = Color.White,
            surfaceVariant = Color(0xFFECEEF2),
            onBackground = Color(0xFF0F172A),
            onSurface = Color(0xFF0F172A)
        )
    }

    MaterialTheme(
        colorScheme = scheme,
        content = content
    )
}

fun Modifier.tvFocusHighlight(isFocused: Boolean, accent: Color): Modifier =
    if (isFocused) {
        this.border(width = 2.5.dp, color = accent, shape = RoundedCornerShape(12.dp))
    } else {
        this
    }`,
  },
];
