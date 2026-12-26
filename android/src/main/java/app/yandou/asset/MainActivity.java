package app.yandou.asset;

import android.app.Activity;
import android.content.*;
import android.content.res.AssetManager;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.view.WindowInsets;
import android.view.View;
import android.graphics.Color;
import android.view.WindowInsetsController;
import android.widget.FrameLayout;
import android.provider.MediaStore;
import android.webkit.*;
import android.app.DownloadManager;
import android.os.Environment;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import java.io.*;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private static final String SITE = "https://asset-maner.netlify.app";
    private static final int PICK = 1, CAMERA = 2, SAVE = 3;
    private WebView web;
    private FrameLayout viewport;
    private boolean immersive;
    private int topInset;

    private void setBarColors(int background) {
        boolean dark = Color.luminance(background) > 0.18;
        viewport.setBackgroundColor(background);
        if (Build.VERSION.SDK_INT >= 30) {
            int icons = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            getWindow().getInsetsController().setSystemBarsAppearance(dark ? icons : 0, icons);
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | (dark ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0));
            getWindow().setNavigationBarColor(background);
        }
    }

    private void applySafeArea(int left, int top, int right, int bottom) {
        viewport.setPadding(left, immersive ? 0 : top, right, bottom);
        if (topInset == top) return;
        topInset = top;
        if (immersive) web.evaluateJavascript("window.setYandouInset?.(" + top + ")", null);
    }
    private ValueCallback<Uri[]> upload;
    private Uri photo;
    private StringBuilder backup;
    private boolean retriedPage;

    private static boolean local(Uri u) {
        return "https".equals(u.getScheme()) && "asset-maner.netlify.app".equals(u.getAuthority());
    }

    // 老版本注册的 Service Worker 在升级后的首次启动仍可能接管请求。
    // 两条请求路径必须使用同一份 APK 资源，且全局回调不能持有 Activity。
    private static final class BundledAssets extends ServiceWorkerClient {
        private final AssetManager assets;

        BundledAssets(AssetManager assets) {
            this.assets = assets;
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (!local(uri) || !"GET".equals(request.getMethod())) return null;
            String path = uri.getPath();
            if (path == null || path.isEmpty() || path.contains("..") || path.startsWith("/api/")
                    || path.equals("/update.json") || path.startsWith("/downloads/")) return null;

            // Worker 发起的导航请求不一定带有 isForMainFrame 标记。
            boolean page = request.isForMainFrame() || path.equals("/") || path.equals("/stats")
                || path.equals("/settings") || path.equals("/auth/callback") || path.startsWith("/asset/");
            String name = page ? "index.html" : path.substring(1);
            String ext = name.substring(name.lastIndexOf('.') + 1);
            String mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
            switch (ext) {
                case "js": mime = "application/javascript"; break;
                case "css": mime = "text/css"; break;
                case "webp": mime = "image/webp"; break;
                case "ttf": mime = "font/ttf"; break;
                case "woff2": mime = "font/woff2"; break;
                case "webmanifest": mime = "application/manifest+json"; break;
            }
            String encoding = "js".equals(ext) || (mime != null && mime.startsWith("text/")) ? "UTF-8" : null;
            try {
                return new WebResourceResponse(mime, encoding, assets.open(name));
            } catch (IOException missing) {
                // 站点的 SPA 回退会为缺失的脚本和图片返回 HTML。
                if (path.startsWith("/assets/") || path.startsWith("/fonts/")) {
                    return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                        null, new ByteArrayInputStream(new byte[0]));
                }
                return null;
            }
        }
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        viewport = new FrameLayout(this);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= 29) getWindow().setStatusBarContrastEnforced(false);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            getWindow().setNavigationBarColor(Color.TRANSPARENT);
        }
        viewport.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets safe = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                applySafeArea(safe.left, safe.top, safe.right, safe.bottom);
                return WindowInsets.CONSUMED;
            }
            applySafeArea(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });
        setContentView(viewport);
        setBarColors(Color.WHITE);
        BundledAssets bundled = new BundledAssets(getApplicationContext().getAssets());
        ServiceWorkerController.getInstance().setServiceWorkerClient(bundled);
        startWebView(bundled);
    }

    private void startWebView(BundledAssets bundled) {
        immersive = false;
        retriedPage = false;
        web = new WebView(this);
        viewport.addView(web);
        viewport.requestApplyInsets();
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setUserAgentString(settings.getUserAgentString() + " YandouAndroid/1");
        web.setWebViewClient(new WebViewClient() {
            @Override public void onPageStarted(WebView view, String url, android.graphics.Bitmap icon) {
                // External sign-in pages do not implement the app's CSS safe area.
                immersive = false;
                viewport.requestApplyInsets();
                if (!local(Uri.parse(url))) setBarColors(Color.WHITE);
            }

            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame() && !retriedPage) {
                    retriedPage = true;
                    view.postDelayed(() -> {
                        if (view == web) view.loadUrl(SITE + "/?app=android&retry=1");
                    }, 250);
                }
            }

            @Override public void onPageFinished(WebView view, String url) {
                retriedPage = false;
            }

            @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                viewport.removeView(view);
                view.destroy();
                if (view == web && !isFinishing() && !isDestroyed()) {
                    upload = null;
                    backup = null;
                    startWebView(bundled);
                }
                return true;
            }

            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                return !local(u) && !("https".equals(u.getScheme()) && "github.com".equals(u.getAuthority()));
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return bundled.shouldInterceptRequest(r);
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> result, FileChooserParams params) {
                if (upload != null) upload.onReceiveValue(null);
                upload = result;
                try {
                    if (params.isCaptureEnabled()) {
                        File dir = new File(getCacheDir(), "camera");
                        dir.mkdirs();
                        photo = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".camera",
                            new File(dir, "capture.jpg"));
                        startActivityForResult(new Intent(MediaStore.ACTION_IMAGE_CAPTURE)
                            .putExtra(MediaStore.EXTRA_OUTPUT, photo)
                            .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION), CAMERA);
                    } else {
                        boolean json = false;
                        for (String type : params.getAcceptTypes()) {
                            if (type.contains("json")) json = true;
                        }
                        startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                            .addCategory(Intent.CATEGORY_OPENABLE).setType(json ? "*/*" : "image/*"), PICK);
                    }
                } catch (RuntimeException e) {
                    upload.onReceiveValue(null);
                    upload = null;
                    message("无法打开相机或相册");
                }
                return true;
            }

            @Override public boolean onJsPrompt(WebView v, String url, String msg, String data, JsPromptResult result) {
                if (!local(Uri.parse(url))) return super.onJsPrompt(v, url, msg, data, result);
                if ("system-bars".equals(msg)) {
                    immersive = true;
                    if (data != null && data.matches("#[0-9a-fA-F]{6}")) setBarColors(Color.parseColor(data));
                    viewport.requestApplyInsets();
                    result.confirm(Integer.toString(topInset));
                    return true;
                }
                if ("asset-widget".equals(msg)) {
                    AssetWidget.refresh(MainActivity.this, data);
                    result.confirm("ok");
                    return true;
                }
                if ("backup-start".equals(msg) || "backup-more".equals(msg)) {
                    if ("backup-start".equals(msg)) backup = new StringBuilder();
                    if (backup == null || data == null || backup.length() + data.length() > 67108864) {
                        backup = null;
                        result.cancel();
                    } else {
                        backup.append(data);
                        result.confirm("ok");
                    }
                    return true;
                }
                if (!msg.startsWith("export-json:") || backup == null)
                    return super.onJsPrompt(v, url, msg, data, result);
                result.confirm("");
                try {
                    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType("application/json")
                        .putExtra(Intent.EXTRA_TITLE, msg.substring("export-json:".length())), SAVE);
                } catch (ActivityNotFoundException e) {
                    backup = null;
                    message("无法打开文件管理器");
                }
                return true;
            }
        });
        web.setDownloadListener((url, userAgent, contentDisposition, mimeType, contentLength) -> {
            try {
                Uri uri = Uri.parse(url);
                String filename = URLUtil.guessFileName(url, contentDisposition, mimeType);
                DownloadManager.Request request = new DownloadManager.Request(uri);
                request.setTitle(filename);
                request.setDescription("彦豆小库更新包");
                request.setMimeType("application/vnd.android.package-archive");
                request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, filename);
                ((DownloadManager) getSystemService(DOWNLOAD_SERVICE)).enqueue(request);
                message("已开始下载更新 APK");
            } catch (RuntimeException e) {
                message("无法下载更新 APK");
            }
        });
        web.setBackgroundColor(Color.WHITE);
        web.loadUrl(SITE + "/?app=android");
    }

    @Override protected void onActivityResult(int request, int status, Intent data) {
        super.onActivityResult(request, status, data);
        Uri uri = data == null ? null : data.getData();
        if (request == SAVE) {
            StringBuilder json = backup;
            backup = null;
            if (status != RESULT_OK || uri == null || json == null) return;
            final Uri destination = uri;
            new Thread(() -> {
                try (OutputStream stream = getContentResolver().openOutputStream(destination, "wt")) {
                    if (stream == null) throw new IOException();
                    try (Writer out = new OutputStreamWriter(stream, StandardCharsets.UTF_8)) {
                        for (int i = 0; i < json.length(); i += 65536)
                            out.write(json.substring(i, Math.min(i + 65536, json.length())));
                    }
                } catch (IOException | RuntimeException e) {
                    runOnUiThread(() -> message("导出失败"));
                    return;
                }
                runOnUiThread(() -> message("已保存备份"));
            }).start();
        } else if (upload != null) {
            if (request == CAMERA) uri = photo;
            upload.onReceiveValue(status == RESULT_OK && uri != null ? new Uri[]{uri} : null);
            upload = null;
        }
    }

    private void message(String text) { Toast.makeText(this, text, Toast.LENGTH_SHORT).show(); }

    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }
}
