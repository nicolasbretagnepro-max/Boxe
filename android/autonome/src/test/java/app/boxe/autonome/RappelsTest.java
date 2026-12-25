package app.boxe.autonome;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;
import static org.robolectric.Shadows.shadowOf;

import android.app.AlarmManager;
import android.app.Application;
import android.app.Notification;
import android.app.NotificationManager;
import android.content.Intent;
import android.media.AudioManager;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;
import org.robolectric.shadows.ShadowAlarmManager;
import org.robolectric.shadows.ShadowTextToSpeech;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = {24, 30, 34, 36})
public class RappelsTest {
    private static final long H = 3600000L;
    private Application c;
    private Rappels r;

    @Before public void debut() { c = RuntimeEnvironment.getApplication(); r = new Rappels(c); Accueil.visible = false; }
    @After public void fin() { Accueil.visible = false; }

    private static JSONObject alerte(String jour, long dans, long duree) throws Exception {
        long t = System.currentTimeMillis();
        return new JSONObject().put("id", jour).put("at", t + dans).put("fin", t + dans + duree).put("titre", "Ta séance est à 18 h 30")
            .put("texte", "Le direct arrière, 31 min. À prévoir : chaise.").put("img", "direct").put("lien", "apercu/30/" + jour);
    }
    private static JSONObject avecReport(JSONObject a, String vers) throws Exception {
        return a.put("report", new JSONObject().put("bouton", "Plutôt demain").put("dit", "C'est noté pour demain, 18 h 30").put("time", "18:30").put("alerte", alerte(vers, 26 * H, 2 * H)));
    }
    private void programme(JSONObject... l) { JSONArray a = new JSONArray(); for (JSONObject x : l) a.put(x); r.programme(a.toString()); }
    private List<ShadowAlarmManager.ScheduledAlarm> alarmes() { return shadowOf(c.getSystemService(AlarmManager.class)).getScheduledAlarms(); }
    private Notification note() { return shadowOf(c.getSystemService(NotificationManager.class)).getNotification(Rappels.NOTE); }
    private void recoit(String quoi, JSONObject a) { new Reveil().onReceive(c, new Intent(quoi).putExtra(Rappels.ALERTE, a == null ? null : a.toString())); }
    private static String titre(Notification n) { return String.valueOf(n.extras.getCharSequence(Notification.EXTRA_TITLE)); }

    @Test public void uneSeuleHeureProgrammeeLaPlusProche() throws Exception {
        JSONObject a = alerte("2026-12-27", H, 2 * H), b = alerte("2026-12-29", 49 * H, 2 * H);
        programme(b, a);
        assertEquals("une alarme ponctuelle et une qui passe même en veille", 2, alarmes().size());
        for (ShadowAlarmManager.ScheduledAlarm x : alarmes()) assertEquals(a.getLong("at"), x.triggerAtTime);
        // un réglage changé remplace tout, et couper les rappels ne laisse rien
        programme(b);
        for (ShadowAlarmManager.ScheduledAlarm x : alarmes()) assertEquals(b.getLong("at"), x.triggerAtTime);
        r.programme("[]");
        assertEquals(0, alarmes().size());
        r.programme("pas du json");
        assertEquals(0, alarmes().size());
    }

    @Test public void sonneUneFoisPuisPrepareLeSuivant() throws Exception {
        programme(alerte("2026-12-27", -1000, 2 * H), alerte("2026-12-29", 48 * H, 2 * H));
        recoit(Rappels.SONNE, null);
        Notification n = note();
        assertEquals("Ta séance est à 18 h 30", titre(n));
        assertEquals("sans report possible, un seul bouton", 1, n.actions.length);
        assertNotNull("image du geste", n.getLargeIcon());
        assertEquals(1, r.liste().length());
        assertEquals(2, alarmes().size());
        // la seconde alarme arrive ensuite : elle ne montre rien de plus
        r.efface();
        recoit(Rappels.SONNE, null);
        assertNull("jamais de relance", note());
    }

    @Test public void rienSiTropTardOuSiLAppEstOuverte() throws Exception {
        programme(alerte("2026-12-27", -3 * H, 2 * H));
        recoit(Rappels.SONNE, null);
        assertNull(note());
        programme(alerte("2026-12-27", -1000, 2 * H));
        Accueil.visible = true;
        recoit(Rappels.SONNE, null);
        assertNull(note());
    }

    @Test public void plutotDemainPuisAnnuler() throws Exception {
        JSONObject a = avecReport(alerte("2026-12-27", -1000, 2 * H), "2026-12-28"), habituel = alerte("2026-12-28", 25 * H, 2 * H);
        programme(a, habituel);
        recoit(Rappels.SONNE, null);
        assertEquals("Plutôt demain", String.valueOf(note().actions[1].title));
        recoit(Rappels.REPORTE, a);
        assertEquals("C'est noté pour demain, 18 h 30", titre(note()));
        assertEquals("un seul rappel ce jour-là", 1, r.liste().length());
        assertEquals(a.getJSONObject("report").getJSONObject("alerte").getLong("at"), r.liste().getJSONObject(0).getLong("at"));
        recoit(Rappels.ANNULE, a);
        assertEquals("Ta séance est à 18 h 30", titre(note()));
        assertEquals(habituel.getLong("at"), r.liste().getJSONObject(0).getLong("at"));
        assertEquals("", r.reports());
        // reporté pour de bon : le contenu l'apprend une seule fois
        recoit(Rappels.REPORTE, a);
        assertEquals("[{\"de\":\"2026-12-27\",\"vers\":\"2026-12-28\",\"time\":\"18:30\"}]", r.reports());
        assertEquals("", r.reports());
    }

