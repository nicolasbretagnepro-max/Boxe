package app.boxe.seances;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;
import static org.robolectric.Shadows.shadowOf;

import android.content.ComponentName;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ActivityInfo;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.content.pm.ShortcutManager;
import android.content.pm.Signature;
import android.content.pm.SigningInfo;
import android.net.Uri;
import android.os.Binder;
import android.os.Build;
import android.support.customtabs.ICustomTabsService;
import com.google.androidbrowserhelper.trusted.LauncherActivity;
import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Proxy;
import java.util.ArrayList;
import java.util.List;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;
import org.robolectric.shadow.api.Shadow;
import org.robolectric.shadows.ShadowPackageManager;

/** Ouvre vraiment l'écran de lancement : un plantage au démarrage fait échouer ces essais. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = {24, 30, 34, 36}, shadows = VraiAndroid.class)
public class LancementTest {
    private static final String SITE = "https://nicolasbretagnepro-max.github.io/Boxe/";
    private static final String CHROME = "com.android.chrome";

    private static void installer(String navigateur, String... categories) throws Exception {
        ShadowPackageManager pm = shadowOf(RuntimeEnvironment.getApplication().getPackageManager());
        PackageInfo info = new PackageInfo();
        info.packageName = navigateur;
        info.versionName = "140.0.0.0";
        info.versionCode = 734000000;
        info.applicationInfo = new ApplicationInfo();
        info.applicationInfo.packageName = navigateur;
        info.applicationInfo.enabled = true;
        info.applicationInfo.flags = ApplicationInfo.FLAG_SYSTEM; // préinstallé, comme sur un vrai téléphone
        Signature[] signature = {new Signature("0123456789abcdef")};
        info.signatures = signature;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            info.signingInfo = Shadow.newInstanceOf(SigningInfo.class);
            shadowOf(info.signingInfo).setSignatures(signature);
        }
        pm.installPackage(info);
        ComponentName ecran = new ComponentName(navigateur, navigateur + ".Main");
        ActivityInfo activite = pm.addActivityIfNotPresent(ecran);
        activite.exported = true;
        IntentFilter web = new IntentFilter(Intent.ACTION_VIEW);
        web.addCategory(Intent.CATEGORY_BROWSABLE);
        web.addCategory(Intent.CATEGORY_DEFAULT);
        web.addDataScheme("http");
        web.addDataScheme("https");
        pm.addIntentFilterForActivity(ecran, web);
        ComponentName service = new ComponentName(navigateur, navigateur + ".CustomTabs");
        pm.addServiceIfNotPresent(service);
        IntentFilter onglets = new IntentFilter("android.support.customtabs.action.CustomTabsService");
        for (String c : categories) onglets.addCategory(c);
        pm.addIntentFilterForService(service, onglets);
    }

    private static Intent ouvrir() throws Exception {
        // Comme un appui sur l'icône de l'app
        Intent icone = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        ActivityController<LauncherActivity> ecran =
                Robolectric.buildActivity(LauncherActivity.class, icone).setup();
        ecran.get().onEnterAnimationComplete();
        for (int n = 0; n < 20; n++) { // la copie du logo se fait en arrière-plan
            shadowOf(android.os.Looper.getMainLooper()).idleFor(java.time.Duration.ofMillis(50));
            Thread.sleep(5);
        }
        Intent ouvert = shadowOf(ecran.get()).getNextStartedActivity();
        ecran.pause().stop().destroy();
        return ouvert;
    }

    @Test
    public void ouvreLeSiteDansChrome() throws Exception {
        installer(CHROME);
        Intent i = ouvrir();
        assertNotNull("rien ne s'est ouvert", i);
        assertEquals(Uri.parse(SITE), i.getData());
        assertEquals(CHROME, i.getPackage());
    }

    @Test
    public void seRouvreSansPlanter() throws Exception {
        installer(CHROME);
        for (int fois = 0; fois < 3; fois++) assertEquals(Uri.parse(SITE), ouvrir().getData());
    }

    @Test
    public void ouvreLeSiteSansChrome() throws Exception {
        installer("com.sec.android.app.sbrowser");
        assertEquals(Uri.parse(SITE), ouvrir().getData());
    }

    @Test
    public void nePlantePasSansNavigateur() throws Exception {
        ouvrir();
    }

    @Test
    public void prefereChromeSiPlusieursNavigateurs() throws Exception {
        installer("com.sec.android.app.sbrowser");
        installer(CHROME);
        assertEquals(CHROME, ouvrir().getPackage());
    }

    /** Le Chrome d'un vrai téléphone, qui sait afficher un site comme une app. */
    @Test
    public void seLanceAvecUnChromeComplet() throws Exception {
        installer(CHROME, "androidx.browser.trusted.category.TrustedWebActivities",
                "androidx.browser.trusted.category.LaunchSiteSettings");
        for (int fois = 0; fois < 3; fois++) ouvrir();
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.N_MR1) return;
        ShortcutManager raccourcis =
                RuntimeEnvironment.getApplication().getSystemService(ShortcutManager.class);
        assertEquals(1, raccourcis.getDynamicShortcuts().size());
    }

    /** Le logo de démarrage arrive jusqu'à Chrome, qui ouvre ensuite le site comme une app. */
    @Test
    public void montreLeLogoPuisLeSite() throws Exception {
        installer(CHROME, "androidx.browser.trusted.category.TrustedWebActivities",
                "androidx.browser.trusted.category.TrustedWebActivitySplashScreensV1",
                "androidx.browser.trusted.category.LaunchSiteSettings");
        List<Uri> recus = new ArrayList<>();
        InvocationHandler chrome = (o, m, a) -> {
            if (m.getName().equals("receiveFile")) recus.add((Uri) a[1]);
            if (m.getName().equals("asBinder")) return new Binder();
            return m.getReturnType() == boolean.class ? (Object) true
                    : m.getReturnType() == int.class ? (Object) 0 : null;
        };
        ICustomTabsService service = (ICustomTabsService) Proxy.newProxyInstance(
                getClass().getClassLoader(), new Class<?>[] {ICustomTabsService.class}, chrome);
        Binder lien = new Binder();
        lien.attachInterface(service, "android.support.customtabs.ICustomTabsService");
        shadowOf(RuntimeEnvironment.getApplication()).setComponentNameAndServiceForBindService(
                new ComponentName(CHROME, CHROME + ".CustomTabs"), lien);
        Intent i = ouvrir();
        assertNotNull("rien ne s'est ouvert", i);
        assertEquals(Uri.parse(SITE), i.getData());
        assertTrue(i.getBooleanExtra("android.support.customtabs.extra.LAUNCH_AS_TRUSTED_WEB_ACTIVITY", false));
        assertEquals("logo non transmis", 1, recus.size());
        assertEquals("app.boxe.seances.fichiers", recus.get(0).getAuthority());
        assertTrue(i.hasExtra("androidx.browser.trusted.EXTRA_SPLASH_SCREEN_PARAMS"));
    }
}
