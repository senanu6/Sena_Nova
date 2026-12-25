import type { ProjectFile } from './androidProjectFilesA';

const featureGradle = (ns: string, extras = '') => `plugins {
    alias(libs.plugins.android.library)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.hilt)
    alias(libs.plugins.ksp)
}

android {
    namespace = "${ns}"
    compileSdk = 35
    defaultConfig { minSdk = 24 }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    buildFeatures { compose = true }
}

dependencies {
    implementation(project(":core-common"))
    implementation(project(":core-ui"))
    implementation(project(":core-database"))
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime)
    implementation(libs.androidx.lifecycle.viewmodel)
    implementation(libs.hilt.android)
    implementation(libs.hilt.navigation.compose)
    ksp(libs.hilt.compiler)
    implementation(platform(libs.compose.bom))
    implementation(libs.compose.ui)
    implementation(libs.compose.foundation)
    implementation(libs.compose.material3)
    implementation(libs.compose.material.icons)
    implementation(libs.coil.compose)
${extras}}
`;

export const ANDROID_FILES_GRADLE_AND_RES: ProjectFile[] = [
  {
    path: '.github/workflows/build-apk.yml',
    module: 'root',
    language: 'properties',
    phase: 'Phase 7',
    description: 'GitHub Actions workflow to build a downloadable SenaNova debug APK automatically',
    content: `name: Build SenaNova APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "17"
      - uses: android-actions/setup-android@v3
      - run: sdkmanager "platforms;android-35" "build-tools;35.0.0"
      - uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: "8.11.1"
      - run: gradle :app:assembleDebug --no-daemon --stacktrace
      - uses: actions/upload-artifact@v4
        with:
          name: SenaNova-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk
          if-no-files-found: error`,
  },
  {
    path: 'gradle/wrapper/gradle-wrapper.properties',
    module: 'root',
    language: 'properties',
    phase: 'Phase 1',
    description: 'Gradle 8.11.1 wrapper configuration compatible with AGP 8.8.2',
    content: `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.11.1-bin.zip
networkTimeout=10000
validateDistributionUrl=true
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists`,
  },
  {
    path: 'app/proguard-rules.pro',
    module: 'app',
    language: 'properties',
    phase: 'Phase 7',
    description: 'R8 keep rules for Media3, Room, Retrofit, and Kotlinx Serialization',
    content: `# Keep Kotlinx Serialization DTOs
-keepattributes *Annotation*, InnerClasses
-dontnote kotlinx.serialization.AnnotationsKt
-keepclassmembers class kotlinx.serialization.json.** { *; }
-keep,includedescriptorclasses class com.senanova.core.network.**$$serializer { *; }

# Keep Room Entities
-keep class com.senanova.core.database.** { *; }

# Keep Media3 reflection classes
-keep class androidx.media3.** { *; }`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    module: 'app',
    language: 'xml',
    phase: 'Phase 1',
    description: 'App string resources',
    content: `<resources>
    <string name="app_name">SenaNova</string>
</resources>`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    module: 'app',
    language: 'xml',
    phase: 'Phase 3',
    description: 'AMOLED splash & window theme',
    content: `<resources>
    <style name="Theme.SenaNova" parent="android:Theme.Material.NoActionBar">
        <item name="android:windowBackground">#050507</item>
        <item name="android:statusBarColor">#050507</item>
        <item name="android:navigationBarColor">#050507</item>
    </style>
</resources>`,
  },
  {
    path: 'app/src/main/res/drawable/tv_banner.xml',
    module: 'app',
    language: 'xml',
    phase: 'Phase 3',
    description: 'Android TV Leanback 320x180 vector banner',
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="320dp"
    android:height="180dp"
    android:viewportWidth="320"
    android:viewportHeight="180">
    <path android:fillColor="#050507" android:pathData="M0,0h320v180h-320z" />
    <path android:fillColor="#E11D48" android:pathData="M118,54L198,90L118,126Z" />
</vector>`,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_background.xml',
    module: 'app',
    language: 'xml',
    phase: 'Phase 3',
    description: 'Adaptive launcher background',
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:fillColor="#050507" android:pathData="M0,0h108v108h-108z" />
</vector>`,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
    module: 'app',
    language: 'xml',
    phase: 'Phase 3',
    description: 'Adaptive launcher foreground play mark',
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:fillColor="#E11D48" android:pathData="M40,32L76,54L40,76Z" />
</vector>`,
  },
  {
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    module: 'app',
    language: 'xml',
    phase: 'Phase 3',
    description: 'Adaptive launcher icon manifest',
    content: `<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>`,
  },
  {
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
    module: 'app',
    language: 'xml',
    phase: 'Phase 3',
    description: 'Adaptive round launcher icon manifest',
    content: `<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>`,
  },
  {
    path: 'core-common/build.gradle.kts',
    module: 'core-common',
    language: 'kotlin',
    phase: 'Phase 1',
    description: 'core-common module Gradle configuration',
    content: `plugins {
    alias(libs.plugins.android.library)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.hilt)
    alias(libs.plugins.ksp)
}

android {
    namespace = "com.senanova.core.common"
    compileSdk = 35
    defaultConfig { minSdk = 24 }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.datastore.preferences)
    implementation(libs.kotlinx.coroutines.android)
    implementation(libs.hilt.android)
    ksp(libs.hilt.compiler)
}`,
  },
  {
    path: 'core-ui/build.gradle.kts',
    module: 'core-ui',
    language: 'kotlin',
    phase: 'Phase 1',
    description: 'core-ui module Gradle configuration',
    content: `plugins {
    alias(libs.plugins.android.library)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "com.senanova.core.ui"
    compileSdk = 35
    defaultConfig { minSdk = 24 }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    buildFeatures { compose = true }
}

