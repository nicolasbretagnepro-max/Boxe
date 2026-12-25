package app.boxe.seances;

import android.content.ComponentName;
import android.content.pm.PackageManager;
import org.robolectric.annotation.Implementation;
import org.robolectric.annotation.Implements;
import org.robolectric.shadows.ShadowApplicationPackageManager;

/** Comme un vrai téléphone : activer un écran que l'app ne déclare pas est une erreur. */
@Implements(className = "android.app.ApplicationPackageManager", isInAndroidSdk = false)
public class VraiAndroid extends ShadowApplicationPackageManager {
    @Implementation
    @Override
    protected void setComponentEnabledSetting(ComponentName ecran, int etat, int options) {
        // Le simulateur active aussi ses propres écrans : seule l'app est concernée.
        if (ecran.getClassName().startsWith("org.robolectric.")) {
            super.setComponentEnabledSetting(ecran, etat, options);
            return;
        }
        try {
            getActivityInfo(ecran, PackageManager.MATCH_DISABLED_COMPONENTS);
        } catch (PackageManager.NameNotFoundException e) {
            throw new IllegalArgumentException("Component class " + ecran.getClassName()
                    + " does not exist in " + ecran.getPackageName());
        }
        super.setComponentEnabledSetting(ecran, etat, options);
    }
}
