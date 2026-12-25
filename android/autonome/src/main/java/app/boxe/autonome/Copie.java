package app.boxe.autonome;

import android.util.AtomicFile;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

/** Copie des données dans un fichier : l'écran web attend quelques secondes avant d'écrire les siennes, fermer l'app trop vite les perdrait. */
final class Copie {
    private final AtomicFile fichier;

    Copie(File dossier) { fichier = new AtomicFile(new File(dossier, "boxe.json")); }

    synchronized void garde(String json) {
        FileOutputStream f = null;
        try {
            f = fichier.startWrite();
            f.write(json.getBytes(StandardCharsets.UTF_8));
            fichier.finishWrite(f);
        } catch (IOException e) {
            // plus de place : l'ancienne copie reste entière
            if (f != null) fichier.failWrite(f);
        }
    }

    synchronized String reprend() {
        try { return new String(fichier.readFully(), StandardCharsets.UTF_8); } catch (IOException e) { return ""; }
    }
}
