package com.magdy.aswat;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** أزرار الإشعار (التالي/السابق) بترسل الحدث للـJS عن طريق البلجن. */
public class PlaybackActionReceiver extends BroadcastReceiver {
    public static final String ACTION = "com.magdy.aswat.PLAYBACK_ACTION";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        String action = intent.getStringExtra("action");
        if (action != null && PlaybackService.plugin != null) {
            PlaybackService.plugin.emitAction(action);
        }
    }
}
