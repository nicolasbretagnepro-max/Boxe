package app.boxe.autonome;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.widget.Toast;
import java.util.Locale;

/** La voix du téléphone : l'écran web d'Android n'en a pas. */
final class Voix {
    private static final AudioAttributes PAROLE = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANCE_NAVIGATION_GUIDANCE).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
    private final Handler fil = new Handler(Looper.getMainLooper());
    private final Context ecran;
    private TextToSpeech voix;
    private boolean prete;
    private String attente;
    /** la phrase en cours : la fin d'une phrase déjà remplacée ne remonte pas la musique */
    private int numero;
    private final AudioManager son;
    private AudioFocusRequest pause;

    Voix(Context ecran) {
        this.ecran = ecran;
        son = ecran.getSystemService(AudioManager.class);
        // la voix doit être prête avant la première annonce
        voix = new TextToSpeech(ecran, this::demarre);
    }

    private void demarre(int etat) {
        if (voix == null) return;
        if (etat != TextToSpeech.SUCCESS) { previens("Ce téléphone n'a pas de voix : les séances se suivent à l'écran."); return; }
        if (voix.setLanguage(Locale.FRANCE) < TextToSpeech.LANG_AVAILABLE) previens("Voix française absente : installe-la dans les réglages du téléphone, « Synthèse vocale ».");
        voix.setSpeechRate(1.05f);
        voix.setAudioAttributes(PAROLE);
        voix.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) { }
            @Override public void onDone(String id) { fini(id); }
            @Override public void onError(String id) { fini(id); }
            @Override public void onStop(String id, boolean coupee) { fini(id); }
        });
        prete = true;
        if (attente != null) dis(attente);
        attente = null;
    }

    void dis(String texte) {
        if (!prete) { attente = texte; return; }
        baisseLaMusique();
        if (voix.speak(texte, TextToSpeech.QUEUE_FLUSH, null, String.valueOf(++numero)) != TextToSpeech.SUCCESS) remonteLaMusique();
    }

    void tais() {
        attente = null;
        if (prete) voix.stop();
        remonteLaMusique();
    }

    // ---------- La musique d'une autre app baisse pendant que la voix parle, puis remonte ----------

    private void fini(String id) { fil.post(() -> { if (String.valueOf(numero).equals(id)) remonteLaMusique(); }); }

    @SuppressWarnings("deprecation")
    private void baisseLaMusique() {
        if (Build.VERSION.SDK_INT < 26) { son.requestAudioFocus(null, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK); return; }
        if (pause == null) pause = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(PAROLE).build();
        son.requestAudioFocus(pause);
    }

    @SuppressWarnings("deprecation")
    private void remonteLaMusique() {
        if (Build.VERSION.SDK_INT < 26) son.abandonAudioFocus(null);
        else if (pause != null) son.abandonAudioFocusRequest(pause);
    }

    void ferme() {
        tais();
        prete = false;
        if (voix != null) voix.shutdown();
        voix = null;
    }

    private void previens(String m) { Toast.makeText(ecran, m, Toast.LENGTH_LONG).show(); }
}
