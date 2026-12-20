package app.yandou.asset;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

public class AssetWidget extends AppWidgetProvider {
    private static final int[] NAMES = { R.id.name1, R.id.name2, R.id.name3 };
    private static final int[] VALUES = { R.id.value1, R.id.value2, R.id.value3 };

    protected boolean compact() { return false; }

    static void refresh(Context context, String data) {
        context.getSharedPreferences("widget", Context.MODE_PRIVATE).edit().putString("summary", data).apply();
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        for (AssetWidget widget : new AssetWidget[]{new AssetWidget(), new SmallAssetWidget()}) {
            int[] ids = manager.getAppWidgetIds(new ComponentName(context, widget.getClass()));
            if (ids.length > 0) widget.onUpdate(context, manager, ids);
        }
    }

    private static class Item {
        final LocalDate bought;
        final long days;
        final double price, daily;
        final String name;

        Item(JSONArray row, LocalDate today) throws JSONException {
            bought = LocalDate.parse(row.getString(0));
            days = Math.max(1L, ChronoUnit.DAYS.between(bought, today));
            price = row.getDouble(1);
            daily = price / days;
            name = row.getString(2);
        }

        double score(String mode) {
            switch (mode) {
                case "price": return price;
                case "age": return days;
                case "recent": return bought.toEpochDay();
                default: return daily;
            }
        }

        String label(String mode) {
            if ("age".equals(mode)) return days + "天";
            if ("recent".equals(mode)) return bought.toString().substring(5);
            double n = score(mode);
            if (n >= 10000) return String.format(Locale.CHINA, "¥%.1f万", n / 10000);
            return String.format(Locale.CHINA, n >= 100 ? "¥%.0f" : "¥%.2f", n);
        }
    }

    private static String money(double n) {
        return String.format(Locale.CHINA, "¥%,.2f", n);
    }

    private void render(RemoteViews views, JSONObject ledger) throws JSONException {
        String mode = ledger.optString("mode", "daily");
        boolean show = ledger.getBoolean("show");
        JSONArray assets = ledger.getJSONArray("assets");
        LocalDate today = LocalDate.now();
        ArrayList<Item> items = new ArrayList<>();
        double total = 0, daily = 0;
        if (show) {
            for (int i = 0; i < assets.length(); i++) {
                Item item = new Item(assets.getJSONArray(i), today);
                total += item.price;
                daily += item.daily;
                items.add(item);
            }
            views.setTextViewText(R.id.amount, money(total));
            views.setTextViewText(R.id.detail, money(daily));
        }
        if (!show) {
            views.setTextViewText(R.id.amount, "¥ ••••");
            views.setTextViewText(R.id.detail, "¥ ••••");
        }
        if (compact()) return;
        String title;
        switch (mode) {
            case "price": title = "购入金额"; break;
            case "age": title = "使用时长"; break;
            case "recent": title = "最近购入"; break;
            default: title = "日均成本";
        }
        views.setTextViewText(R.id.heading, !show ? "明细已隐藏" :
            items.isEmpty() ? "暂无在用资产" : title + " · TOP 3");
        items.sort(Comparator.comparingDouble((Item item) -> item.score(mode)).reversed());
        for (int i = 0; i < 3; i++) {
            Item item = i < items.size() ? items.get(i) : null;
            views.setTextViewText(NAMES[i], !show ? "••••" : item == null ? "" : item.name);
            views.setTextViewText(VALUES[i], item == null ? "—" : item.label(mode));
        }
    }

    @Override public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        RemoteViews views = new RemoteViews(context.getPackageName(),
            compact() ? R.layout.asset_widget_small : R.layout.asset_widget);
        Intent open = new Intent(context, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP);
        views.setOnClickPendingIntent(R.id.card, PendingIntent.getActivity(context, 0, open,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        String data = context.getSharedPreferences("widget", Context.MODE_PRIVATE).getString("summary", "");
        try {
            render(views, new JSONObject(data));
        } catch (JSONException | java.time.DateTimeException noData) {
            views.setTextViewText(R.id.amount, "打开小库");
            views.setTextViewText(R.id.detail, "—");
            if (!compact()) {
                views.setTextViewText(R.id.heading, "点击加载账本");
                for (int i = 0; i < 3; i++) {
                    views.setTextViewText(NAMES[i], "");
                    views.setTextViewText(VALUES[i], "—");
                }
            }
        }
        manager.updateAppWidget(ids, views);
    }
}
