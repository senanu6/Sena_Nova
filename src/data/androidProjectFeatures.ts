import type { ProjectFile } from './androidProjectFilesA';

export const ANDROID_FILES_FEATURES: ProjectFile[] = [
  {
    path: 'app/src/main/java/com/senanova/app/navigation/SenaNovaNavHost.kt',
    module: 'app',
    language: 'kotlin',
    phase: 'Phase 3',
    description: 'Complete adaptive mobile + Android TV Compose navigation graph connecting all 14 modules',
    content: `package com.senanova.app.navigation

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.CalendarMonth
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.LiveTv
import androidx.compose.material.icons.outlined.Movie
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material.icons.outlined.VideoLibrary
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.senanova.core.player.PlayerScreen
import com.senanova.core.player.SenaNovaPlayerController
import com.senanova.feature.epg.EpgScreen
import com.senanova.feature.home.HomeScreen
import com.senanova.feature.livetv.LiveTvScreen
import com.senanova.feature.movies.MoviesScreen
import com.senanova.feature.onboarding.AddPlaylistScreen
import com.senanova.feature.onboarding.OnboardingScreen
import com.senanova.feature.search.SearchScreen
import com.senanova.feature.series.SeriesScreen
import com.senanova.feature.settings.ProfilesScreen
import com.senanova.feature.settings.SettingsScreen
import java.net.URLDecoder
import java.net.URLEncoder
import java.nio.charset.StandardCharsets

private data class NavDestination(val route: String, val label: String, val icon: ImageVector)

private val primaryDestinations = listOf(
    NavDestination("home", "Home", Icons.Outlined.Home),
    NavDestination("live", "Live", Icons.Outlined.LiveTv),
    NavDestination("epg", "Guide", Icons.Outlined.CalendarMonth),
    NavDestination("movies", "Movies", Icons.Outlined.Movie),
    NavDestination("series", "Series", Icons.Outlined.VideoLibrary),
    NavDestination("search", "Search", Icons.Outlined.Search),
    NavDestination("settings", "Settings", Icons.Outlined.Settings)
)

@Composable
fun SenaNovaNavHost(
    isTvDevice: Boolean,
    playerController: SenaNovaPlayerController
) {
    val navController = rememberNavController()
    val backStack by navController.currentBackStackEntryAsState()
    val currentRoute = backStack?.destination?.route ?: "home"
    val showChrome = !currentRoute.startsWith("player/") && currentRoute != "onboarding"

    fun openPlayer(url: String, title: String) {
        val encUrl = URLEncoder.encode(url, StandardCharsets.UTF_8.toString())
        val encTitle = URLEncoder.encode(title, StandardCharsets.UTF_8.toString())
        navController.navigate("player/\$encUrl/\$encTitle")
    }

    val content: @Composable (Modifier) -> Unit = { modifier ->
        NavHost(
            navController = navController,
            startDestination = "home",
            modifier = modifier
        ) {
            composable("onboarding") {
                OnboardingScreen(
                    onContinue = { navController.navigate("home") { popUpTo("onboarding") { inclusive = true } } },
                    onAddProvider = { navController.navigate("add-playlist") }
                )
            }
            composable("add-playlist") {
                AddPlaylistScreen(onDone = { navController.popBackStack() })
            }
            composable("home") {
                HomeScreen(
                    isTvDevice = isTvDevice,
                    onPlay = ::openPlayer,
                    onAddPlaylist = { navController.navigate("add-playlist") }
                )
            }
            composable("live") {
                LiveTvScreen(onPlay = ::openPlayer)
            }
            composable("epg") {
                EpgScreen(onPlay = ::openPlayer)
            }
            composable("movies") {
                MoviesScreen(onPlay = ::openPlayer)
            }
            composable("series") {
                SeriesScreen(onPlay = ::openPlayer)
            }
            composable("search") {
                SearchScreen(onPlay = ::openPlayer)
            }
            composable("settings") {
                SettingsScreen(
                    onOpenProfiles = { navController.navigate("profiles") },
                    onOpenAddPlaylist = { navController.navigate("add-playlist") }
                )
            }
            composable("profiles") {
                ProfilesScreen(onBack = { navController.popBackStack() })
            }
            composable(
                route = "player/{url}/{title}",
                arguments = listOf(
                    navArgument("url") { type = NavType.StringType },
                    navArgument("title") { type = NavType.StringType }
                )
            ) { entry ->
                val url = URLDecoder.decode(entry.arguments?.getString("url").orEmpty(), StandardCharsets.UTF_8.toString())
                val title = URLDecoder.decode(entry.arguments?.getString("title").orEmpty(), StandardCharsets.UTF_8.toString())
                PlayerScreen(
                    streamUrl = url,
                    title = title,
                    controller = playerController,
                    onClose = { navController.popBackStack() }
                )
            }
        }
    }

    if (isTvDevice && showChrome) {
        Row(modifier = Modifier.fillMaxSize()) {
            NavigationRail {
                primaryDestinations.forEach { dest ->
                    NavigationRailItem(
                        selected = currentRoute == dest.route,
                        onClick = { navController.navigate(dest.route) { launchSingleTop = true } },
                        icon = { Icon(dest.icon, contentDescription = dest.label) },
                        label = { Text(dest.label) }
                    )
                }
                NavigationRailItem(
                    selected = currentRoute == "profiles",
                    onClick = { navController.navigate("profiles") { launchSingleTop = true } },
                    icon = { Icon(Icons.Outlined.Person, contentDescription = "Profiles") },
                    label = { Text("Profiles") }
                )
            }
            content(Modifier.weight(1f).fillMaxSize())
        }
    } else {
        Scaffold(
            bottomBar = {
                if (showChrome) {
                    NavigationBar {
                        primaryDestinations.take(5).forEach { dest ->
                            NavigationBarItem(
                                selected = currentRoute == dest.route,
                                onClick = { navController.navigate(dest.route) { launchSingleTop = true } },
                                icon = { Icon(dest.icon, contentDescription = dest.label) },
                                label = { Text(dest.label) }
                            )
                        }
                    }
                }
            }
        ) { padding ->
            Column(modifier = Modifier.fillMaxSize().padding(padding)) {
                content(Modifier.fillMaxSize())
            }
        }
    }
}`,
  },
  {
    path: 'core-player/src/main/java/com/senanova/core/player/PlayerScreen.kt',
    module: 'core-player',
    language: 'kotlin',
    phase: 'Phase 4',
    description: 'Compose Media3 PlayerView wrapper with playback controls, zapping, diagnostics overlay, and retry button',
    content: `package com.senanova.core.player

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.media3.ui.PlayerView

@Composable
fun PlayerScreen(
    streamUrl: String,
    title: String,
    controller: SenaNovaPlayerController,
    onClose: () -> Unit
) {
    val diagnostics by controller.diagnostics.collectAsState()
    var showDiagnostics by remember { mutableStateOf(false) }

    val exoPlayer = remember(streamUrl) { controller.getOrCreatePlayer() }

    LaunchedEffect(streamUrl) {
        controller.playUrl(streamUrl)
    }

    DisposableEffect(Unit) {
        onDispose {
            controller.release()
        }
    }

    Box(modifier = Modifier.fillMaxSize().background(Color.Black)) {
        AndroidView(
            factory = { ctx ->
                PlayerView(ctx).apply {
                    player = exoPlayer
                    useController = true
                    setShowBuffering(PlayerView.SHOW_BUFFERING_WHEN_PLAYING)
                }
            },
            modifier = Modifier.fillMaxSize()
        )

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color.Black.copy(alpha = 0.55f))
                .padding(horizontal = 16.dp, vertical = 10.dp)
                .align(Alignment.TopCenter),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = title,
                color = Color.White,
                style = MaterialTheme.typography.titleMedium
            )
            Row {
                IconButton(onClick = { showDiagnostics = !showDiagnostics }) {
                    Icon(Icons.Outlined.Info, contentDescription = "Diagnostics", tint = Color.White)
                }
                IconButton(onClick = { controller.playUrl(streamUrl) }) {
                    Icon(Icons.Outlined.Refresh, contentDescription = "Retry", tint = Color.White)
                }
                IconButton(onClick = onClose) {
                    Icon(Icons.Outlined.Close, contentDescription = "Close", tint = Color.White)
                }
            }
        }

        if (showDiagnostics) {
            Surface(
                color = Color.Black.copy(alpha = 0.8f),
                modifier = Modifier.align(Alignment.TopStart).padding(top = 64.dp, start = 16.dp)
            ) {
                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("Retries: \${diagnostics.retryCount}", color = Color.White, style = MaterialTheme.typography.bodySmall)
                    Text("Buffered: \${diagnostics.bufferedPositionMs} ms", color = Color.White, style = MaterialTheme.typography.bodySmall)
                    diagnostics.lastError?.let {
                        Text("Error: \$it", color = Color(0xFFFCA5A5), style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
        }
    }
}`,
  },
  {
    path: 'feature-onboarding/src/main/java/com/senanova/feature/onboarding/ProviderViewModel.kt',
    module: 'feature-onboarding',
    language: 'kotlin',
    phase: 'Phase 2',
    description: 'ViewModel handling M3U streaming import, sample playlist loading, and Keystore-encrypted Xtream login',
    content: `package com.senanova.feature.onboarding

import android.content.Context
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.senanova.core.database.ProviderEntity
import com.senanova.core.database.SenaNovaDao
import com.senanova.core.network.M3uParser
import com.senanova.core.network.SecureCredentialStore
import dagger.hilt.android.lifecycle.HiltViewModel
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import okhttp3.OkHttpClient
import okhttp3.Request
import javax.inject.Inject

data class ImportUiState(
    val isBusy: Boolean = false,
    val message: String? = null,
    val error: String? = null
)

@HiltViewModel
class ProviderViewModel @Inject constructor(
    @ApplicationContext private val context: Context,
    private val dao: SenaNovaDao,
    private val okHttpClient: OkHttpClient,
    private val m3uParser: M3uParser,
    private val credentialStore: SecureCredentialStore
) : ViewModel() {

    private val _state = MutableStateFlow(ImportUiState())
    val state: StateFlow<ImportUiState> = _state.asStateFlow()

    fun loadBundledSample() {
        viewModelScope.launch(Dispatchers.IO) {
            _state.value = ImportUiState(isBusy = true)
            runCatching {
                val id = "provider_sample"
                val count = context.assets.open("sample_authorized.m3u").use { stream ->
                    m3uParser.parseStream(stream, id) { batch ->
                        runBlocking { dao.upsertChannels(batch) }
                    }
                }
                dao.upsertProvider(
                    ProviderEntity(
                        id = id,
                        name = "Public Domain Sample",
                        type = "M3U_LOCAL",
                        baseUrl = "bundled://sample_authorized.m3u",
                        epgUrl = null,
                        lastSyncedAtMs = System.currentTimeMillis()
                    )
                )
                count
            }.onSuccess { count ->
                _state.value = ImportUiState(message = "Loaded \$count sample authorized streams.")
            }.onFailure { err ->
                _state.value = ImportUiState(error = err.message ?: "Failed to load sample playlist.")
            }
        }
    }

    fun importM3uUrl(name: String, url: String) {
        if (!url.startsWith("https://") && !url.startsWith("http://")) {
            _state.value = ImportUiState(error = "Enter a valid HTTP/HTTPS playlist URL.")
            return
        }
        viewModelScope.launch(Dispatchers.IO) {
            _state.value = ImportUiState(isBusy = true)
            runCatching {
                val req = Request.Builder().url(url.trim()).build()
                val id = "prov_\${System.currentTimeMillis()}"
                val count = okHttpClient.newCall(req).execute().use { res ->
                    if (!res.isSuccessful) error("HTTP \${res.code}")
                    val body = res.body ?: error("Empty response")
                    m3uParser.parseStream(body.byteStream(), id) { batch ->
                        runBlocking { dao.upsertChannels(batch) }
                    }
                }
                dao.upsertProvider(
                    ProviderEntity(
                        id = id,
                        name = name.ifBlank { "Imported M3U" },
                        type = "M3U_URL",
                        baseUrl = url.trim(),
                        epgUrl = null,
                        lastSyncedAtMs = System.currentTimeMillis(),
                        allowCleartextHttp = url.startsWith("http://")
                    )
                )
                count
            }.onSuccess { count ->
                _state.value = ImportUiState(message = "Imported \$count streams.")
            }.onFailure { err ->
                _state.value = ImportUiState(error = err.message ?: "Failed to import playlist.")
            }
        }
    }

    fun saveXtreamProvider(name: String, serverUrl: String, username: String, password: String) {
        if (serverUrl.isBlank() || username.isBlank() || password.isBlank()) {
            _state.value = ImportUiState(error = "Complete server URL, username, and password.")
            return
        }
        val id = "xt_\${System.currentTimeMillis()}"
        credentialStore.saveCredential(id, username.trim(), password.trim())
        viewModelScope.launch(Dispatchers.IO) {
            dao.upsertProvider(
                ProviderEntity(
                    id = id,
                    name = name.ifBlank { "Xtream Provider" },
                    type = "XTREAM",
                    baseUrl = serverUrl.trim(),
                    epgUrl = "\${serverUrl.trim().trimEnd('/')}/xmltv.php",
                    lastSyncedAtMs = System.currentTimeMillis(),
                    allowCleartextHttp = serverUrl.startsWith("http://")
                )
            )
            _state.value = ImportUiState(message = "Saved encrypted Xtream credentials to Android Keystore.")
        }
    }
}`,
  },
  {
    path: 'feature-onboarding/src/main/java/com/senanova/feature/onboarding/OnboardingScreen.kt',
    module: 'feature-onboarding',
    language: 'kotlin',
    phase: 'Phase 3',
    description: 'Welcome onboarding screen for mobile and TV',
    content: `package com.senanova.feature.onboarding

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

@Composable
fun OnboardingScreen(
    onContinue: () -> Unit,
    onAddProvider: () -> Unit
) {
    Column(
        modifier = Modifier.fillMaxSize().padding(28.dp),
        verticalArrangement = Arrangement.Center
    ) {
        Text("SenaNova", style = MaterialTheme.typography.displaySmall, color = MaterialTheme.colorScheme.primary)
        Spacer(Modifier.height(12.dp))
        Text(
            "A faster, cleaner IPTV player built for touch and ten-foot TV.",
            style = MaterialTheme.typography.headlineSmall
        )
        Spacer(Modifier.height(12.dp))
        Text(
            "Import your own authorized M3U playlists, Xtream Codes accounts, and XMLTV program guides.",
            style = MaterialTheme.typography.bodyLarge,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Spacer(Modifier.height(28.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Button(onClick = onContinue) { Text("Open Player") }
            OutlinedButton(onClick = onAddProvider) { Text("Add Playlist") }
        }
    }
}`,
  },
  {
    path: 'feature-onboarding/src/main/java/com/senanova/feature/onboarding/AddPlaylistScreen.kt',
    module: 'feature-onboarding',
    language: 'kotlin',
    phase: 'Phase 2',
    description: 'Add M3U URL, load sample authorized playlist, or connect Xtream Codes account',
    content: `package com.senanova.feature.onboarding

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel

@Composable
fun AddPlaylistScreen(
    onDone: () -> Unit,
    viewModel: ProviderViewModel = hiltViewModel()
) {
    val state by viewModel.state.collectAsState()
    var name by remember { mutableStateOf("") }
    var m3uUrl by remember { mutableStateOf("") }
    var xtServer by remember { mutableStateOf("") }
    var xtUser by remember { mutableStateOf("") }
    var xtPass by remember { mutableStateOf("") }

    Column(
        modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Add Playlist or Provider", style = MaterialTheme.typography.headlineSmall)
        OutlinedButton(onClick = { viewModel.loadBundledSample() }) {
            Text("Load Public-Domain Sample Playlist")
        }

        OutlinedTextField(
            value = name,
            onValueChange = { name = it },
            label = { Text("Provider Name") },
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = m3uUrl,
            onValueChange = { m3uUrl = it },
            label = { Text("M3U / M3U8 URL") },
            modifier = Modifier.fillMaxWidth()
        )
        Button(
            onClick = { viewModel.importM3uUrl(name, m3uUrl) },
            enabled = !state.isBusy
        ) { Text("Import M3U URL") }

        Text("Xtream Codes API", style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(top = 8.dp))
        OutlinedTextField(
            value = xtServer,
            onValueChange = { xtServer = it },
            label = { Text("Server URL (https://...)") },
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = xtUser,
            onValueChange = { xtUser = it },
            label = { Text("Username") },
            modifier = Modifier.fillMaxWidth()
        )
        OutlinedTextField(
            value = xtPass,
            onValueChange = { xtPass = it },
            label = { Text("Password") },
            visualTransformation = PasswordVisualTransformation(),
            modifier = Modifier.fillMaxWidth()
        )
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Button(onClick = { viewModel.saveXtreamProvider(name, xtServer, xtUser, xtPass) }) {
                Text("Save Encrypted Provider")
            }
            OutlinedButton(onClick = onDone) { Text("Done") }
        }

        state.message?.let { Text(it, color = MaterialTheme.colorScheme.primary) }
        state.error?.let { Text(it, color = MaterialTheme.colorScheme.error) }
    }
}`,
  },
  {
    path: 'feature-home/src/main/java/com/senanova/feature/home/HomeViewModel.kt',
    module: 'feature-home',
    language: 'kotlin',
    phase: 'Phase 3',
    description: 'Home dashboard ViewModel observing live channels, movies, and series from Room',
    content: `package com.senanova.feature.home

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.senanova.core.database.ChannelEntity
import com.senanova.core.database.SenaNovaDao
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import javax.inject.Inject

@HiltViewModel
class HomeViewModel @Inject constructor(dao: SenaNovaDao) : ViewModel() {
    val liveChannels: StateFlow<List<ChannelEntity>> = dao.observeByKind("LIVE")
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())
    val movies: StateFlow<List<ChannelEntity>> = dao.observeByKind("MOVIE")
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())
    val series: StateFlow<List<ChannelEntity>> = dao.observeByKind("SERIES")
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())
}`,
  },
  {
    path: 'feature-home/src/main/java/com/senanova/feature/home/HomeScreen.kt',
    module: 'feature-home',
    language: 'kotlin',
    phase: 'Phase 3',
    description: 'Adaptive Home Screen switching between TV Leanback rows and mobile/tablet layout',
    content: `package com.senanova.feature.home

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.senanova.core.database.ChannelEntity

@Composable
fun HomeScreen(
    isTvDevice: Boolean,
    onPlay: (String, String) -> Unit,
    onAddPlaylist: () -> Unit,
    viewModel: HomeViewModel = hiltViewModel()
) {
    val live by viewModel.liveChannels.collectAsState()
    val movies by viewModel.movies.collectAsState()

    if (isTvDevice && live.isNotEmpty()) {
        HomeTvScreen(
            liveChannels = live,
            onChannelSelected = { onPlay(it.streamUrl, it.name) }
        )
        return
    }

    if (live.isEmpty() && movies.isEmpty()) {
        Column(
            modifier = Modifier.fillMaxSize().padding(24.dp),
            verticalArrangement = Arrangement.Center
        ) {
            Text("Welcome to SenaNova", style = MaterialTheme.typography.headlineSmall)
            Text(
                "Add an authorized M3U playlist or load the sample public-domain playlist to begin.",
                style = MaterialTheme.typography.bodyMedium,
                modifier = Modifier.padding(vertical = 12.dp)
            )
            Button(onClick = onAddPlaylist) { Text("Add Playlist") }
        }
        return
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp)
    ) {
        if (live.isNotEmpty()) {
            item {
                Text("Live Now", style = MaterialTheme.typography.titleLarge)
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    contentPadding = PaddingValues(top = 8.dp)
                ) {
                    items(live.take(12), key = { it.id }) { ch ->
                        CatalogCard(ch, onPlay)
                    }
                }
            }
        }
        if (movies.isNotEmpty()) {
            item {
                Text("Movies", style = MaterialTheme.typography.titleLarge)
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    contentPadding = PaddingValues(top = 8.dp)
                ) {
                    items(movies.take(12), key = { it.id }) { mov ->
                        CatalogCard(mov, onPlay)
                    }
                }
            }
        }
    }
}

@Composable
private fun CatalogCard(item: ChannelEntity, onPlay: (String, String) -> Unit) {
    Card(
        modifier = Modifier.width(210.dp).clickable { onPlay(item.streamUrl, item.name) }
    ) {
        Column(modifier = Modifier.fillMaxWidth().padding(14.dp)) {
            Text(item.name, style = MaterialTheme.typography.titleMedium, maxLines = 1)
            Text(
                item.groupTitle,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 1
            )
        }
    }
}`,
  },
  {
    path: 'feature-live-tv/src/main/java/com/senanova/feature/livetv/LiveTvViewModel.kt',
    module: 'feature-live-tv',
    language: 'kotlin',
    phase: 'Phase 3',
    description: 'Live TV ViewModel with channel grouping from Room',
    content: `package com.senanova.feature.livetv

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.senanova.core.database.ChannelEntity
import com.senanova.core.database.SenaNovaDao
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import javax.inject.Inject

@HiltViewModel
class LiveTvViewModel @Inject constructor(dao: SenaNovaDao) : ViewModel() {
    val channels: StateFlow<List<ChannelEntity>> = dao.observeByKind("LIVE")
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())
    val groups: StateFlow<List<String>> = dao.observeGroups("LIVE")
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())
}`,
  },
  {
    path: 'feature-live-tv/src/main/java/com/senanova/feature/livetv/LiveTvScreen.kt',
    module: 'feature-live-tv',
    language: 'kotlin',
    phase: 'Phase 3',
    description: 'Live TV list with category filter chips and tap-to-play',
    content: `package com.senanova.feature.livetv

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.ListItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel

@Composable
fun LiveTvScreen(
    onPlay: (String, String) -> Unit,
    viewModel: LiveTvViewModel = hiltViewModel()
) {
    val channels by viewModel.channels.collectAsState()
    val groups by viewModel.groups.collectAsState()
    var activeGroup by remember { mutableStateOf("All") }

    val filtered = remember(channels, activeGroup) {
        if (activeGroup == "All") channels else channels.filter { it.groupTitle == activeGroup }
    }

    Column(modifier = Modifier.fillMaxSize()) {
        Text(
            "Live TV",
            style = MaterialTheme.typography.headlineSmall,
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp)
        )
        LazyRow(
            contentPadding = PaddingValues(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            item {
                FilterChip(
                    selected = activeGroup == "All",
                    onClick = { activeGroup = "All" },
                    label = { Text("All") }
                )
            }
            items(groups) { g ->
                FilterChip(
                    selected = activeGroup == g,
                    onClick = { activeGroup = g },
                    label = { Text(g) }
                )
            }
        }
        LazyColumn(modifier = Modifier.fillMaxWidth().weight(1f)) {
            items(filtered, key = { it.id }) { ch ->
                ListItem(
                    headlineContent = { Text(ch.name) },
                    supportingContent = { Text(ch.groupTitle) },
                    leadingContent = { Text((ch.channelNumber ?: 0).toString()) },
                    modifier = Modifier.clickable { onPlay(ch.streamUrl, ch.name) }
                )
                HorizontalDivider()
            }
        }
    }
}`,
  },
  {
    path: 'feature-movies/src/main/java/com/senanova/feature/movies/MoviesViewModel.kt',
    module: 'feature-movies',
    language: 'kotlin',
    phase: 'Phase 3',
    description: 'Movies/VOD ViewModel backed by Room',
    content: `package com.senanova.feature.movies

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.senanova.core.database.ChannelEntity
import com.senanova.core.database.SenaNovaDao
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import javax.inject.Inject

@HiltViewModel
class MoviesViewModel @Inject constructor(dao: SenaNovaDao) : ViewModel() {
    val movies: StateFlow<List<ChannelEntity>> = dao.observeByKind("MOVIE")
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())
}`,
  },
  {
    path: 'feature-movies/src/main/java/com/senanova/feature/movies/MoviesScreen.kt',
    module: 'feature-movies',
    language: 'kotlin',
    phase: 'Phase 3',
    description: 'Responsive Movies / VOD grid screen',
    content: `package com.senanova.feature.movies

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.material3.Card
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel

@Composable
fun MoviesScreen(
    onPlay: (String, String) -> Unit,
    viewModel: MoviesViewModel = hiltViewModel()
) {
    val movies by viewModel.movies.collectAsState()
    Column(modifier = Modifier.fillMaxSize()) {
        Text("Movies", style = MaterialTheme.typography.headlineSmall, modifier = Modifier.padding(16.dp))
        LazyVerticalGrid(
            columns = GridCells.Adaptive(minSize = 160.dp),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            items(movies, key = { it.id }) { mov ->
                Card(modifier = Modifier.clickable { onPlay(mov.streamUrl, mov.name) }) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text(mov.name, style = MaterialTheme.typography.titleSmall, maxLines = 2)
                        Text(mov.groupTitle, style = MaterialTheme.typography.bodySmall)
                    }
                }
            }
        }
    }
}`,
  },
  {
    path: 'feature-series/src/main/java/com/senanova/feature/series/SeriesViewModel.kt',
    module: 'feature-series',
    language: 'kotlin',
    phase: 'Phase 3',
    description: 'Series ViewModel observing SERIES entries from Room',
    content: `package com.senanova.feature.series

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.senanova.core.database.ChannelEntity
import com.senanova.core.database.SenaNovaDao
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import javax.inject.Inject

@HiltViewModel
class SeriesViewModel @Inject constructor(dao: SenaNovaDao) : ViewModel() {
    val series: StateFlow<List<ChannelEntity>> = dao.observeByKind("SERIES")
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())
}`,
  },
  {
    path: 'feature-series/src/main/java/com/senanova/feature/series/SeriesScreen.kt',
    module: 'feature-series',
    language: 'kotlin',
    phase: 'Phase 3',
    description: 'Series browser screen',
    content: `package com.senanova.feature.series

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.ListItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel

@Composable
fun SeriesScreen(
    onPlay: (String, String) -> Unit,
    viewModel: SeriesViewModel = hiltViewModel()
) {
    val series by viewModel.series.collectAsState()
    Column(modifier = Modifier.fillMaxSize()) {
        Text("Series", style = MaterialTheme.typography.headlineSmall, modifier = Modifier.padding(16.dp))
        if (series.isEmpty()) {
            Text(
                "Import an M3U playlist or Xtream account with series items to browse seasons and episodes.",
                style = MaterialTheme.typography.bodyMedium,
                modifier = Modifier.padding(horizontal = 16.dp)
            )
        } else {
            LazyColumn {
                items(series, key = { it.id }) { show ->
                    ListItem(
                        headlineContent = { Text(show.name) },
                        supportingContent = { Text(show.groupTitle) },
                        modifier = Modifier.clickable { onPlay(show.streamUrl, show.name) }
                    )
                    HorizontalDivider()
                }
            }
        }
    }
}`,
  },
  {
    path: 'feature-epg/src/main/java/com/senanova/feature/epg/EpgViewModel.kt',
    module: 'feature-epg',
    language: 'kotlin',
    phase: 'Phase 5',
    description: 'EPG timeline ViewModel querying current and upcoming XMLTV window',
    content: `package com.senanova.feature.epg

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.senanova.core.database.EpgProgramEntity
import com.senanova.core.database.SenaNovaDao
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import javax.inject.Inject

@HiltViewModel
class EpgViewModel @Inject constructor(dao: SenaNovaDao) : ViewModel() {
    private val now = System.currentTimeMillis()
    val programs: StateFlow<List<EpgProgramEntity>> = dao.observeEpgWindow(
        fromMs = now - 2 * 3_600_000L,
        toMs = now + 12 * 3_600_000L
    ).stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())
}`,
  },
  {
    path: 'feature-epg/src/main/java/com/senanova/feature/epg/EpgScreen.kt',
    module: 'feature-epg',
    language: 'kotlin',
    phase: 'Phase 5',
    description: 'XMLTV Electronic Program Guide screen',
    content: `package com.senanova.feature.epg

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.ListItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel

@Composable
fun EpgScreen(
    onPlay: (String, String) -> Unit,
    viewModel: EpgViewModel = hiltViewModel()
) {
    val programs by viewModel.programs.collectAsState()
    Column(modifier = Modifier.fillMaxSize()) {
        Text("TV Guide", style = MaterialTheme.typography.headlineSmall, modifier = Modifier.padding(16.dp))
        if (programs.isEmpty()) {
            Text(
                "No XMLTV schedule cached yet. WorkManager refreshes guides automatically every 6 hours once a provider EPG URL is configured.",
                style = MaterialTheme.typography.bodyMedium,
                modifier = Modifier.padding(horizontal = 16.dp)
            )
        } else {
            LazyColumn {
                items(programs, key = { it.id }) { prog ->
                    ListItem(
                        headlineContent = { Text(prog.title) },
                        supportingContent = { Text("\${prog.channelTvgId} · \${prog.category}") }
                    )
                    HorizontalDivider()
                }
            }
        }
    }
}`,
  },
  {
    path: 'feature-search/src/main/java/com/senanova/feature/search/SearchViewModel.kt',
    module: 'feature-search',
    language: 'kotlin',
    phase: 'Phase 5',
    description: 'Cross-catalog search ViewModel',
    content: `package com.senanova.feature.search

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.senanova.core.database.ChannelEntity
import com.senanova.core.database.SenaNovaDao
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class SearchViewModel @Inject constructor(private val dao: SenaNovaDao) : ViewModel() {
    private val _results = MutableStateFlow<List<ChannelEntity>>(emptyList())
    val results: StateFlow<List<ChannelEntity>> = _results.asStateFlow()

    fun search(query: String) {
        viewModelScope.launch {
            _results.value = if (query.isBlank()) emptyList() else dao.searchCatalog(query.trim())
        }
    }
}`,
  },
  {
    path: 'feature-search/src/main/java/com/senanova/feature/search/SearchScreen.kt',
    module: 'feature-search',
    language: 'kotlin',
    phase: 'Phase 5',
    description: 'Search screen across channels, movies, and series',
    content: `package com.senanova.feature.search

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.ListItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel

@Composable
fun SearchScreen(
    onPlay: (String, String) -> Unit,
    viewModel: SearchViewModel = hiltViewModel()
) {
    val results by viewModel.results.collectAsState()
    var query by remember { mutableStateOf("") }

    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        Text("Search", style = MaterialTheme.typography.headlineSmall)
        OutlinedTextField(
            value = query,
            onValueChange = {
                query = it
                viewModel.search(it)
            },
            label = { Text("Search channels, movies, groups…") },
            modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp)
        )
        LazyColumn {
            items(results, key = { it.id }) { item ->
                ListItem(
                    headlineContent = { Text(item.name) },
                    supportingContent = { Text("\${item.kind} · \${item.groupTitle}") },
                    modifier = Modifier.clickable { onPlay(item.streamUrl, item.name) }
                )
                HorizontalDivider()
            }
        }
    }
}`,
  },
  {
    path: 'feature-settings/src/main/java/com/senanova/feature/settings/SettingsViewModel.kt',
    module: 'feature-settings',
    language: 'kotlin',
    phase: 'Phase 6',
    description: 'Settings & profile management ViewModel wired to DataStore and Room',
    content: `package com.senanova.feature.settings

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.senanova.core.common.AccentOption
import com.senanova.core.common.BufferProfile
import com.senanova.core.common.DecoderMode
import com.senanova.core.common.SenaNovaPreferences
import com.senanova.core.database.ProfileEntity
import com.senanova.core.database.SenaNovaDao
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import javax.inject.Inject

@HiltViewModel
class SettingsViewModel @Inject constructor(
    private val preferences: SenaNovaPreferences,
    private val dao: SenaNovaDao
) : ViewModel() {
    val prefs = preferences.state
    val profiles: StateFlow<List<ProfileEntity>> = dao.observeProfiles()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    fun setDarkTheme(enabled: Boolean) = viewModelScope.launch { preferences.setDarkTheme(enabled) }
    fun setAccent(accent: AccentOption) = viewModelScope.launch { preferences.setAccent(accent) }
    fun setBufferProfile(profile: BufferProfile) = viewModelScope.launch { preferences.setBufferProfile(profile) }
    fun setDecoderMode(mode: DecoderMode) = viewModelScope.launch { preferences.setDecoderMode(mode) }
    fun setAutoPip(enabled: Boolean) = viewModelScope.launch { preferences.setAutoPip(enabled) }

    fun createProfile(name: String, isKidsMode: Boolean) = viewModelScope.launch {
        val clean = name.trim()
        if (clean.isEmpty()) return@launch
        val initials = clean.split(Regex("\\\\s+")).mapNotNull { it.firstOrNull()?.uppercaseChar() }.take(2).joinToString("")
        dao.upsertProfile(
            ProfileEntity(
                id = "prof_\${System.currentTimeMillis()}",
                name = clean,
                avatarInitials = initials.ifEmpty { "SN" },
                isKidsMode = isKidsMode,
                accentName = prefs.value.accentTheme.name
            )
        )
    }

    fun deleteProfile(id: String) = viewModelScope.launch { dao.deleteProfile(id) }
}`,
  },
  {
    path: 'feature-settings/src/main/java/com/senanova/feature/settings/SettingsScreen.kt',
    module: 'feature-settings',
    language: 'kotlin',
    phase: 'Phase 6',
    description: 'Settings screen for theme, accents, decoder, buffering, and auto-PiP',
    content: `package com.senanova.feature.settings

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.senanova.core.common.AccentOption
import com.senanova.core.common.BufferProfile
import com.senanova.core.common.DecoderMode

@Composable
fun SettingsScreen(
    onOpenProfiles: () -> Unit,
    onOpenAddPlaylist: () -> Unit,
    viewModel: SettingsViewModel = hiltViewModel()
) {
    val prefs by viewModel.prefs.collectAsState()

    Column(
        modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("Settings", style = MaterialTheme.typography.headlineSmall)

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("AMOLED Dark Theme")
            Switch(checked = prefs.isDarkTheme, onCheckedChange = viewModel::setDarkTheme)
        }

        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Accent Color", style = MaterialTheme.typography.titleSmall)
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(AccentOption.entries) { opt ->
                    FilterChip(
                        selected = prefs.accentTheme == opt,
                        onClick = { viewModel.setAccent(opt) },
                        label = { Text(opt.name) }
                    )
                }
            }
        }

        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Buffer Profile", style = MaterialTheme.typography.titleSmall)
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(BufferProfile.entries) { bp ->
                    FilterChip(
                        selected = prefs.bufferProfile == bp,
                        onClick = { viewModel.setBufferProfile(bp) },
                        label = { Text(bp.name) }
                    )
                }
            }
        }

        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Decoder Mode", style = MaterialTheme.typography.titleSmall)
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(DecoderMode.entries) { dm ->
                    FilterChip(
                        selected = prefs.decoderMode == dm,
                        onClick = { viewModel.setDecoderMode(dm) },
                        label = { Text(dm.name) }
                    )
                }
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("Auto Picture-in-Picture")
            Switch(checked = prefs.autoPipOnLeave, onCheckedChange = viewModel::setAutoPip)
        }

        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            OutlinedButton(onClick = onOpenProfiles) { Text("Manage Profiles") }
            OutlinedButton(onClick = onOpenAddPlaylist) { Text("Add Playlist") }
        }
    }
}`,
  },
  {
    path: 'feature-settings/src/main/java/com/senanova/feature/settings/ProfilesScreen.kt',
    module: 'feature-settings',
    language: 'kotlin',
    phase: 'Phase 6',
    description: 'User profiles management screen',
    content: `package com.senanova.feature.settings

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.ListItem
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel

@Composable
fun ProfilesScreen(
    onBack: () -> Unit,
    viewModel: SettingsViewModel = hiltViewModel()
) {
    val profiles by viewModel.profiles.collectAsState()
    var newName by remember { mutableStateOf("") }

    Column(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Profiles", style = MaterialTheme.typography.headlineSmall)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
            OutlinedTextField(
                value = newName,
                onValueChange = { newName = it },
                label = { Text("New profile name") },
                modifier = Modifier.weight(1f)
            )
            Button(onClick = {
                viewModel.createProfile(newName, isKidsMode = false)
                newName = ""
            }) { Text("Add") }
        }
        LazyColumn(modifier = Modifier.weight(1f)) {
            items(profiles, key = { it.id }) { prof ->
                ListItem(
                    headlineContent = { Text(prof.name) },
                    supportingContent = { Text(if (prof.isKidsMode) "Kids Filter" else "Standard") },
                    trailingContent = {
                        TextButton(onClick = { viewModel.deleteProfile(prof.id) }) { Text("Delete") }
                    }
                )
                HorizontalDivider()
            }
        }
        OutlinedButton(onClick = onBack) { Text("Back") }
    }
}`,
  },
  {
    path: 'core-network/src/test/java/com/senanova/core/network/XmltvParserTest.kt',
    module: 'core-network',
    language: 'kotlin',
    phase: 'Phase 7',
    description: 'Unit test validating XMLTV timestamp parsing',
    content: `package com.senanova.core.network

import org.junit.Assert.assertTrue
import org.junit.Test

class XmltvParserTest {
    @Test
    fun parsesUtcTimestamp() {
        val ts = XmltvParser().parseTimestamp("20261224220000 +0000")
        assertTrue(ts > 0L)
    }
}`,
  },
  {
    path: 'core-player/src/test/java/com/senanova/core/player/PlayerRecoveryTest.kt',
    module: 'core-player',
    language: 'kotlin',
    phase: 'Phase 7',
    description: 'Unit test verifying initial PlaybackDiagnostics defaults',
    content: `package com.senanova.core.player

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class PlayerRecoveryTest {
    @Test
    fun diagnosticsDefaultStateIsClean() {
        val d = PlaybackDiagnostics()
        assertEquals(0, d.retryCount)
        assertNull(d.lastError)
    }
}`,
  },
];
