package com.anasbenben.marketlink;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public final class MainActivity extends Activity {
    private static final String SITE_PATH =
            "/gh/anasbenben89-cmyk/marketlink-android@v1.0.1/";
    private static final String APP_URL =
            "https://cdn.jsdelivr.net" + SITE_PATH + "index.html";
    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        webView = new WebView(this);
        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String path = uri.getPath();
                boolean appPage = (SITE_PATH + "index.html").equals(path)
                        || (SITE_PATH + "app.js").equals(path)
                        || (SITE_PATH + "styles.css").equals(path);
                if ("https".equals(uri.getScheme())
                        && "cdn.jsdelivr.net".equals(uri.getHost())
                        && (uri.getPort() == -1 || uri.getPort() == 443)
                        && appPage) {
                    return false;
                }
                startActivity(new Intent(Intent.ACTION_VIEW, uri));
                return true;
            }
        });
        webView.setWebChromeClient(new WebChromeClient());
        webView.addJavascriptInterface(new ShareBridge(this), "NativeShare");
        setContentView(webView);
        webView.loadUrl(APP_URL);
    }

    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    private static final class ShareBridge {
        private final Activity activity;

        ShareBridge(Activity activity) {
            this.activity = activity;
        }

        @JavascriptInterface
        public void share(String url) {
            activity.runOnUiThread(() -> {
                Intent sendIntent = new Intent(Intent.ACTION_SEND);
                sendIntent.setType("text/plain");
                sendIntent.putExtra(Intent.EXTRA_TEXT, url);
                activity.startActivity(Intent.createChooser(sendIntent, "Share product link"));
            });
        }
    }
}
