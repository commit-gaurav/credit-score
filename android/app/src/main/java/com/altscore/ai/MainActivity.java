package com.altscore.ai;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Register custom Kotlin plugins BEFORE super.onCreate() so Capacitor exposes them to React
        registerPlugin(SmsReaderPlugin.class);
        registerPlugin(FileExporterPlugin.class);
        registerPlugin(AppUpdaterPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
