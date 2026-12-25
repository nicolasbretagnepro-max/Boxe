package app.boxe.autonome;

import android.content.Context;
import android.speech.tts.TextToSpeech;
import android.widget.Toast;
import java.util.Locale;

/** La voix du téléphone : l'écran web d'Android n'en a pas. */
final class Voix {
    private final Context ecran;
    private TextToSpeech voix;
    private boolean prete;
    private String attente;

    Voix(Context ecran) {
        this.ecran = ecran;
        // la voix doit être prête avant la première annonce
        voix = new TextToSpeech(ecran, this::demarre);
    }

    private void demarre(int etat) {
        if (voix == null) return;
        if (etat != TextToSpeech.SUCCESS) { previens("Ce téléphone n'a pas de voix : les séances se suivent à l'écran."); return; }
        if (voix.setLanguage(Locale.FRANCE) < TextToSpeech.LANG_AVAILABLE) previens("Voix française absente : installe-la dans les réglages du téléphone, « Synthèse vocale ».");
        voix.setSpeechRate(1.05f);
        prete = true;
        if (attente != null) dis(attente);
        attente = null;
    }

    void dis(String texte) {
        if (prete) voix.speak(texte, TextToSpeech.QUEUE_FLUSH, null, "boxe");
        else attente = texte;
    }

    void tais() {
        attente = null;
        if (prete) voix.stop();
    }

    void ferme() {
        prete = false;
        if (voix != null) voix.shutdown();
        voix = null;
    }

    private void previens(String m) { Toast.makeText(ecran, m, Toast.LENGTH_LONG).show(); }
}
