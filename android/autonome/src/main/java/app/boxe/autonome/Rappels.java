package app.boxe.autonome;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.drawable.Icon;
import android.net.Uri;
import android.os.Build;
import java.io.IOException;
import java.io.InputStream;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Les rappels de séance. Le contenu (src/logic/rappels.ts) calcule la liste et les textes ; ici, on les garde et on les affiche à l'heure.
 * Un rappel s'affiche une fois, jamais deux. Alarmes inexactes : aucune autorisation spéciale, à quelques minutes près.
 */
final class Rappels {
    static final String SONNE = "app.boxe.autonome.SONNE", REPORTE = "app.boxe.autonome.REPORTE", ANNULE = "app.boxe.autonome.ANNULE";
    static final String CANAL = "rappels", LIEN = "lien", ALERTE = "alerte";
    static final int NOTE = 1;
    private static final long FENETRE = 10 * 60000L;

    private final Context c;
    private final SharedPreferences p;
    private final NotificationManager notes;
    private final AlarmManager alarmes;

    Rappels(Context c) {
        this.c = c;
        p = c.getSharedPreferences("rappels", Context.MODE_PRIVATE);
        notes = c.getSystemService(NotificationManager.class);
        alarmes = c.getSystemService(AlarmManager.class);
        if (Build.VERSION.SDK_INT >= 26) notes.createNotificationChannel(new NotificationChannel(CANAL, "Rappels de séance", NotificationManager.IMPORTANCE_DEFAULT));
    }

    // ---------- Ce que le contenu demande ----------

    /** Remplace toute la liste. */
    void programme(String json) {
        ecrit("liste", tableau(json));
        reveil();
    }

    /** Séances reportées depuis la notification, à lire une seule fois. */
    String reports() {
        String r = p.getString("reports", "");
        if (!r.isEmpty()) p.edit().remove("reports").apply();
        return r;
    }

    boolean permis() {
        if (!notes.areNotificationsEnabled()) return false;
        return Build.VERSION.SDK_INT < 26 || notes.getNotificationChannel(CANAL).getImportance() != NotificationManager.IMPORTANCE_NONE;
    }

    /** L'app est ouverte : le rappel n'a plus rien à dire. */
    void efface() { notes.cancel(NOTE); }

    // ---------- À l'heure ----------

    /** Affiche le rappel arrivé à son heure, s'il a encore un sens, et prépare le suivant. */
    void sonne(boolean appOuverte) {
        long t = System.currentTimeMillis();
        JSONArray l = liste(), reste = new JSONArray();
        JSONObject dernier = null;
        for (int k = 0; k < l.length(); k++) {
            JSONObject a = l.optJSONObject(k);
            if (a == null) continue;
            if (a.optLong("at") > t) reste.put(a);
            else if (a.optLong("fin") > t) dernier = a;
        }
        ecrit("liste", reste);
        reveil();
        if (dernier != null && !appOuverte) affiche(dernier);
    }