dependencies {
    implementation(project(":core-common"))
    implementation(platform(libs.compose.bom))
    implementation(libs.compose.ui)
    implementation(libs.compose.foundation)
    implementation(libs.compose.material3)
    implementation(libs.compose.material.icons)
}`,
  },
  {
    path: 'core-database/build.gradle.kts',
    module: 'core-database',
    language: 'kotlin',
    phase: 'Phase 1',
    description: 'core-database Room + Paging + Hilt Gradle configuration',
    content: `plugins {
    alias(libs.plugins.android.library)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.hilt)
    alias(libs.plugins.ksp)
}

android {
    namespace = "com.senanova.core.database"
    compileSdk = 35
    defaultConfig { minSdk = 24 }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

ksp {
    arg("room.schemaLocation", "\$projectDir/schemas")
    arg("room.incremental", "true")
}

dependencies {
    implementation(project(":core-common"))
    api(libs.room.runtime)
    api(libs.room.ktx)
    api(libs.room.paging)
    ksp(libs.room.compiler)
    api(libs.paging.runtime)
    implementation(libs.hilt.android)
    ksp(libs.hilt.compiler)
    androidTestImplementation(libs.room.testing)
    androidTestImplementation(libs.androidx.test.ext)
}`,
  },
  {
    path: 'core-database/src/main/java/com/senanova/core/database/DatabaseModule.kt',
    module: 'core-database',
    language: 'kotlin',
    phase: 'Phase 1',
    description: 'Hilt DI module providing SenaNovaDatabase and SenaNovaDao',
    content: `package com.senanova.core.database

import android.content.Context
import androidx.room.Room
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object DatabaseModule {

    @Provides
    @Singleton
    fun provideDatabase(@ApplicationContext context: Context): SenaNovaDatabase {
        return Room.databaseBuilder(
            context,
            SenaNovaDatabase::class.java,
            "senanova.db"
        )
            .addMigrations(SenaNovaDatabase.MIGRATION_1_2)
            .fallbackToDestructiveMigrationOnDowngrade()
            .build()
    }

    @Provides
    fun provideDao(db: SenaNovaDatabase): SenaNovaDao = db.dao()
}`,
  },
  {
    path: 'core-network/build.gradle.kts',
    module: 'core-network',
    language: 'kotlin',
    phase: 'Phase 2',
    description: 'core-network OkHttp, Retrofit, Serialization, Keystore, and unit tests',
    content: `plugins {
    alias(libs.plugins.android.library)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.serialization)
    alias(libs.plugins.hilt)
    alias(libs.plugins.ksp)
}

android {
    namespace = "com.senanova.core.network"
    compileSdk = 35
    defaultConfig { minSdk = 24 }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

dependencies {
    implementation(project(":core-common"))
    implementation(project(":core-database"))
    api(libs.okhttp.core)
    implementation(libs.okhttp.logging)
    api(libs.retrofit.core)
    implementation(libs.retrofit.serialization)
    api(libs.kotlinx.serialization.json)
    implementation(libs.security.crypto)
    implementation(libs.hilt.android)
    ksp(libs.hilt.compiler)
    testImplementation(libs.junit)
    testImplementation(libs.kotlinx.coroutines.test)
}`,
  },
  {
    path: 'core-network/src/main/java/com/senanova/core/network/NetworkModule.kt',
    module: 'core-network',
    language: 'kotlin',
    phase: 'Phase 2',
    description: 'Hilt DI module providing redacted OkHttpClient, Retrofit factory, and parsers',
    content: `package com.senanova.core.network

import com.senanova.core.common.CredentialRedactor
import com.senanova.core.common.SenaNovaPreferences
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.kotlinx.serialization.asConverterFactory
import java.util.concurrent.TimeUnit
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object NetworkModule {

    @Provides
    @Singleton
    fun provideJson(): Json = Json {
        ignoreUnknownKeys = true
        isLenient = true
    }

    @Provides
    @Singleton
    fun provideOkHttpClient(preferences: SenaNovaPreferences): OkHttpClient {
        val logger = HttpLoggingInterceptor { message ->
            android.util.Log.d("SenaNovaNet", CredentialRedactor.redact(message))
        }.apply {
            level = HttpLoggingInterceptor.Level.BASIC
        }

        return OkHttpClient.Builder()
            .connectTimeout(15, TimeUnit.SECONDS)
            .readTimeout(30, TimeUnit.SECONDS)
            .addInterceptor { chain ->
                val req = chain.request().newBuilder()
                    .header("User-Agent", preferences.state.value.customUserAgent)
                    .build()
                chain.proceed(req)
            }
            .addInterceptor(logger)
            .build()
    }

    @Provides
    @Singleton
    fun provideM3uParser(): M3uParser = M3uParser()

    @Provides
    @Singleton
    fun provideXmltvParser(): XmltvParser = XmltvParser()
}

class XtreamClientFactory(
    private val okHttpClient: OkHttpClient,
    private val json: Json
) {
    fun create(baseUrl: String): XtreamApiService {
        val normalized = if (baseUrl.endsWith("/")) baseUrl else "\$baseUrl/"
        return Retrofit.Builder()
            .baseUrl(normalized)
            .client(okHttpClient)
            .addConverterFactory(json.asConverterFactory("application/json".toMediaType()))
            .build()
            .create(XtreamApiService::class.java)
    }
}`,
  },
  {
    path: 'core-player/build.gradle.kts',
    module: 'core-player',
    language: 'kotlin',
    phase: 'Phase 4',
    description: 'core-player Media3 ExoPlayer, HLS, DASH, OkHttp DataSource, and Compose UI wrapper',
    content: `plugins {
    alias(libs.plugins.android.library)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.hilt)
    alias(libs.plugins.ksp)
}

