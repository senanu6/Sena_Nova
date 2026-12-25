import type { ProjectFile } from './androidProjectFilesA';

export const ANDROID_FILES_ENGINE_AND_FEATURES: ProjectFile[] = [
  {
    path: 'core-database/src/main/java/com/senanova/core/database/Entities.kt',
    module: 'core-database',
    language: 'kotlin',
    phase: 'Phase 1',
    description: 'Room entities for profiles, providers, channels, VOD, EPG, favorites, progress, and reminders',
    content: `package com.senanova.core.database

import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(tableName = "profiles")
data class ProfileEntity(
    @PrimaryKey val id: String,
    val name: String,
    val avatarInitials: String,
    val isKidsMode: Boolean,
    val accentName: String,
    val pinHash: String? = null
)

@Entity(tableName = "providers")
data class ProviderEntity(
    @PrimaryKey val id: String,
    val name: String,
    val type: String, // M3U_URL, M3U_LOCAL, XTREAM
    val baseUrl: String?,
    val epgUrl: String?,
    val lastSyncedAtMs: Long,
    val isActive: Boolean = true,
    val allowCleartextHttp: Boolean = false
)

@Entity(
    tableName = "channels",
    indices = [
        Index(value = ["providerId", "groupTitle"]),
        Index(value = ["tvgId"]),
        Index(value = ["kind"])
    ]
)
data class ChannelEntity(
    @PrimaryKey val id: String,
    val providerId: String,
    val kind: String, // LIVE, MOVIE, SERIES
    val name: String,
    val groupTitle: String,
    val streamUrl: String,
    val tvgId: String?,
    val tvgLogo: String?,
    val channelNumber: Int?,
    val catchUpDays: Int = 0,
    val isLocked: Boolean = false
)

@Entity(
    tableName = "epg_programs",
    indices = [Index(value = ["channelTvgId", "startEpochMs"])]
)
data class EpgProgramEntity(
    @PrimaryKey val id: String,
    val channelTvgId: String,
    val title: String,
    val description: String,
    val category: String,
    val startEpochMs: Long,
    val endEpochMs: Long
)

@Entity(tableName = "favorites", primaryKeys = ["profileId", "channelId"])
data class FavoriteEntity(
    val profileId: String,
    val channelId: String,
    val addedAtMs: Long
)

@Entity(tableName = "watch_progress", primaryKeys = ["profileId", "itemId"])
data class WatchProgressEntity(
    val profileId: String,
    val itemId: String,
    val episodeId: String?,
    val positionMs: Long,
    val durationMs: Long,
    val updatedAtMs: Long
)

@Entity(tableName = "epg_reminders", primaryKeys = ["profileId", "programId"])
data class ReminderEntity(
    val profileId: String,
    val programId: String,
    val triggerAtMs: Long
)`,
  },
  {
    path: 'core-database/src/main/java/com/senanova/core/database/SenaNovaDatabase.kt',
    module: 'core-database',
    language: 'kotlin',
    phase: 'Phase 1',
    description: 'Room database with Paging 3 DAO queries and schema migration 1 -> 2',
    content: `package com.senanova.core.database

import androidx.paging.PagingSource
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.RoomDatabase
import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase
import kotlinx.coroutines.flow.Flow

@Dao
interface SenaNovaDao {
    @Query("SELECT * FROM channels WHERE kind = :kind ORDER BY channelNumber ASC, name ASC")
    fun pagingByKind(kind: String): PagingSource<Int, ChannelEntity>

    @Query("SELECT * FROM channels WHERE kind = :kind ORDER BY channelNumber ASC, name ASC")
    fun observeByKind(kind: String): Flow<List<ChannelEntity>>

    @Query("SELECT * FROM channels WHERE kind = 'LIVE' AND groupTitle = :group ORDER BY channelNumber ASC")
    fun observeGroup(group: String): Flow<List<ChannelEntity>>

    @Query("SELECT DISTINCT groupTitle FROM channels WHERE kind = :kind ORDER BY groupTitle ASC")
    fun observeGroups(kind: String): Flow<List<String>>

    @Query("SELECT * FROM channels WHERE name LIKE '%' || :query || '%' OR groupTitle LIKE '%' || :query || '%' LIMIT 100")
    suspend fun searchCatalog(query: String): List<ChannelEntity>

    @Query("SELECT * FROM channels WHERE id = :id LIMIT 1")
    suspend fun getChannelById(id: String): ChannelEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertChannels(items: List<ChannelEntity>)

    @Query("DELETE FROM channels WHERE providerId = :providerId")
    suspend fun deleteChannelsForProvider(providerId: String)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertProvider(provider: ProviderEntity)

    @Query("SELECT * FROM providers ORDER BY lastSyncedAtMs DESC")
    fun observeProviders(): Flow<List<ProviderEntity>>

    @Query("DELETE FROM providers WHERE id = :id")
    suspend fun deleteProvider(id: String)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertPrograms(items: List<EpgProgramEntity>)

    @Query("SELECT * FROM epg_programs WHERE endEpochMs >= :fromMs AND startEpochMs <= :toMs ORDER BY startEpochMs ASC")
    fun observeEpgWindow(fromMs: Long, toMs: Long): Flow<List<EpgProgramEntity>>

    @Query("DELETE FROM epg_programs WHERE endEpochMs < :cutoffMs")
    suspend fun pruneOldEpg(cutoffMs: Long)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertProfile(profile: ProfileEntity)

    @Query("SELECT * FROM profiles ORDER BY name ASC")
    fun observeProfiles(): Flow<List<ProfileEntity>>

    @Query("DELETE FROM profiles WHERE id = :id")
    suspend fun deleteProfile(id: String)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun saveFavorite(fav: FavoriteEntity)

    @Query("DELETE FROM favorites WHERE profileId = :profileId AND channelId = :channelId")
    suspend fun removeFavorite(profileId: String, channelId: String)

    @Query("SELECT c.* FROM channels c INNER JOIN favorites f ON c.id = f.channelId WHERE f.profileId = :profileId ORDER BY f.addedAtMs DESC")
    fun observeFavorites(profileId: String): Flow<List<ChannelEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun saveProgress(entity: WatchProgressEntity)

    @Query("SELECT * FROM watch_progress WHERE profileId = :profileId ORDER BY updatedAtMs DESC LIMIT 30")
    fun observeRecentProgress(profileId: String): Flow<List<WatchProgressEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun saveReminder(reminder: ReminderEntity)

    @Query("SELECT * FROM epg_reminders WHERE profileId = :profileId")
    fun observeReminders(profileId: String): Flow<List<ReminderEntity>>

    @Query("DELETE FROM epg_reminders WHERE profileId = :profileId AND programId = :programId")
    suspend fun removeReminder(profileId: String, programId: String)
}

@Database(
    entities = [
        ProfileEntity::class,
        ProviderEntity::class,
        ChannelEntity::class,
        EpgProgramEntity::class,
        FavoriteEntity::class,
        WatchProgressEntity::class,
        ReminderEntity::class
    ],
    version = 2,
    exportSchema = true
)
abstract class SenaNovaDatabase : RoomDatabase() {
    abstract fun dao(): SenaNovaDao

    companion object {
        val MIGRATION_1_2 = object : Migration(1, 2) {
            override fun migrate(db: SupportSQLiteDatabase) {
                db.execSQL("ALTER TABLE providers ADD COLUMN allowCleartextHttp INTEGER NOT NULL DEFAULT 0")
                db.execSQL("CREATE INDEX IF NOT EXISTS index_epg_programs_channelTvgId_startEpochMs ON epg_programs(channelTvgId, startEpochMs)")
            }
        }
    }
}`,
  },
  {
    path: 'core-network/src/main/java/com/senanova/core/network/SecureCredentialStore.kt',
    module: 'core-network',
    language: 'kotlin',
    phase: 'Phase 2',
    description: 'Android Keystore AES-256-GCM encrypted provider credentials',
    content: `package com.senanova.core.network

import android.content.Context
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import dagger.hilt.android.qualifiers.ApplicationContext
import javax.inject.Inject
import javax.inject.Singleton

data class XtreamCredential(val username: String, val password: String)

@Singleton
class SecureCredentialStore @Inject constructor(
    @ApplicationContext context: Context
) {
    private val masterKey = MasterKey.Builder(context)
        .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
        .build()

    private val prefs = EncryptedSharedPreferences.create(
        context,
        "senanova_secure_creds",
        masterKey,
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
    )

    fun saveCredential(providerId: String, username: String, password: String) {
        prefs.edit()
            .putString("\${providerId}_user", username)
            .putString("\${providerId}_pass", password)
            .apply()
    }

    fun getCredential(providerId: String): XtreamCredential? {
        val user = prefs.getString("\${providerId}_user", null) ?: return null
        val pass = prefs.getString("\${providerId}_pass", null) ?: return null
        return XtreamCredential(user, pass)
    }

    fun deleteCredential(providerId: String) {
        prefs.edit()
            .remove("\${providerId}_user")
            .remove("\${providerId}_pass")
            .apply()
    }
}`,
  },
  {
    path: 'core-network/src/main/java/com/senanova/core/network/M3uParser.kt',
    module: 'core-network',
    language: 'kotlin',
    phase: 'Phase 2',
    description: 'Memory-efficient streaming M3U/M3U8 parser using BufferedReader for huge playlists',
    content: `package com.senanova.core.network

import com.senanova.core.database.ChannelEntity
import java.io.BufferedReader
import java.io.InputStream
import java.io.InputStreamReader

class M3uParser {
    private val attrRegex = Regex("""(\\w[\\w-]*)="([^"]*)"""")

    /**
     * Parses arbitrarily large playlists incrementally in fixed batches to avoid OOM
     * on low-memory Android TV boxes.
     */
    fun parseStream(
        inputStream: InputStream,
        providerId: String,
        batchSize: Int = 250,
        onBatch: (List<ChannelEntity>) -> Unit
    ): Int {
        val batch = ArrayList<ChannelEntity>(batchSize)
        var pendingAttrs: Map<String, String> = emptyMap()
        var pendingName = ""
        var count = 0

        BufferedReader(InputStreamReader(inputStream, Charsets.UTF_8)).use { reader ->
            reader.lineSequence().forEach { rawLine ->
                val line = rawLine.trim()
                if (line.isEmpty() || line.startsWith("#EXTM3U")) return@forEach

                if (line.startsWith("#EXTINF:")) {
                    pendingAttrs = attrRegex.findAll(line)
                        .associate { it.groupValues[1].lowercase() to it.groupValues[2].trim() }
                    pendingName = line.substringAfterLast(',', "Channel").trim()
                } else if (line.startsWith("#EXTGRP:")) {
                    val grp = line.removePrefix("#EXTGRP:").trim()
                    pendingAttrs = pendingAttrs + ("group-title" to grp)
                } else if (line.startsWith("http://", ignoreCase = true) ||
                    line.startsWith("https://", ignoreCase = true)
                ) {
                    count++
                    val group = pendingAttrs["group-title"].orEmpty().ifBlank { "General" }
                    val kind = when {
                        group.contains("movie", ignoreCase = true) || line.contains("/movie/") -> "MOVIE"
                        group.contains("series", ignoreCase = true) || line.contains("/series/") -> "SERIES"
                        else -> "LIVE"
                    }
                    batch += ChannelEntity(
                        id = "\${providerId}_\$count",
                        providerId = providerId,
                        kind = kind,
                        name = pendingName.ifBlank { "Channel \$count" },
                        groupTitle = group,
                        streamUrl = line,
                        tvgId = pendingAttrs["tvg-id"],
                        tvgLogo = pendingAttrs["tvg-logo"],
                        channelNumber = if (kind == "LIVE") count else null,
                        catchUpDays = pendingAttrs["catchup-days"]?.toIntOrNull() ?: 0
                    )
                    pendingAttrs = emptyMap()
                    pendingName = ""

                    if (batch.size >= batchSize) {
                        onBatch(batch.toList())
                        batch.clear()
                    }
                }
            }
        }

        if (batch.isNotEmpty()) {
            onBatch(batch.toList())
        }
        return count
    }
}`,
  },
  {
    path: 'core-network/src/main/java/com/senanova/core/network/XmltvParser.kt',
    module: 'core-network',
    language: 'kotlin',
    phase: 'Phase 5',
    description: 'Zero-DOM streaming XmlPullParser for fast low-memory XMLTV EPG ingestion',
    content: `package com.senanova.core.network

import android.util.Xml
import com.senanova.core.database.EpgProgramEntity
import org.xmlpull.v1.XmlPullParser
import java.io.InputStream
import java.text.SimpleDateFormat
import java.util.Locale
import java.util.TimeZone

class XmltvParser {
    private val dateFmtWithTz = SimpleDateFormat("yyyyMMddHHmmss Z", Locale.US)
    private val dateFmtUtc = SimpleDateFormat("yyyyMMddHHmmss", Locale.US).apply {
        timeZone = TimeZone.getTimeZone("UTC")
    }

    fun parse(
        input: InputStream,
        batchSize: Int = 500,
        onBatch: (List<EpgProgramEntity>) -> Unit
    ): Int {
        val parser = Xml.newPullParser()
        parser.setFeature(XmlPullParser.FEATURE_PROCESS_NAMESPACES, false)
        parser.setInput(input, "UTF-8")

        val batch = ArrayList<EpgProgramEntity>(batchSize)
        var channel = ""
        var startMs = 0L
        var endMs = 0L
        var title = ""
        var desc = ""
        var category = "General"
        var currentTag = ""
        var inProgramme = false
        var total = 0

        var event = parser.eventType
        while (event != XmlPullParser.END_DOCUMENT) {
            when (event) {
                XmlPullParser.START_TAG -> {
                    currentTag = parser.name
                    if (currentTag == "programme") {
                        inProgramme = true
                        channel = parser.getAttributeValue(null, "channel").orEmpty()
                        startMs = parseTimestamp(parser.getAttributeValue(null, "start"))
                        endMs = parseTimestamp(parser.getAttributeValue(null, "stop"))
                        title = ""; desc = ""; category = "General"
                    }
                }
                XmlPullParser.TEXT -> if (inProgramme) {
                    val txt = parser.text?.trim().orEmpty()
                    if (txt.isNotEmpty()) {
                        when (currentTag) {
                            "title" -> title = txt
                            "desc" -> desc = txt
                            "category" -> category = txt
                        }
                    }
                }
                XmlPullParser.END_TAG -> {
                    if (parser.name == "programme" && inProgramme) {
                        inProgramme = false
                        total++
                        batch += EpgProgramEntity(
                            id = "\${channel}_\${startMs}_\$total",
                            channelTvgId = channel,
                            title = title.ifBlank { "Scheduled Broadcast" },
                            description = desc,
                            category = category,
                            startEpochMs = startMs,
                            endEpochMs = if (endMs > startMs) endMs else startMs + 3_600_000L
                        )
                        if (batch.size >= batchSize) {
                            onBatch(batch.toList())
                            batch.clear()
                        }
                    }
                    currentTag = ""
                }
            }
            event = parser.next()
        }

        if (batch.isNotEmpty()) onBatch(batch.toList())
        return total
    }

    internal fun parseTimestamp(raw: String?): Long {
        if (raw.isNullOrBlank()) return System.currentTimeMillis()
        val trimmed = raw.trim()
        return runCatching {
            if (trimmed.contains(' ') || trimmed.contains('+') || trimmed.contains('-')) {
                dateFmtWithTz.parse(trimmed)?.time ?: 0L
            } else {
                dateFmtUtc.parse(trimmed)?.time ?: 0L
            }
        }.getOrDefault(System.currentTimeMillis())
    }
}`,
  },
  {
    path: 'core-network/src/main/java/com/senanova/core/network/XtreamApiService.kt',
    module: 'core-network',
    language: 'kotlin',
    phase: 'Phase 2',
    description: 'Retrofit service & Kotlinx Serialization DTOs for authorized Xtream Codes portals',
    content: `package com.senanova.core.network

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import retrofit2.http.GET
import retrofit2.http.Query

@Serializable
data class XtreamAuthResponse(
    @SerialName("user_info") val userInfo: XtreamUserInfo? = null
)

@Serializable
data class XtreamUserInfo(
    val username: String? = null,
    val status: String? = null,
    val auth: Int = 0
)

@Serializable
data class XtreamLiveStreamDto(
    val num: Int? = null,
    val name: String = "",
    @SerialName("stream_id") val streamId: Long,
    @SerialName("stream_icon") val streamIcon: String? = null,
    @SerialName("epg_channel_id") val epgChannelId: String? = null,
    @SerialName("category_id") val categoryId: String? = null,
    @SerialName("tv_archive") val tvArchive: Int = 0,
    @SerialName("tv_archive_duration") val tvArchiveDuration: Int = 0
)

interface XtreamApiService {
    @GET("player_api.php")
    suspend fun authenticate(
        @Query("username") username: String,
        @Query("password") password: String
    ): XtreamAuthResponse

    @GET("player_api.php")
    suspend fun getLiveStreams(
        @Query("username") username: String,
        @Query("password") password: String,
        @Query("action") action: String = "get_live_streams"
    ): List<XtreamLiveStreamDto>

    @GET("player_api.php")
    suspend fun getVodStreams(
        @Query("username") username: String,
        @Query("password") password: String,
        @Query("action") action: String = "get_vod_streams"
    ): List<XtreamLiveStreamDto>
}`,
  },
  {
    path: 'core-player/src/main/java/com/senanova/core/player/SenaNovaPlayerController.kt',
    module: 'core-player',
    language: 'kotlin',
    phase: 'Phase 4',
    description: 'Custom Media3 ExoPlayer engine with adaptive buffering, SW fallback, auto-recovery, and diagnostics',
    content: `package com.senanova.core.player

import android.content.Context
import androidx.annotation.OptIn
import androidx.media3.common.MediaItem
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.datasource.okhttp.OkHttpDataSource
import androidx.media3.exoplayer.DefaultLoadControl
import androidx.media3.exoplayer.DefaultRenderersFactory
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory
import com.senanova.core.common.BufferProfile
import com.senanova.core.common.DecoderMode
import com.senanova.core.common.SenaNovaPreferences
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import okhttp3.OkHttpClient
import javax.inject.Inject
import javax.inject.Singleton

data class PlaybackDiagnostics(
    val width: Int = 0,
    val height: Int = 0,
    val bufferedPositionMs: Long = 0,
    val retryCount: Int = 0,
    val lastError: String? = null
)

@Singleton
@OptIn(UnstableApi::class)
class SenaNovaPlayerController @Inject constructor(
    @ApplicationContext private val context: Context,
    private val okHttpClient: OkHttpClient,
    private val preferences: SenaNovaPreferences
) {
    private var exoPlayer: ExoPlayer? = null
    private var channelQueue: List<String> = emptyList()
    private var activeIndex = 0
    private var retryCount = 0

    private val _isActivelyPlaying = MutableStateFlow(false)
    val isActivelyPlaying: StateFlow<Boolean> = _isActivelyPlaying.asStateFlow()

    private val _diagnostics = MutableStateFlow(PlaybackDiagnostics())
    val diagnostics: StateFlow<PlaybackDiagnostics> = _diagnostics.asStateFlow()

    fun getOrCreatePlayer(forceSoftware: Boolean = false): ExoPlayer {
        exoPlayer?.let { return it }

        val prefs = preferences.state.value
        val (minBuf, maxBuf, startBuf) = when (prefs.bufferProfile) {
            BufferProfile.LOW_LATENCY -> Triple(5_000, 15_000, 1_500)
            BufferProfile.BALANCED -> Triple(15_000, 35_000, 2_500)
            BufferProfile.HIGH_STABILITY -> Triple(25_000, 60_000, 4_000)
        }

        val loadControl = DefaultLoadControl.Builder()
            .setBufferDurationsMs(minBuf, maxBuf, startBuf, 4_000)
            .build()

        val renderersFactory = DefaultRenderersFactory(context).apply {
            val mode = if (forceSoftware || prefs.decoderMode == DecoderMode.SOFTWARE_FALLBACK) {
                DefaultRenderersFactory.EXTENSION_RENDERER_MODE_PREFER
            } else {
                DefaultRenderersFactory.EXTENSION_RENDERER_MODE_ON
            }
            setExtensionRendererMode(mode)
            setEnableDecoderFallback(true)
        }

        val dataSourceFactory = OkHttpDataSource.Factory(okHttpClient)
            .setUserAgent(prefs.customUserAgent)

        return ExoPlayer.Builder(context, renderersFactory)
            .setLoadControl(loadControl)
            .setMediaSourceFactory(DefaultMediaSourceFactory(dataSourceFactory))
            .build()
            .apply {
                addListener(object : Player.Listener {
                    override fun onIsPlayingChanged(isPlaying: Boolean) {
                        _isActivelyPlaying.value = isPlaying
                    }

                    override fun onPlayerError(error: PlaybackException) {
                        if (retryCount < 3) {
                            retryCount++
                            _diagnostics.value = _diagnostics.value.copy(
                                retryCount = retryCount,
                                lastError = error.errorCodeName
                            )
                            prepare()
                            play()
                        } else {
                            _diagnostics.value = _diagnostics.value.copy(
                                lastError = "Recovery limit reached: \${error.errorCodeName}"
                            )
                        }
                    }
                })
            }
            .also { exoPlayer = it }
    }

    fun playUrl(url: String, queue: List<String> = emptyList()) {
        retryCount = 0
        if (queue.isNotEmpty()) {
            channelQueue = queue
            activeIndex = queue.indexOf(url).coerceAtLeast(0)
        }
        val player = getOrCreatePlayer()
        player.setMediaItem(MediaItem.fromUri(url))
        player.prepare()
        player.playWhenReady = true
    }

    fun zapRelative(delta: Int) {
        if (channelQueue.isEmpty()) return
        activeIndex = (activeIndex + delta + channelQueue.size) % channelQueue.size
        playUrl(channelQueue[activeIndex])
    }

    fun togglePlayPause() {
        exoPlayer?.let {
            if (it.isPlaying) it.pause() else it.play()
        }
    }

    fun release() {
        exoPlayer?.release()
        exoPlayer = null
        _isActivelyPlaying.value = false
    }
}`,
  },
  {
    path: 'feature-epg/src/main/java/com/senanova/feature/epg/EpgSyncWorker.kt',
    module: 'feature-epg',
    language: 'kotlin',
    phase: 'Phase 5',
    description: 'WorkManager background task to refresh XMLTV guides and prune expired programs',
    content: `package com.senanova.feature.epg

import android.content.Context
import androidx.hilt.work.HiltWorker
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import com.senanova.core.database.SenaNovaDao
import com.senanova.core.network.XmltvParser
import dagger.assisted.Assisted
import dagger.assisted.AssistedInject
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request

@HiltWorker
class EpgSyncWorker @AssistedInject constructor(
    @Assisted appContext: Context,
    @Assisted params: WorkerParameters,
    private val dao: SenaNovaDao,
    private val okHttpClient: OkHttpClient
) : CoroutineWorker(appContext, params) {

    override suspend fun doWork(): Result = withContext(Dispatchers.IO) {
        val epgUrl = inputData.getString("epg_url") ?: return@withContext Result.success()
        if (!epgUrl.startsWith("https://") && !inputData.getBoolean("allow_http", false)) {
            return@withContext Result.failure()
        }

        return@withContext runCatching {
            val request = Request.Builder().url(epgUrl).build()
            okHttpClient.newCall(request).execute().use { response ->
                if (!response.isSuccessful) return@runCatching Result.retry()
                val body = response.body ?: return@runCatching Result.failure()
                XmltvParser().parse(body.byteStream()) { batch ->
                    runBlocking { dao.upsertPrograms(batch) }
                }
            }
            val pruneBefore = System.currentTimeMillis() - 3 * 86_400_000L
            dao.pruneOldEpg(pruneBefore)
            Result.success()
        }.getOrElse { Result.retry() }
    }
}`,
  },
  {
    path: 'feature-home/src/main/java/com/senanova/feature/home/HomeTvScreen.kt',
    module: 'feature-home',
    language: 'kotlin',
    phase: 'Phase 3',
    description: 'Compose for TV 10-foot home screen with D-pad focus rings and horizontal content rows',
    content: `package com.senanova.feature.home

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.tv.material3.Card
import androidx.tv.material3.ExperimentalTvMaterial3Api
import com.senanova.core.database.ChannelEntity

@OptIn(ExperimentalTvMaterial3Api::class)
@Composable
fun HomeTvScreen(
    liveChannels: List<ChannelEntity>,
    onChannelSelected: (ChannelEntity) -> Unit
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(horizontal = 32.dp, vertical = 24.dp),
        verticalArrangement = Arrangement.spacedBy(24.dp)
    ) {
        item {
            Text(
                text = "Live Now",
                style = MaterialTheme.typography.headlineSmall,
                color = MaterialTheme.colorScheme.onBackground
            )
            LazyRow(
                contentPadding = PaddingValues(top = 12.dp),
                horizontalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                items(liveChannels, key = { it.id }) { channel ->
                    Card(
                        onClick = { onChannelSelected(channel) },
                        modifier = Modifier.width(240.dp)
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Text(text = channel.name, style = MaterialTheme.typography.titleMedium)
                            Text(
                                text = channel.groupTitle,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }
        }
    }
}`,
  },
  {
    path: 'core-network/src/test/java/com/senanova/core/network/M3uParserTest.kt',
    module: 'core-network',
    language: 'kotlin',
    phase: 'Phase 7',
    description: 'Unit tests verifying M3U attribute extraction, batch emission, and kind classification',
    content: `package com.senanova.core.network

import com.senanova.core.database.ChannelEntity
import org.junit.Assert.assertEquals
import org.junit.Test

class M3uParserTest {

    @Test
    fun parsesLiveAndVodEntriesWithCatchupAttributes() {
        val sample = """
            #EXTM3U
            #EXTINF:-1 tvg-id="sci.1" group-title="Science" catchup-days="5",Orbital HD
            https://example.org/live/orbital.m3u8
            #EXTINF:-1 group-title="Movies",Tears of Steel
            https://example.org/movie/tos.mp4
        """.trimIndent()

        val collected = mutableListOf<ChannelEntity>()
        val count = M3uParser().parseStream(sample.byteInputStream(), "prov_1") {
            collected.addAll(it)
        }

        assertEquals(2, count)
        assertEquals("LIVE", collected[0].kind)
        assertEquals(5, collected[0].catchUpDays)
        assertEquals("sci.1", collected[0].tvgId)
        assertEquals("MOVIE", collected[1].kind)
    }
}`,
  },
  {
    path: 'core-network/src/test/java/com/senanova/core/network/CredentialRedactorTest.kt',
    module: 'core-network',
    language: 'kotlin',
    phase: 'Phase 7',
    description: 'Unit tests ensuring credentials are always stripped from logs',
    content: `package com.senanova.core.network

import com.senanova.core.common.CredentialRedactor
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class CredentialRedactorTest {
    @Test
    fun redactsQueryParamsAndBasicAuth() {
        val url = "https://alice:secret123@portal.example.org/player_api.php?username=alice&password=secret123&token=abc"
        val clean = CredentialRedactor.redact(url)
        assertFalse(clean.contains("secret123"))
        assertFalse(clean.contains("abc"))
        assertTrue(clean.contains("[REDACTED]"))
    }
}`,
  },
];
