package io.github.t3chhax0r.player777

import android.app.PendingIntent
import android.content.Intent
import androidx.annotation.OptIn
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.ForwardingPlayer
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.datasource.DefaultHttpDataSource
import androidx.media3.datasource.HttpDataSource
import androidx.media3.datasource.cache.CacheDataSource
import androidx.media3.exoplayer.DefaultLoadControl
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.analytics.AnalyticsListener
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory
import androidx.media3.exoplayer.source.LoadEventInfo
import androidx.media3.exoplayer.source.MediaLoadData
import androidx.media3.exoplayer.upstream.DefaultLoadErrorHandlingPolicy
import androidx.media3.exoplayer.upstream.LoadErrorHandlingPolicy
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService
import java.io.IOException

/**
 * 原生播放服務（Media3）。
 * - 音訊焦點交給 ExoPlayer 自動處理：來電、導航語音時暫停，結束後自動恢復
 * - 拔耳機／藍芽斷線時自動暫停（becoming noisy）
 * - 播放中是前景服務，系統不會把 App 回收；暫停或播完後還會保持 10 分鐘（Media3 1.6+）
 * - 通知列、鎖屏、耳機與藍芽按鍵都透過 MediaSession 送進來
 * - 網路不好時：整首歌盡量先下載進記憶體、下一首提早預載、聽過的歌存在磁碟快取
 */
class PlaybackService : MediaSessionService() {
    private var session: MediaSession? = null

    @OptIn(UnstableApi::class)
    override fun onCreate() {
        super.onCreate()

        // 有快取就直接讀磁碟（單曲循環、上一首、常聽的歌不用再下載）
        val http = DefaultHttpDataSource.Factory()
            .setConnectTimeoutMs(15_000)
            .setReadTimeoutMs(20_000)
            .setAllowCrossProtocolRedirects(true)
        val cached = CacheDataSource.Factory()
            .setCache(App.instance.audioCache)
            .setUpstreamDataSourceFactory(http)
            .setFlags(CacheDataSource.FLAG_IGNORE_CACHE_ON_ERROR)
        val sources = DefaultMediaSourceFactory(cached)
            // 網路斷掉就一直等它回來（像 YouTube Music）；網址過期（403 等）則馬上回報讓網頁換新網址
            .setLoadErrorHandlingPolicy(PatientLoadErrorPolicy())

        // 預設只往前緩衝 50 秒；改成盡量把整首歌載完（上限 48 MB，約 20 分鐘的 320k）
        // 卡住之後先存 10 秒再播：網路慢時才不會變成「播 2 秒、卡 10 秒」一直斷斷續續
        val loadControl = DefaultLoadControl.Builder()
            .setBufferDurationsMs(
                /* minBufferMs = */ 20 * 60_000,
                /* maxBufferMs = */ 20 * 60_000,
                /* bufferForPlaybackMs = */ 2_000,
                /* bufferForPlaybackAfterRebufferMs = */ 10_000,
            )
            .setTargetBufferBytes(48 * 1024 * 1024)
            .setPrioritizeTimeOverSizeThresholds(false)
            .build()

        val exo = ExoPlayer.Builder(this)
            .setMediaSourceFactory(sources)
            .setLoadControl(loadControl)
            .setAudioAttributes(
                AudioAttributes.Builder()
                    .setUsage(C.USAGE_MEDIA)
                    .setContentType(C.AUDIO_CONTENT_TYPE_MUSIC)
                    .build(),
                /* handleAudioFocus = */ true,
            )
            .setHandleAudioBecomingNoisy(true)
            .setWakeMode(C.WAKE_MODE_NETWORK)
            .build()
        exo.addAnalyticsListener(DownloadLogger())

        val openApp = PendingIntent.getActivity(
            this, 0,
            Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )
        session = MediaSession.Builder(this, QueueBridgePlayer(exo))
            .setSessionActivity(openApp)
            .build()
    }

    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaSession? = session

    // 從最近使用清單滑掉 App 時：沒在播就結束服務；正在播就繼續（跟一般音樂 App 一樣）
    @OptIn(UnstableApi::class)
    override fun onTaskRemoved(rootIntent: Intent?) {
        val p = session?.player
        if (p == null || !p.playWhenReady || p.mediaItemCount == 0 || p.playbackState == Player.STATE_ENDED) {
            pauseAllPlayersAndStopSelf()
        }
    }

