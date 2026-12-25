package app.boxe.autonome;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;
import static org.robolectric.Shadows.shadowOf;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.Arrays;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = {24, 30, 34, 36})
public class AccueilTest {
    private static WebResourceResponse lire(String adresse, String morceau) {
        return new Contenu(RuntimeEnvironment.getApplication().getAssets()).lire(Uri.parse(adresse), morceau);
    }

    private static int taille(InputStream f) throws Exception {
        byte[] b = new byte[65536];
        int t = 0;
        for (int n; (n = f.read(b)) > 0; ) t += n;
        return t;
    }

    private static void idle() { shadowOf(android.os.Looper.getMainLooper()).idle(); }

    @Test public void souvreSurLeContenuEmbarque() {
        ActivityController<Accueil> c = Robolectric.buildActivity(Accueil.class).setup();
        assertEquals("https://appassets.androidplatform.net/index.html", shadowOf(c.get().page).getLastLoadedUrl());
        // l'écran web simulé ne prend jamais le focus : on vérifie qu'il peut le recevoir (sans lui, la caméra ne s'ouvre pas)
        assertTrue("l'écran web ne peut pas recevoir le focus", c.get().page.isFocusableInTouchMode());
        c.pause().stop().destroy();
    }

    /** La promesse faite à l'utilisateur : l'app ne peut rien envoyer. */
    @Test public void pasDAccesInternet() throws Exception {
        PackageInfo i = RuntimeEnvironment.getApplication().getPackageManager().getPackageInfo("app.boxe.autonome", PackageManager.GET_PERMISSIONS);
        assertEquals(Arrays.asList(Manifest.permission.CAMERA, "android.permission.POST_NOTIFICATIONS", Manifest.permission.RECEIVE_BOOT_COMPLETED), Arrays.asList(i.requestedPermissions));
    }

    @Test public void lePremierEcranEstComplet() throws Exception {
        WebResourceResponse r = lire(Contenu.DEPART, null);
        assertEquals(200, r.getStatusCode());
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        for (int n; (n = r.getData().read()) >= 0; ) b.write(n);
        String html = b.toString("UTF-8");
        assertFalse("une adresse extérieure reste dans la page", html.contains("//fonts") || html.contains("manifest"));
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("(?:src|href)=\"\\./([^\"]+)\"").matcher(html);
        int vus = 0;
        while (m.find()) { assertEquals(m.group(1), 200, lire("https://" + Contenu.HOTE + "/" + m.group(1), null).getStatusCode()); vus++; }
        assertTrue("fichiers de la page introuvables", vus >= 3);
    }

    @Test public void videoEntierePuisParMorceaux() throws Exception {
        String[] videos = RuntimeEnvironment.getApplication().getAssets().list("videos");
        String v = null;
        int mp4 = 0;
        for (String x : videos) if (x.endsWith(".mp4")) { v = x; mp4++; }
        assertTrue("vidéos absentes : " + mp4, mp4 >= 133);
        String u = "https://" + Contenu.HOTE + "/videos/" + v;
        WebResourceResponse r = lire(u, null);
        assertEquals("video/mp4", r.getMimeType());
        int total = taille(r.getData());
        r = lire(u, "bytes=1000-");
        assertEquals(206, r.getStatusCode());
        assertEquals("bytes 1000-" + (total - 1) + "/" + total, r.getResponseHeaders().get("Content-Range"));
        assertEquals("le fichier entier est donné, l'écran web saute au bon endroit", total, taille(r.getData()));
    }

    @Test public void morceaux() {
        assertArrayEquals(new long[] {0, 99}, Contenu.morceau("bytes=0-", 100));
        assertArrayEquals(new long[] {10, 19}, Contenu.morceau("bytes=10-19", 100));
        assertArrayEquals(new long[] {10, 99}, Contenu.morceau("bytes=10-500", 100));
        assertNull(Contenu.morceau("bytes=100-", 100));
        assertNull(Contenu.morceau("bytes=-5", 100));
        assertNull(Contenu.morceau(null, 100));
    }

    @Test public void rienNeVientDAilleurs() {
        for (String u : new String[] {"https://example.com/index.html", "http://" + Contenu.HOTE + "/index.html", "https://" + Contenu.HOTE + "/../autre", "https://" + Contenu.HOTE + "/favicon.ico"})
            assertEquals(u, 404, lire(u, null).getStatusCode());
    }

    @Test public void laCopieSurvitALaFermeture() {
        Accueil a = Robolectric.buildActivity(Accueil.class).setup().get();
        assertEquals("", a.new Pont().reprend());
        a.new Pont().garde("{\"v\":1,\"mot\":\"garde levée\"}");
        assertEquals("{\"v\":1,\"mot\":\"garde levée\"}", Robolectric.buildActivity(Accueil.class).setup().get().new Pont().reprend());
        assertEquals("2.2", a.new Pont().version());
        a.new Pont().vibre();
        a.new Pont().touche();
    }

