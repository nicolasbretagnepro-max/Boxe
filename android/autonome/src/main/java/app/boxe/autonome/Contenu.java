package app.boxe.autonome;

import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** Sert les fichiers de l'APK à l'écran web, à une adresse fixe : les données enregistrées y sont attachées. */
final class Contenu {
    /** Nom réservé par Google pour cet usage : il ne mène nulle part sur Internet. Ne jamais le changer, les vidéos filmées seraient perdues. */
    static final String HOTE = "appassets.androidplatform.net";
    static final String DEPART = "https://" + HOTE + "/index.html";

    private final AssetManager fichiers;

    Contenu(AssetManager fichiers) { this.fichiers = fichiers; }

    /** Toujours une réponse : rien ne part jamais vers le réseau. */
    WebResourceResponse lire(Uri adresse, String morceau) {
        String chemin = adresse.getPath();
        if (!"https".equals(adresse.getScheme()) || !HOTE.equals(adresse.getHost()) || chemin == null) return absent();
        chemin = chemin.equals("/") ? "index.html" : chemin.substring(1);
        try {
            InputStream f = fichiers.open(chemin, AssetManager.ACCESS_RANDOM);
            String type = type(chemin);
            Map<String, String> entetes = new HashMap<>();
            entetes.put("Cache-Control", "no-cache");
            if (type.startsWith("video/")) {
                entetes.put("Accept-Ranges", "bytes");
                long total = f.available();
                long[] m = morceau(morceau, total);
                if (m != null) {
                    // l'écran web saute lui-même au début du morceau demandé : on donne le fichier entier et on l'annonce
                    entetes.put("Content-Range", "bytes " + m[0] + "-" + m[1] + "/" + total);
                    return new WebResourceResponse(type, null, 206, "Partial Content", entetes, f);
                }
            }
            return new WebResourceResponse(type, texte(type) ? "utf-8" : null, 200, "OK", entetes, f);
        } catch (IOException e) {
            return absent();
        }
    }

    /** « bytes=100- » ou « bytes=100-199 » : premier et dernier octet. null : fichier entier. */
    static long[] morceau(String demande, long total) {
        if (demande == null || !demande.matches("bytes=\\d+-\\d*")) return null;
        int tiret = demande.indexOf('-');
        long debut = Long.parseLong(demande.substring(6, tiret));
        String f = demande.substring(tiret + 1);
        long fin = f.isEmpty() ? total - 1 : Math.min(Long.parseLong(f), total - 1);
        return debut <= fin ? new long[] {debut, fin} : null;
    }

    static String type(String chemin) {
        switch (chemin.substring(chemin.lastIndexOf('.') + 1)) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "css": return "text/css";
            case "json": return "application/json";
            case "svg": return "image/svg+xml";
            case "jpg": return "image/jpeg";
            case "png": return "image/png";
            case "woff2": return "font/woff2";
            case "mp4": return "video/mp4";
            default: return "application/octet-stream";
        }
    }

    private static boolean texte(String type) { return type.startsWith("text/") || type.equals("application/json"); }

    private static WebResourceResponse absent() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
    }
}
