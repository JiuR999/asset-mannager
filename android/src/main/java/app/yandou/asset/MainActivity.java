package app.yandou.asset;

import android.app.Activity;
import android.content.*;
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

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        viewport = new FrameLayout(this);
        web = new WebView(this);
        viewport.addView(web);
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
                    view.postDelayed(() -> view.loadUrl(SITE + "/?retry=1"), 250);
                }
            }

            @Override public void onPageFinished(WebView view, String url) {
                retriedPage = false;
            }

            @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                view.destroy();
                web = new WebView(MainActivity.this);
                viewport.removeAllViews();
                viewport.addView(web);
                web.loadUrl(SITE + "/?app=android&retry=render");
                return true;
            }

            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                return !local(u) && !("https".equals(u.getScheme()) && "github.com".equals(u.getAuthority()));
            }

            // Keep the deployed origin for OAuth and API requests. Serve the SPA from the APK.
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!local(u) || !"GET".equals(r.getMethod())) return null;
                String path = u.getPath();
                // 更新清单和 APK 必须从线上读取，不能被旧 APK 的内置 assets 截获。
                if ("/update.json".equals(path) || (path != null && path.startsWith("/downloads/"))) return null;
                if (path == null || path.startsWith("/api/") || path.contains("..")) return null;
                String name = r.isForMainFrame() ? "index.html" : path.substring(1);
                String ext = name.substring(name.lastIndexOf('.') + 1);
                String mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                if ("js".equals(ext)) mime = "application/javascript";
                if ("webmanifest".equals(ext)) mime = "application/manifest+json";
                try {
                    return new WebResourceResponse(mime, "UTF-8", getAssets().open(name));
                } catch (IOException missing) { return null; }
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
