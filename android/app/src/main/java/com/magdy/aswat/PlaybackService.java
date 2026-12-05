package com.magdy.aswat;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.support.v4.media.MediaMetadataCompat;
import android.support.v4.media.session.MediaSessionCompat;
import android.support.v4.media.session.PlaybackStateCompat;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import androidx.core.app.NotificationCompat;

/**
 * خدمة foreground من نوع mediaPlayback.
 * وظيفتها: تحافظ على تشغيل محرك الصوت (Web Audio) والتطبيق في حالة نشطة
 * لما الشاشة تقفل، وتوفّر MediaSession بأزرار السماعة (تشغيل/إيقاف/التالي/السابق).
 */
public class PlaybackService extends Service {

    public static final String CHANNEL_ID = "aswat_playback";
    public static final int NOTIF_ID = 4711;

    public static final String ACTION_START = "com.magdy.aswat.PLAYBACK_START";
    public static final String ACTION_UPDATE = "com.magdy.aswat.PLAYBACK_UPDATE";
    public static final String ACTION_STOP = "com.magdy.aswat.PLAYBACK_STOP";

    public static final String EXTRA_TITLE = "title";
    public static final String EXTRA_SUBTITLE = "subtitle";
    public static final String EXTRA_PLAYING = "playing";

    /** يحطها البلجن عشان نبلّغ الـJS بأزرار السماعة. */
    public static AswatMediaPlugin plugin = null;

    private MediaSessionCompat session;
    private PowerManager.WakeLock wakeLock;
    private String title = "صوت الصفاء";
    private String subtitle = "";
    private boolean playing = true;

    @Override
    public void onCreate() {
        super.onCreate();
        createChannel();
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        if (pm != null) {
            wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "aswat:playback");
            wakeLock.setReferenceCounted(false);
        }
        session = new MediaSessionCompat(this, "AswatMediaSession");
        session.setFlags(MediaSessionCompat.FLAG_HANDLES_MEDIA_BUTTONS | MediaSessionCompat.FLAG_HANDLES_TRANSPORT_CONTROLS);
        session.setCallback(new MediaSessionCompat.Callback() {
            @Override public void onPlay() { emit("play"); }
            @Override public void onPause() { emit("pause"); }
            @Override public void onStop() { emit("stop"); }
            @Override public void onSkipToNext() { emit("next"); }
            @Override public void onSkipToPrevious() { emit("previous"); }
        });
        session.setActive(true);
    }

    private void emit(String action) {
        if (plugin != null) plugin.emitAction(action);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && intent.getAction() != null) {
            String action = intent.getAction();
            if (ACTION_STOP.equals(action)) {
                stopSelfPlayback();
                return START_NOT_STICKY;
            }
            if (intent.hasExtra(EXTRA_TITLE)) {
                String t = intent.getStringExtra(EXTRA_TITLE);
                if (t != null && !t.isEmpty()) title = t;
            }
            if (intent.hasExtra(EXTRA_SUBTITLE)) {
                String s = intent.getStringExtra(EXTRA_SUBTITLE);
                subtitle = s == null ? "" : s;
            }
            if (intent.hasExtra(EXTRA_PLAYING)) playing = intent.getBooleanExtra(EXTRA_PLAYING, true);

            applyMetadata();
            applyState();
            Notification n = buildNotification();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            } else {
                startForeground(NOTIF_ID, n);
            }
            updateWakeLock();
        }
        return START_NOT_STICKY;
    }

    private void applyMetadata() {
        MediaMetadataCompat md = new MediaMetadataCompat.Builder()
            .putString(MediaMetadataCompat.METADATA_KEY_TITLE, title)
            .putString(MediaMetadataCompat.METADATA_KEY_ARTIST, subtitle)
            .putString(MediaMetadataCompat.METADATA_KEY_ALBUM, "صوت الصفاء")
            .build();
        session.setMetadata(md);
    }

    private void applyState() {
        long actions = PlaybackStateCompat.ACTION_PLAY
            | PlaybackStateCompat.ACTION_PAUSE
            | PlaybackStateCompat.ACTION_PLAY_PAUSE
            | PlaybackStateCompat.ACTION_STOP
            | PlaybackStateCompat.ACTION_SKIP_TO_NEXT
            | PlaybackStateCompat.ACTION_SKIP_TO_PREVIOUS;
        PlaybackStateCompat.Builder b = new PlaybackStateCompat.Builder()
            .setActions(actions)
            .setState(playing ? PlaybackStateCompat.STATE_PLAYING : PlaybackStateCompat.STATE_PAUSED,
                      playing ? PlaybackStateCompat.PLAYBACK_POSITION_UNKNOWN : 0, playing ? 1f : 0f);
        session.setPlaybackState(b.build());
    }

    private void updateWakeLock() {
        if (wakeLock == null) return;
        if (playing) {
            if (!wakeLock.isHeld()) wakeLock.acquire();
        } else {
            if (wakeLock.isHeld()) wakeLock.release();
        }
    }

    private void createChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm == null) return;
            NotificationChannel ch = new NotificationChannel(CHANNEL_ID, "تشغيل الأصوات", NotificationManager.IMPORTANCE_LOW);
            ch.setDescription("إشعار تشغيل صوت الصفاء في الخلفية");
            ch.setShowBadge(false);
            ch.setSound(null, null);
            nm.createNotificationChannel(ch);
        }
    }

    private PendingIntent openAppIntent() {
        Intent i = new Intent(this, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getActivity(this, 0, i, flags);
    }

    private Notification buildNotification() {
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_sound)
            .setContentTitle(title)
            .setContentText(subtitle)
            .setOngoing(playing)
            .setOnlyAlertOnce(true)
            .setShowWhen(false)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(openAppIntent());

        b.addAction(playing ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play,
                    playing ? "إيقاف" : "تشغيل",
                    serviceAction(playing ? ACTION_UPDATE : ACTION_UPDATE, !playing));

        b.addAction(android.R.drawable.ic_media_previous, "السابق", broadcastAction("previous"));
        b.addAction(android.R.drawable.ic_media_next, "التالي", broadcastAction("next"));
        b.addAction(android.R.drawable.ic_menu_close_clear_cancel, "إنهاء", serviceAction(ACTION_STOP, false));

        b.setStyle(new androidx.media.app.NotificationCompat.MediaStyle()
            .setMediaSession(session.getSessionToken())
            .setShowActionsInCompactView(0, 1, 2));
        return b.build();
    }

    private PendingIntent serviceAction(String action, boolean playState) {
        Intent i = new Intent(this, PlaybackService.class);
        i.setAction(action);
        i.putExtra(EXTRA_PLAYING, playState);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getService(this, action.hashCode() + (playState ? 1 : 0), i, flags);
    }

    private PendingIntent broadcastAction(String action) {
        Intent i = new Intent(this, PlaybackActionReceiver.class);
        i.setAction(PlaybackActionReceiver.ACTION);
        i.putExtra("action", action);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(this, action.hashCode(), i, flags);
    }

    private void stopSelfPlayback() {
        try {
            if (session != null) {
                session.setActive(false);
                session.release();
                session = null;
            }
        } catch (Exception ignored) {}
        if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            stopForeground(STOP_FOREGROUND_REMOVE);
        } else {
            stopForeground(true);
        }
        stopSelf();
    }

    @Override
    public void onDestroy() {
        if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        if (session != null) {
            try { session.setActive(false); session.release(); } catch (Exception ignored) {}
            session = null;
        }
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}