    @Test public void ecranAllumePendantLEffort() {
        Accueil a = Robolectric.buildActivity(Accueil.class).setup().get();
        int f = WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON;
        a.new Pont().ecranAllume(true); idle();
        assertTrue((a.getWindow().getAttributes().flags & f) != 0);
        a.new Pont().ecranAllume(false); idle();
        assertEquals(0, a.getWindow().getAttributes().flags & f);
    }

    @Test public void exporteDansLeFichierChoisi() throws Exception {
        Accueil a = Robolectric.buildActivity(Accueil.class).setup().get();
        a.new Pont().enregistre("boxe-sauvegarde-2026-12-25.json", "{\"é\":1}"); idle();
        Intent i = shadowOf(a).getNextStartedActivityForResult().intent;
        assertEquals(Intent.ACTION_CREATE_DOCUMENT, i.getAction());
        assertEquals("boxe-sauvegarde-2026-12-25.json", i.getStringExtra(Intent.EXTRA_TITLE));
        ByteArrayOutputStream f = new ByteArrayOutputStream();
        Uri u = Uri.parse("content://essai/fichier");
        shadowOf(a.getContentResolver()).registerOutputStream(u, f);
        a.onActivityResult(Accueil.ENREGISTRER, android.app.Activity.RESULT_OK, new Intent().setData(u));
        assertEquals("{\"é\":1}", f.toString("UTF-8"));
        // annuler ne fait rien
        a.new Pont().enregistre("x.json", "{}"); idle();
        a.onActivityResult(Accueil.ENREGISTRER, android.app.Activity.RESULT_CANCELED, null);
    }

    private static Intent choisir(Accueil a, Uri[][] recu, boolean film, String... types) {
        a.page.getWebChromeClient().onShowFileChooser(a.page, u -> recu[0] = u, new WebChromeClient.FileChooserParams() {
            @Override public int getMode() { return MODE_OPEN; }
            @Override public String[] getAcceptTypes() { return types; }
            @Override public boolean isCaptureEnabled() { return film; }
            @Override public CharSequence getTitle() { return null; }
            @Override public String getFilenameHint() { return null; }
            @Override public Intent createIntent() { return null; }
        });
        org.robolectric.shadows.ShadowActivity.IntentForResult i = shadowOf(a).getNextStartedActivityForResult();
        return i == null ? null : i.intent;
    }

    /** La galerie d'Android 14 s'empare des demandes « tout fichier » et ne sait pas ouvrir une sauvegarde. */
    @Config(sdk = {30, 34, 36})
    @Test public void restaureParLExplorateurDeFichiers() {
        Accueil a = Robolectric.buildActivity(Accueil.class).setup().get();
        Uri[][] recu = new Uri[1][];
        assertEquals(Intent.ACTION_OPEN_DOCUMENT, choisir(a, recu, false, "application/json", ".json").getAction());
        Uri u = Uri.parse("content://essai/s.json");
        a.onActivityResult(Accueil.CHOISIR, android.app.Activity.RESULT_OK, new Intent().setData(u));
        assertArrayEquals(new Uri[] {u}, recu[0]);
        // annuler répond aussi : sinon le bouton ne marche plus
        recu[0] = new Uri[1];
        assertEquals("video/*", choisir(a, recu, false, "video/*").getType());
        a.onActivityResult(Accueil.CHOISIR, android.app.Activity.RESULT_CANCELED, null);
        assertNull(recu[0]);
    }

    @Config(sdk = {30, 34, 36})
    @Test public void filmerDemandeLaCamera() {
        Accueil a = Robolectric.buildActivity(Accueil.class).setup().get();
        Uri[][] recu = {new Uri[1]};
        Intent i = choisir(a, recu, true, "video/*");
        assertEquals("autorisation non demandée", "android.content.pm.action.REQUEST_PERMISSIONS", i.getAction());
        a.onRequestPermissionsResult(Accueil.CAMERA_PUIS_FILMER, new String[0], new int[0]);
        assertNull("refus : le bouton doit rester utilisable", recu[0]);
        shadowOf(RuntimeEnvironment.getApplication()).grantPermissions(Manifest.permission.CAMERA);
        assertEquals(android.provider.MediaStore.ACTION_VIDEO_CAPTURE, choisir(a, recu, true, "video/*").getAction());
    }

    @Test public void rouvreAuMemeEcran() {
        assertEquals(Contenu.DEPART + "#/play", Accueil.depart(Contenu.DEPART + "#/play"));
        assertEquals(Contenu.DEPART, Accueil.depart("https://example.com/"));
        assertEquals(Contenu.DEPART, Accueil.depart(null));
        Bundle b = new Bundle();
        b.putString("page", Contenu.DEPART + "#/carnet");
        assertEquals(Contenu.DEPART + "#/carnet", shadowOf(Robolectric.buildActivity(Accueil.class).setup(b).get().page).getLastLoadedUrl());
    }
}