    private void reveil() {
        PendingIntent a = sonnerie(1), b = sonnerie(2);
        alarmes.cancel(a);
        alarmes.cancel(b);
        long at = Long.MAX_VALUE;
        JSONArray l = liste();
        for (int k = 0; k < l.length(); k++) if (l.optJSONObject(k) != null) at = Math.min(at, l.optJSONObject(k).optLong("at", Long.MAX_VALUE));
        if (at == Long.MAX_VALUE) return;
        // la première est ponctuelle à dix minutes près ; la seconde passe même si le téléphone dort. Celle qui arrive en retard ne trouve plus rien à dire.
        alarmes.setWindow(AlarmManager.RTC_WAKEUP, at, FENETRE, a);
        alarmes.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, b);
    }

    private PendingIntent sonnerie(int n) {
        return PendingIntent.getBroadcast(c, n, new Intent(c, Reveil.class).setAction(SONNE), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    // ---------- La notification ----------

    private void affiche(JSONObject a) {
        Notification.Builder n = base(a.optString("titre")).setContentText(a.optString("texte"))
            .setStyle(new Notification.BigTextStyle().bigText(a.optString("texte")))
            .setContentIntent(ouvre(a.optString(LIEN)))
            .addAction(action("Voir la séance", ouvre(a.optString(LIEN))));
        Bitmap image = image(a.optString("img"));
        if (image != null) n.setLargeIcon(image);
        JSONObject r = a.optJSONObject("report");
        if (r != null) n.addAction(action(r.optString("bouton"), ordre(REPORTE, a)));
        notes.notify(NOTE, n.build());
    }

    /** « Plutôt demain » : le rappel change de jour tout de suite, et le contenu l'apprendra à la prochaine ouverture. */
    void reporte(JSONObject a) {
        JSONObject r = a.optJSONObject("report"), neuf = r == null ? null : r.optJSONObject(ALERTE);
        if (neuf == null) return;
        JSONArray avant = liste(), l = new JSONArray();
        for (int k = 0; k < avant.length(); k++) if (avant.optJSONObject(k) != null && !neuf.optString("id").equals(avant.optJSONObject(k).optString("id"))) l.put(avant.optJSONObject(k));
        l.put(neuf);
        ecrit("avant", avant);
        ecrit("liste", l);
        try {
            ecrit("reports", new JSONArray().put(new JSONObject().put("de", a.optString("id")).put("vers", neuf.optString("id")).put("time", r.optString("time"))));
        } catch (JSONException e) { return; }
        reveil();
        Notification.Builder n = base(r.optString("dit")).setContentText("Je te préviens ce jour-là.").setContentIntent(ouvre("")).setOnlyAlertOnce(true).addAction(action("Annuler", ordre(ANNULE, a)));
        if (Build.VERSION.SDK_INT >= 26) n.setTimeoutAfter(5 * 60000L);
        notes.notify(NOTE, n.build());
    }

    /** Le report est annulé : on revient exactement à l'état d'avant. */
    void annule(JSONObject a) {
        ecrit("liste", tableau(p.getString("avant", "")));
        p.edit().remove("avant").remove("reports").apply();
        reveil();
        affiche(a);
    }

    @SuppressWarnings("deprecation")
    private Notification.Builder base(String titre) {
        Notification.Builder n = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CANAL) : new Notification.Builder(c).setDefaults(Notification.DEFAULT_SOUND);
        return n.setSmallIcon(R.drawable.ic_rappel).setColor(c.getColor(R.color.rappel)).setContentTitle(titre).setAutoCancel(true).setCategory(Notification.CATEGORY_REMINDER);
    }

    private Notification.Action action(String nom, PendingIntent quoi) {
        return new Notification.Action.Builder(Icon.createWithResource(c, R.drawable.ic_rappel), nom, quoi).build();
    }

    private PendingIntent ouvre(String lien) {
        // une adresse différente par écran : sans elle, Android rendrait le lien d'un rappel précédent
        Intent i = new Intent(c, Accueil.class).setAction(Intent.ACTION_VIEW).setData(Uri.parse("boxe:" + lien)).putExtra(LIEN, lien).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(c, 0, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private PendingIntent ordre(String quoi, JSONObject a) {
        Intent i = new Intent(c, Reveil.class).setAction(quoi).putExtra(ALERTE, a.toString());
        return PendingIntent.getBroadcast(c, 0, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    /** Le corps, dans le carré du haut de l'image du geste. */
    private Bitmap image(String nom) {
        if (!nom.matches("[a-z0-9-]+")) return null;
        try (InputStream f = c.getAssets().open("videos/" + nom + ".jpg")) {
            Bitmap b = BitmapFactory.decodeStream(f);
            int l = b == null ? 0 : b.getWidth();
            return b == null ? null : Bitmap.createBitmap(b, 0, 0, l, Math.min(l, b.getHeight()));
        } catch (IOException | IllegalArgumentException e) { return null; }
    }

    // ---------- Mémoire ----------

    JSONArray liste() { return tableau(p.getString("liste", "")); }

    private void ecrit(String quoi, JSONArray l) { p.edit().putString(quoi, l.toString()).apply(); }

    private static JSONArray tableau(String s) {
        try { return new JSONArray(s); } catch (JSONException | NullPointerException e) { return new JSONArray(); }
    }
}
