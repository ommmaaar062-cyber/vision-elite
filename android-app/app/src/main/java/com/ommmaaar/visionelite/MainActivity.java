package com.ommmaaar.visionelite;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.webkit.WebViewAssetLoader;

import org.json.JSONObject;

/**
 * VISION ELITE Android shell (v1.5.1).
 *
 * Root cause of the entry error card in the old APK: the app was loaded
 * from file:///android_asset/www/index.html. ES-module scripts and dynamic
 * import() chunks are blocked by CORS on file:// origins in WebView, so
 * the bundle never executed and the entry watchdog showed the recovery
 * card («تعذّر فتح التطبيق»).
 *
 * Fix: serve the bundled web build through AndroidX WebViewAssetLoader at
 * https://appassets.androidplatform.net/assets/www/index.html — a real
 * https origin where modules, dynamic imports and localStorage all work.
 * The web build uses relative paths (VITE_BASE=./), so ./assets/... chunk
 * URLs resolve under /assets/www/ and map back into the APK assets.
 *
 * Progress migration: any localStorage saved by an old file:// build is
 * read once via ve-migrate.html + a JS bridge and restored into the new
 * origin (only when it holds more progress than what is already there).
 */
public class MainActivity extends Activity {

    private static final String APP_URL =
            "https://appassets.androidplatform.net/assets/www/index.html";
    private static final String APP_HOST = "appassets.androidplatform.net";
    private static final String MIGRATE_URL = "file:///android_asset/www/ve-migrate.html";
    private static final String PREFS = "ve_shell";
    private static final String KEY_MIGRATED = "migrated_151";

    private WebView webView;
    private WebViewAssetLoader assetLoader;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private boolean appLoaded = false;
    private String migrationJson = null;

    /** Receives old file-origin localStorage from ve-migrate.html. */
    public class MigrationBridge {
        @JavascriptInterface
        public void store(final String json) {
            handler.post(() -> {
                migrationJson = json;
                loadApp();
            });
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getWindow().setStatusBarColor(Color.parseColor("#0a1f44"));
        getWindow().setNavigationBarColor(Color.parseColor("#0a1f44"));

        assetLoader = new WebViewAssetLoader.Builder()
                .setDomain(APP_HOST)
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#0a1f44"));

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);       // localStorage: profile + progress
        settings.setDatabaseEnabled(true);
        settings.setAllowContentAccess(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setMediaPlaybackRequiresUserGesture(false);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return assetLoader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                String scheme = url.getScheme();
                if (APP_HOST.equals(url.getHost())
                        || "file".equals(scheme) || "about".equals(scheme)
                        || "data".equals(scheme) || "blob".equals(scheme)) {
                    return false; // internal app pages
                }
                // External links (APK download, friend-challenge links, references)
                // open in the phone browser.
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, url));
                } catch (Exception ignored) {
                }
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                if (url != null && url.startsWith(APP_URL)) {
                    restoreMigrationIfNeeded(view);
                }
            }
        });

        setContentView(webView);

        SharedPreferences prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
        if (savedInstanceState != null) {
            settings.setAllowFileAccess(false);
            webView.restoreState(savedInstanceState);
            appLoaded = true;
        } else if (!prefs.getBoolean(KEY_MIGRATED, false)) {
            // One-time: read any progress an old file:// build saved, then
            // open the app from the https asset origin. Fallback timer so
            // entry can never hang on the migration page.
            settings.setAllowFileAccess(true);
            webView.addJavascriptInterface(new MigrationBridge(), "VeMigration");
            webView.loadUrl(MIGRATE_URL);
            handler.postDelayed(this::loadApp, 2000);
        } else {
            loadApp();
        }
    }

    private void loadApp() {
        if (appLoaded || webView == null) return;
        appLoaded = true;
        handler.removeCallbacksAndMessages(null);
        getSharedPreferences(PREFS, MODE_PRIVATE).edit()
                .putBoolean(KEY_MIGRATED, true).apply();
        webView.getSettings().setAllowFileAccess(false);
        webView.loadUrl(APP_URL);
    }

    /**
     * Restore migrated localStorage into the appassets origin, but only if
     * it carries more progress (points/answered) than what is already
     * there, so a fresh guest profile never overwrites real progress and
     * real progress is never rolled back. Reloads once after restoring.
     */
    private void restoreMigrationIfNeeded(WebView view) {
        if (migrationJson == null || migrationJson.length() < 3) return;
        final String json = migrationJson;
        migrationJson = null;
        view.removeJavascriptInterface("VeMigration");
        String script = "(function(){try{"
                + "var mig=" + JSONObject.quote(json) + ";"
                + "var data=JSON.parse(mig);"
                + "function score(raw){try{var d=JSON.parse(raw||'null');"
                + "if(!d||!d.users)return -1;var s=0;"
                + "d.users.forEach(function(u){s+=(u.points||0)+(u.answered||0);});"
                + "return s;}catch(e){return -1;}}"
                + "var cur=localStorage.getItem('vision-elite-v1');"
                + "if(score(data['vision-elite-v1'])>score(cur)){"
                + "Object.keys(data).forEach(function(k){"
                + "if(data[k]!=null)localStorage.setItem(k,data[k]);});"
                + "location.reload();}"
                + "}catch(e){}})();";
        view.evaluateJavascript(script, null);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) webView.saveState(outState);
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
