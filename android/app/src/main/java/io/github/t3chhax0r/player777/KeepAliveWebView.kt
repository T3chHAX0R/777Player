package io.github.t3chhax0r.player777

import android.content.Context
import android.view.View
import android.webkit.WebView

/**
 * App 退到背景時，讓網頁仍然維持「可見」。
 *
 * 播放佇列、找下一首、網址過期時重新解析，這些邏輯都在網頁裡。
 * Chromium 會把隱藏的網頁的計時器和網路請求凍結（瀏覽器裡因為 <audio> 正在出聲所以不會），
 * App 的聲音來自原生播放器，網頁看起來是「安靜又隱藏」，就會被凍結，導致背景換歌卡住。
 * 這裡讓 WebView 永遠回報視窗是可見的；省電的部分由網頁自己在背景時暫停動畫與歌詞捲動。
 */
class KeepAliveWebView(context: Context) : WebView(context) {
    override fun onWindowVisibilityChanged(visibility: Int) {
        super.onWindowVisibilityChanged(View.VISIBLE)
    }
}
