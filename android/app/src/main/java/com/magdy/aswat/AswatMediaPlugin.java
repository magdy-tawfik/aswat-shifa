package com.magdy.aswat;

import android.content.Intent;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "AswatMedia")
public class AswatMediaPlugin extends Plugin {

    @Override
    public void load() {
        PlaybackService.plugin = this;
    }

    @PluginMethod
    public void start(PluginCall call) {
        String title = call.getString("title", "صوت الصفاء");
        String subtitle = call.getString("subtitle", "");
        boolean playing = Boolean.TRUE.equals(call.getBoolean("playing", true));
        Intent i = new Intent(getContext(), PlaybackService.class);
        i.setAction(PlaybackService.ACTION_START);
        i.putExtra(PlaybackService.EXTRA_TITLE, title);
        i.putExtra(PlaybackService.EXTRA_SUBTITLE, subtitle);
        i.putExtra(PlaybackService.EXTRA_PLAYING, playing);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            getContext().startForegroundService(i);
        } else {
            getContext().startService(i);
        }
        call.resolve();
    }

    @PluginMethod
    public void setState(PluginCall call) {
        boolean playing = Boolean.TRUE.equals(call.getBoolean("playing", true));
        Intent i = new Intent(getContext(), PlaybackService.class);
        i.setAction(PlaybackService.ACTION_UPDATE);
        i.putExtra(PlaybackService.EXTRA_PLAYING, playing);
        if (call.getString("title") != null) i.putExtra(PlaybackService.EXTRA_TITLE, call.getString("title"));
        if (call.getString("subtitle") != null) i.putExtra(PlaybackService.EXTRA_SUBTITLE, call.getString("subtitle"));
        try {
            getContext().startService(i);
        } catch (Exception e) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) getContext().startForegroundService(i);
        }
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        Intent i = new Intent(getContext(), PlaybackService.class);
        i.setAction(PlaybackService.ACTION_STOP);
        try {
            getContext().startService(i);
        } catch (Exception ignored) {}
        call.resolve();
    }

    public void emitAction(String action) {
        JSObject data = new JSObject();
        data.put("action", action);
        notifyListeners("mediaAction", data);
    }
}
