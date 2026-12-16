package io.github.t3chhax0r.player777

import android.app.Application
import androidx.annotation.OptIn
import androidx.media3.common.util.UnstableApi
import androidx.media3.database.StandaloneDatabaseProvider
import androidx.media3.datasource.cache.LeastRecentlyUsedCacheEvictor
import androidx.media3.datasource.cache.SimpleCache
import java.io.File

/** 整個 App 行程共用一個 PlayerHub：WebView 與播放控制在畫面關掉後仍然活著。 */
class App : Application() {
    val hub: PlayerHub by lazy { PlayerHub(this) }

    /**
     * 聽過的歌存在這裡（最多 4 GB，滿了先刪最久沒聽的）；系統空間不足時也可能被清掉。
     * 整首都在的歌，網頁會直接從這裡播，不用網路也不耗 API 額度。
     */
    @get:OptIn(UnstableApi::class)
    val audioCache: SimpleCache by lazy {
        SimpleCache(
            File(cacheDir, "audio"),
            LeastRecentlyUsedCacheEvictor(AUDIO_CACHE_MAX),
            StandaloneDatabaseProvider(this),
        )
    }

    override fun onCreate() {
        super.onCreate()
        instance = this
    }

    companion object {
        lateinit var instance: App
            private set

        const val AUDIO_CACHE_MAX = 4L * 1024 * 1024 * 1024
    }
}
