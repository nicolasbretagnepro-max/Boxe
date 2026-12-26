package app.boxe.autonome;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.provider.MediaStore;
import android.provider.Settings;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewTreeObserver;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.JsResult;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Le seul écran de l'app : il affiche les fichiers embarqués et prête au contenu ce que le téléphone sait faire. */
public class Accueil extends Activity {
    static final int CHOISIR = 1, ENREGISTRER = 2, CAMERA = 3, CAMERA_PUIS_FILMER = 4, NOTIFIER = 5;
    /** l'app est à l'écran : un rappel n'a rien à ajouter */
    static boolean visible;
    private static final String NOTIFICATIONS = "android.permission.POST_NOTIFICATIONS";
    /** demande faite par le bouton « Autoriser les notifications », alors qu'aucun premier refus n'est en cours */
    private boolean versReglages;

    WebView page;
    private Voix voix;
    private Copie copie;
    private Rappels rappels;
    /** réponses attendues par le contenu : fichier choisi, caméra */
    private ValueCallback<Uri[]> choix;
    private PermissionRequest demande;
    private String aEnregistrer;
    /** le premier écran est prêt */
    boolean chargee;

    @Override protected void onCreate(Bundle avant) {
        super.onCreate(avant);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        voix = new Voix(this);
        copie = new Copie(getFilesDir());
        rappels = new Rappels(this);

        page = new WebView(this);
        page.setBackgroundColor(getColor(R.color.fond));
        page.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings r = page.getSettings();
        r.setJavaScriptEnabled(true);
        r.setDomStorageEnabled(true);
        r.setMediaPlaybackRequiresUserGesture(false);
        r.setAllowFileAccess(false);
        // les écrans d'effort tiennent sans défiler : la taille du texte est celle qui a été vérifiée
        r.setTextZoom(100);
        page.setWebViewClient(new Fichiers());
        page.setWebChromeClient(new Fenetres());
        page.addJavascriptInterface(new Pont(), "BoxeNatif");

        FrameLayout cadre = new FrameLayout(this);
        cadre.setBackgroundColor(getColor(R.color.fond));
        cadre.addView(page, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        // Android 15 et plus dessine l'app sous les barres et l'encoche : le contenu reste entre les deux
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            cadre.setOnApplyWindowInsetsListener((v, i) -> {
                Insets b = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(b.left, b.top, b.right, b.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(cadre);
        attendsLePremierEcran(cadre);
        // sans le focus, l'écran web garde la demande de caméra en attente, sans rien dire
        page.setFocusableInTouchMode(true);
        page.requestFocus();

        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::retour);
        page.loadUrl(depart(avant == null ? adresse(getIntent()) : avant.getString("page")));
    }

    /** L'icône de démarrage reste affichée jusqu'au premier écran, au lieu d'un fond vide ; jamais plus d'une seconde et demie. */
    private void attendsLePremierEcran(View cadre) {
        long limite = SystemClock.uptimeMillis() + 1500;
        cadre.getViewTreeObserver().addOnPreDrawListener(new ViewTreeObserver.OnPreDrawListener() {
            @Override public boolean onPreDraw() {
                if (!chargee && SystemClock.uptimeMillis() < limite) return false;
                cadre.getViewTreeObserver().removeOnPreDrawListener(this);
                return true;
            }
        });
    }

    /** Android a fermé l'app en arrière-plan : on rouvre au même écran. */
    static String depart(String page) { return page != null && page.startsWith(Contenu.DEPART) ? page : Contenu.DEPART; }

    /** Écran demandé par une notification, ou rien. D'autres apps peuvent ouvrir celle-ci : seule une adresse interne est acceptée. */
    static String lien(Intent i) {
        String l = i == null ? null : i.getStringExtra(Rappels.LIEN);
        return l != null && l.matches("[a-z]+(/[0-9-]+)*") ? "#/" + l : null;
    }
    private static String adresse(Intent i) { return lien(i) == null ? null : Contenu.DEPART + lien(i); }

    /** L'app était déjà ouverte derrière : on va au bon écran sans la relancer. */
    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        if (lien(i) != null) page.evaluateJavascript("location.hash='" + lien(i) + "'", null);
    }

    @Override protected void onResume() {
        super.onResume();
        visible = true;
        rappels.efface();
    }

    @Override protected void onPause() {
        visible = false;
        super.onPause();
    }

    @Override protected void onSaveInstanceState(Bundle b) {
        super.onSaveInstanceState(b);
        b.putString("page", page.getUrl());
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { retour(); }

    /** Bouton Retour : le contenu décide (vidéo en grand, écran d'avant) ; à l'accueil, l'app passe en arrière-plan. */
    void retour() {
        page.evaluateJavascript("!!(window.boxeRetour && boxeRetour())", fait -> { if (!"true".equals(fait)) moveTaskToBack(true); });
    }

    @Override protected void onDestroy() {
        voix.ferme();
        ((ViewGroup) page.getParent()).removeView(page);
        page.destroy();
        super.onDestroy();
    }

    // ---------- Fichiers et caméra ----------

    private void choisit(boolean video) {
        // vidéo : la galerie. Sauvegarde : l'explorateur de fichiers, car la galerie ne sait pas ouvrir un .json,
        // et ces fichiers n'ont pas toujours le bon type : on laisse tout choisir
        Intent i = video ? new Intent(Intent.ACTION_GET_CONTENT).setType("video/*") : new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*");
        ouvre(i.addCategory(Intent.CATEGORY_OPENABLE), CHOISIR, "Aucune app de fichiers sur ce téléphone.");
    }

    private void filme() { ouvre(new Intent(MediaStore.ACTION_VIDEO_CAPTURE), CHOISIR, "Aucun appareil photo sur ce téléphone."); }

    private void ouvre(Intent i, int code, String sinon) {
        try {
            startActivityForResult(i, code);
        } catch (ActivityNotFoundException e) {
            message(sinon);
            if (code == CHOISIR) repond(null);
        }
    }

    private void repond(Uri[] u) {
        if (choix != null) choix.onReceiveValue(u);
        choix = null;
    }

    private boolean camera() { return checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED; }

    @Override protected void onActivityResult(int code, int resultat, Intent d) {
        super.onActivityResult(code, resultat, d);
        Uri u = resultat == RESULT_OK && d != null ? d.getData() : null;
        if (code == CHOISIR) repond(u == null ? null : new Uri[] {u});
        if (code == ENREGISTRER) {
            if (u != null) ecrit(u);
            aEnregistrer = null;
        }
    }

    private void ecrit(Uri u) {
        if (aEnregistrer == null) { message("La sauvegarde n'a pas été enregistrée. Recommence."); return; }
        try (OutputStream f = getContentResolver().openOutputStream(u, "wt")) {
            f.write(aEnregistrer.getBytes(StandardCharsets.UTF_8));
            message("Sauvegarde enregistrée.");
        } catch (IOException | RuntimeException e) {
            message("La sauvegarde n'a pas pu être enregistrée : choisis un autre dossier.");
        }
    }

    @Override public void onRequestPermissionsResult(int code, String[] quoi, int[] reponses) {
        if (code == NOTIFIER) {
            page.evaluateJavascript("dispatchEvent(new Event('boxe-permis'))", null);
            boolean muet = versReglages && !rappels.permis() && !shouldShowRequestPermissionRationale(NOTIFICATIONS);
            versReglages = false;
            if (muet) reglagesNotifications();
        }
        boolean oui = camera();
        if (code == CAMERA && demande != null) {
            if (oui) demande.grant(new String[] {PermissionRequest.RESOURCE_VIDEO_CAPTURE}); else demande.deny();
            demande = null;
        }
        if (code == CAMERA_PUIS_FILMER) {
            if (oui) filme();
            else { message("Caméra refusée. Pour l'autoriser : réglages du téléphone, Applications, Boxe 2, Autorisations."); repond(null); }
        }
    }

    /**
     * Demande le droit d'afficher les notifications. Après deux refus, Android répond « non » sans rien afficher : le bouton
     * prévu pour autoriser ouvre alors ses réglages. Android ne le dit pas, mais il n'annonce un refus « à expliquer » ni avant
     * ni après ; on ne se fie pas à la durée de la réponse, qui dépend du téléphone.
     */
    private void demandeNotifications(boolean reglages) {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            versReglages = reglages && !shouldShowRequestPermissionRationale(NOTIFICATIONS);
            requestPermissions(new String[] {NOTIFICATIONS}, NOTIFIER);
        } else if (reglages) reglagesNotifications();
    }

    private void reglagesNotifications() {
        Intent i = Build.VERSION.SDK_INT >= 26 ? new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName())
            : new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()));
        try { startActivity(i); } catch (ActivityNotFoundException e) { message("Réglages du téléphone, Applications, Boxe 2, Notifications."); }
    }

    private void message(String m) { Toast.makeText(this, m, Toast.LENGTH_LONG).show(); }

    // ---------- Contenu ----------

    private final class Fichiers extends WebViewClient {
        private final Contenu contenu = new Contenu(getAssets());

        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest q) {
            String s = q.getUrl().getScheme();
            // une vidéo filmée ou une image créée par le contenu lui-même
            if ("blob".equals(s) || "data".equals(s)) return null;
            String morceau = null;
            for (java.util.Map.Entry<String, String> e : q.getRequestHeaders().entrySet()) if ("Range".equalsIgnoreCase(e.getKey())) morceau = e.getValue();
            return contenu.lire(q.getUrl(), morceau);
        }

        @Override public void onPageFinished(WebView v, String adresse) { chargee = true; v.invalidate(); }

        /** Rien d'autre que le contenu de l'app ne s'ouvre ici. */
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) { return !Contenu.HOTE.equals(q.getUrl().getHost()); }

        /** Mémoire saturée : l'écran web s'est arrêté, on le relance au lieu de fermer l'app. */
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
    }

    private final class Fenetres extends WebChromeClient {
        /** Sans titre : Android y mettrait une adresse web. */
        @Override public boolean onJsConfirm(WebView v, String adresse, String question, JsResult r) {
            new AlertDialog.Builder(Accueil.this).setMessage(question)
                .setPositiveButton("Oui", (d, b) -> r.confirm())
                .setNegativeButton("Non", (d, b) -> r.cancel())
                .setOnCancelListener(d -> r.cancel()).show();
            return true;
        }

        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> reponse, FileChooserParams p) {
            repond(null);
            choix = reponse;
            String[] types = p.getAcceptTypes();
            boolean video = types != null && types.length > 0 && types[0].startsWith("video/");
            if (!p.isCaptureEnabled()) choisit(video);
            else if (camera()) filme();
            else requestPermissions(new String[] {Manifest.permission.CAMERA}, CAMERA_PUIS_FILMER);
            return true;
        }

        @Override public void onPermissionRequest(PermissionRequest d) {
            boolean video = java.util.Arrays.asList(d.getResources()).contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE);
            if (!video) { d.deny(); return; }
            if (camera()) { d.grant(new String[] {PermissionRequest.RESOURCE_VIDEO_CAPTURE}); return; }
            demande = d;
            requestPermissions(new String[] {Manifest.permission.CAMERA}, CAMERA);
        }

        @Override public void onPermissionRequestCanceled(PermissionRequest d) { if (demande == d) demande = null; }
    }

    /** Ce que src/natif.ts peut appeler. Android appelle ces méthodes hors de l'écran : tout ce qui s'affiche repasse par runOnUiThread. */
    final class Pont {
        @JavascriptInterface public String version() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (PackageManager.NameNotFoundException e) { return ""; }
        }
        @JavascriptInterface public void dis(String t) { runOnUiThread(() -> voix.dis(t)); }
        @JavascriptInterface public void tais() { runOnUiThread(() -> voix.tais()); }
        @JavascriptInterface public void ecranAllume(boolean oui) {
            runOnUiThread(() -> {
                if (oui) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }
        /** Vibration du système : aucune permission à demander, et rien si le téléphone les a coupées. */
        @JavascriptInterface public void vibre() {
            runOnUiThread(() -> page.performHapticFeedback(Build.VERSION.SDK_INT >= 30 ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.LONG_PRESS));
        }
        /** Vibration légère, au toucher d'un bouton. */
        @JavascriptInterface public void touche() { runOnUiThread(() -> page.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY)); }
        @JavascriptInterface public void rappels(String json) { runOnUiThread(() -> rappels.programme(json)); }
        @JavascriptInterface public String reports() { return rappels.reports(); }
        @JavascriptInterface public boolean notifiable() { return rappels.permis(); }
        @JavascriptInterface public void autorise(boolean reglages) { runOnUiThread(() -> demandeNotifications(reglages)); }
        @JavascriptInterface public void garde(String json) { copie.garde(json); }
        @JavascriptInterface public String reprend() { return copie.reprend(); }
        @JavascriptInterface public void enregistre(String nom, String texte) {
            runOnUiThread(() -> {
                aEnregistrer = texte;
                ouvre(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, nom), ENREGISTRER, "Aucune app de fichiers sur ce téléphone.");
            });
        }
    }
}