android {
    namespace = "com.senanova.core.player"
    compileSdk = 35
    defaultConfig { minSdk = 24 }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    buildFeatures { compose = true }
}

dependencies {
    implementation(project(":core-common"))
    implementation(project(":core-ui"))
    implementation(project(":core-network"))
    api(libs.media3.exoplayer)
    api(libs.media3.hls)
    api(libs.media3.dash)
    api(libs.media3.ui)
    api(libs.media3.session)
    implementation(libs.media3.datasource.okhttp)
    implementation(libs.okhttp.core)
    implementation(libs.hilt.android)
    ksp(libs.hilt.compiler)
    implementation(platform(libs.compose.bom))
    implementation(libs.compose.ui)
    implementation(libs.compose.foundation)
    implementation(libs.compose.material3)
    implementation(libs.compose.material.icons)
    testImplementation(libs.junit)
}`,
  },
  {
    path: 'feature-onboarding/build.gradle.kts',
    module: 'feature-onboarding',
    language: 'kotlin',
    phase: 'Phase 2',
    description: 'feature-onboarding Gradle build script',
    content: featureGradle('com.senanova.feature.onboarding', '    implementation(project(":core-network"))\n'),
  },
  {
    path: 'feature-home/build.gradle.kts',
    module: 'feature-home',
    language: 'kotlin',
    phase: 'Phase 3',
    description: 'feature-home Gradle build script with Compose for TV support',
    content: featureGradle(
      'com.senanova.feature.home',
      '    implementation(libs.compose.tv.foundation)\n    implementation(libs.compose.tv.material)\n'
    ),
  },
  {
    path: 'feature-live-tv/build.gradle.kts',
    module: 'feature-live-tv',
    language: 'kotlin',
    phase: 'Phase 3',
    description: 'feature-live-tv Gradle build script',
    content: featureGradle('com.senanova.feature.livetv'),
  },
  {
    path: 'feature-movies/build.gradle.kts',
    module: 'feature-movies',
    language: 'kotlin',
    phase: 'Phase 3',
    description: 'feature-movies Gradle build script',
    content: featureGradle('com.senanova.feature.movies'),
  },
  {
    path: 'feature-series/build.gradle.kts',
    module: 'feature-series',
    language: 'kotlin',
    phase: 'Phase 3',
    description: 'feature-series Gradle build script',
    content: featureGradle('com.senanova.feature.series'),
  },
  {
    path: 'feature-epg/build.gradle.kts',
    module: 'feature-epg',
    language: 'kotlin',
    phase: 'Phase 5',
    description: 'feature-epg Gradle build script with WorkManager + HiltWorker support',
    content: featureGradle(
      'com.senanova.feature.epg',
      '    implementation(project(":core-network"))\n    implementation(libs.hilt.work)\n    implementation(libs.work.runtime)\n    ksp(libs.hilt.androidx.compiler)\n'
    ),
  },
  {
    path: 'feature-search/build.gradle.kts',
    module: 'feature-search',
    language: 'kotlin',
    phase: 'Phase 5',
    description: 'feature-search Gradle build script',
    content: featureGradle('com.senanova.feature.search'),
  },
  {
    path: 'feature-settings/build.gradle.kts',
    module: 'feature-settings',
    language: 'kotlin',
    phase: 'Phase 6',
    description: 'feature-settings Gradle build script',
    content: featureGradle('com.senanova.feature.settings'),
  },
];