    @Test public void survitAuRedemarrage() throws Exception {
        JSONObject a = alerte("2026-12-27", H, 2 * H);
        programme(a);
        AlarmManager m = c.getSystemService(AlarmManager.class);
        for (ShadowAlarmManager.ScheduledAlarm x : new java.util.ArrayList<>(alarmes())) m.cancel(x.operation);
        assertEquals(0, alarmes().size());
        recoit(Intent.ACTION_BOOT_COMPLETED, null);
        assertEquals(2, alarmes().size());
        assertNull(note());
        assertFalse("Android ne réveille pas l'app au démarrage", c.getPackageManager().queryBroadcastReceivers(new Intent(Intent.ACTION_BOOT_COMPLETED).setPackage(c.getPackageName()), 0).isEmpty());
    }

    @Test public void voirLaSeanceOuvreLeBonEcran() throws Exception {
        programme(alerte("2026-12-27", -1000, 2 * H));
        recoit(Rappels.SONNE, null);
        Intent i = shadowOf(note().contentIntent).getSavedIntent();
        ActivityController<Accueil> k = Robolectric.buildActivity(Accueil.class, i).setup();
        assertEquals(Contenu.DEPART + "#/apercu/30/2026-12-27", shadowOf(k.get().page).getLastLoadedUrl());
        assertNull("ouvrir l'app retire la notification", note());
        assertTrue(Accueil.visible);
        k.get().onNewIntent(i);
        assertEquals("location.hash='#/apercu/30/2026-12-27'", shadowOf(k.get().page).getLastEvaluatedJavascript());
        k.pause();
        assertFalse(Accueil.visible);
        // une autre app ne peut pas faire ouvrir autre chose
        for (String l : new String[] {"https://example.com", "x';alert(1);'", "../x", ""}) assertNull(l, Accueil.lien(new Intent().putExtra(Rappels.LIEN, l)));
    }

    /** la réponse du système à la demande en cours ; tant qu'elle n'est pas arrivée, Android refuse d'en poser une autre */
    private static void repond(Accueil a) {
        org.robolectric.util.ReflectionHelpers.setField(android.app.Activity.class, a, "mHasCurrentPermissionsRequest", false);
        a.onRequestPermissionsResult(Accueil.NOTIFIER, new String[0], new int[0]);
    }

    @Config(sdk = {34, 36})
    @Test public void demandeLeDroitPuisOuvreLesReglages() {
        Accueil a = Robolectric.buildActivity(Accueil.class).setup().get();
        String demande = "android.content.pm.action.REQUEST_PERMISSIONS";
        // fermer la question sans répondre n'est pas un refus : elle se repose la fois suivante
        for (int k = 0; k < 2; k++) {
            a.new Pont().autorise(false); shadowOf(Looper.getMainLooper()).idle();
            assertEquals(demande, shadowOf(a).getNextStartedActivity().getAction());
            repond(a);
            assertNull(shadowOf(a).getNextStartedActivity());
        }
        // Android ne pose plus la question : activer un rappel ne fait pas sortir de l'app, le bouton « Autoriser » si
        shadowOf(c.getSystemService(NotificationManager.class)).setNotificationsEnabled(false);
        a.new Pont().autorise(false); shadowOf(Looper.getMainLooper()).idle();
        assertEquals(demande, shadowOf(a).getNextStartedActivity().getAction());
        repond(a);
        assertNull(shadowOf(a).getNextStartedActivity());
        a.new Pont().autorise(true); shadowOf(Looper.getMainLooper()).idle();
        assertEquals(demande, shadowOf(a).getNextStartedActivity().getAction());
        repond(a);
        assertEquals(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS, shadowOf(a).getNextStartedActivity().getAction());
        // premier refus donné à la main, puis second : l'utilisateur vient de répondre, on n'insiste pas
        org.robolectric.shadows.ShadowPackageManager pm = shadowOf(c.getPackageManager());
        for (boolean avant : new boolean[] {false, true}) {
            pm.setShouldShowRequestPermissionRationale("android.permission.POST_NOTIFICATIONS", avant);
            a.new Pont().autorise(true); shadowOf(Looper.getMainLooper()).idle();
            assertEquals(demande, shadowOf(a).getNextStartedActivity().getAction());
            pm.setShouldShowRequestPermissionRationale("android.permission.POST_NOTIFICATIONS", !avant);
            repond(a);
            assertNull(shadowOf(a).getNextStartedActivity());
        }
    }

    @Test public void laMusiqueBaissePendantLaVoixPuisRemonte() {
        Voix v = new Voix(c);
        ShadowTextToSpeech t = shadowOf(ShadowTextToSpeech.getLastTextToSpeechInstance());
        t.getOnInitListener().onInit(TextToSpeech.SUCCESS);
        org.robolectric.shadows.ShadowAudioManager son = shadowOf(c.getSystemService(AudioManager.class));
        v.dis("Round 1. Cherche ta distance");
        assertNotNull(son.getLastAudioFocusRequest());
        assertEquals(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK, son.getLastAudioFocusRequest().durationHint);
        shadowOf(Looper.getMainLooper()).idle();
        v.tais();
        if (android.os.Build.VERSION.SDK_INT >= 26) assertNotNull("la musique ne remonte pas", son.getLastAbandonedAudioFocusRequest());
        v.ferme();
    }
}
