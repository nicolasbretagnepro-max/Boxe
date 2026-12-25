package app.boxe.autonome;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import org.json.JSONException;
import org.json.JSONObject;

/** Réveille l'app un instant : à l'heure d'un rappel, sur un bouton de la notification, ou quand le téléphone redémarre (Android oublie alors les alarmes). */
public class Reveil extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        Rappels r = new Rappels(c);
        String quoi = i.getAction() == null ? "" : i.getAction();
        try {
            if (Rappels.REPORTE.equals(quoi)) r.reporte(new JSONObject(i.getStringExtra(Rappels.ALERTE)));
            else if (Rappels.ANNULE.equals(quoi)) r.annule(new JSONObject(i.getStringExtra(Rappels.ALERTE)));
            else r.sonne(Accueil.visible);
        } catch (JSONException | NullPointerException e) { r.efface(); }
    }
}