    override fun onDestroy() {
        session?.run {
            player.release()
            release()
        }
        session = null
        super.onDestroy()
    }
}

/**
 * 下載出錯時怎麼辦：
 * - 伺服器回 4xx/5xx（多半是網址過期的 403）：不要重試，馬上報錯，讓網頁重新解析網址
 * - 網路斷線、逾時：一直重試（間隔最多 5 秒），網路回來就自動接著下載，不會因為斷線太久就停掉
 */
@OptIn(UnstableApi::class)
class PatientLoadErrorPolicy : DefaultLoadErrorHandlingPolicy() {
    override fun getRetryDelayMsFor(loadErrorInfo: LoadErrorHandlingPolicy.LoadErrorInfo): Long {
        val badStatus = generateSequence(loadErrorInfo.exception as Throwable?) { it.cause }
            .any { it is HttpDataSource.InvalidResponseCodeException }
        if (badStatus) return C.TIME_UNSET
        val d = super.getRetryDelayMsFor(loadErrorInfo)
        return if (d == C.TIME_UNSET) d else minOf(loadErrorInfo.errorCount * 1000L, 5000L)
    }

    override fun getMinimumLoadableRetryCount(dataType: Int): Int = Int.MAX_VALUE
}

/** 把下載失敗／恢復寫進網頁的診斷紀錄（連續失敗時只記第 1 次和每 10 次，避免洗版） */
@OptIn(UnstableApi::class)
class DownloadLogger : AnalyticsListener {
    private var streak = 0

    override fun onLoadError(
        eventTime: AnalyticsListener.EventTime,
        loadEventInfo: LoadEventInfo,
        mediaLoadData: MediaLoadData,
        error: IOException,
        wasCanceled: Boolean,
    ) {
        streak++
        if (streak == 1 || streak % 10 == 0) {
            val why = generateSequence(error as Throwable?) { it.cause }
                .firstNotNullOfOrNull { (it as? HttpDataSource.InvalidResponseCodeException)?.let { e -> "HTTP ${e.responseCode}" } }
                ?: (error.javaClass.simpleName + (error.message?.let { " " + it.take(60) } ?: ""))
            App.instance.hub.log("下載失敗（第 $streak 次）：$why")
        }
    }

    override fun onLoadCompleted(
        eventTime: AnalyticsListener.EventTime,
        loadEventInfo: LoadEventInfo,
        mediaLoadData: MediaLoadData,
    ) {
        if (streak > 0) App.instance.hub.log("下載恢復並完成（之前失敗 $streak 次）")
        streak = 0
    }
}

/**
 * 播放佇列在網頁端管理。原生播放器裡最多放「目前這首 + 網頁預先交過來的下一首」。
 * 這個包裝讓通知列與耳機永遠顯示「上一首／下一首」：
 * - 下一首已經預載好 → 直接在原生端切過去（背景也不用等網頁），再通知網頁同步
 * - 還沒預載 → 轉給網頁決定
 */
class QueueBridgePlayer(player: Player) : ForwardingPlayer(player) {
    private val extra = listOf(
        Player.COMMAND_SEEK_TO_NEXT,
        Player.COMMAND_SEEK_TO_NEXT_MEDIA_ITEM,
        Player.COMMAND_SEEK_TO_PREVIOUS,
        Player.COMMAND_SEEK_TO_PREVIOUS_MEDIA_ITEM,
    )

    override fun getAvailableCommands(): Player.Commands =
        super.getAvailableCommands().buildUpon().addAll(*extra.toIntArray()).build()

    override fun isCommandAvailable(command: Int): Boolean =
        command in extra || super.isCommandAvailable(command)

    override fun hasNextMediaItem(): Boolean = true
    override fun hasPreviousMediaItem(): Boolean = true

    override fun seekToNext() = skipNext()
    override fun seekToNextMediaItem() = skipNext()
    override fun seekToPrevious() = App.instance.hub.sendCommand("prev")
    override fun seekToPreviousMediaItem() = App.instance.hub.sendCommand("prev")

    private fun skipNext() {
        val p = wrappedPlayer
        if (p.currentMediaItemIndex + 1 < p.mediaItemCount) p.seekTo(p.currentMediaItemIndex + 1, 0L)
        else App.instance.hub.sendCommand("next")
    }
}
