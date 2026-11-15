package com.leo.elopositor;
 
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import com.getcapacitor.BridgeActivity;
 
public class MainActivity extends BridgeActivity {
 
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
 
        // Desactiva edge-to-edge para que el WebView se redimensione
        // cuando el banner nativo de AdMob aparece en TOP_CENTER.
        // Sin esto, Android pinta el banner ENCIMA del WebView sin
        // reducir su viewport, y ningún CSS puede compensarlo.
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_LAYOUT_STABLE
        );
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS);
    }
}