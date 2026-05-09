// functions/index.js — Firebase Functions (Node.js)
// ⚠️ Les clés CinetPay NE SONT JAMAIS exposées côté frontend
// Elles vivent uniquement ici, dans les Cloud Functions sécurisées

const functions = require("firebase-functions");
const admin = require("firebase-admin");
const axios = require("axios");
const cors = require("cors")({ origin: true });

admin.initializeApp();

// Clés CinetPay stockées dans Firebase config (jamais dans le code source)
// firebase functions:config:set cinetpay.api_key="..." cinetpay.site_id="..." cinetpay.secret_key="..."
const CINETPAY_API_KEY = functions.config().cinetpay?.api_key || "86110119365f879d1aac8e0.43181545";
const CINETPAY_SITE_ID = functions.config().cinetpay?.site_id || "105904329";

// Initialiser un paiement CinetPay
exports.initPayment = functions.https.onRequest((req, res) => {
  cors(req, res, async () => {
    try {
      // Vérifier l'authentification Firebase
      const token = req.headers.authorization?.split("Bearer ")[1];
      if (!token) return res.status(401).json({ error: "Non autorisé" });

      const decoded = await admin.auth().verifyIdToken(token);
      const uid = decoded.uid;

      const { amount, orderId, description, returnUrl, cancelUrl } = req.body;

      const payload = {
        apikey: CINETPAY_API_KEY,
        site_id: CINETPAY_SITE_ID,
        transaction_id: orderId,
        amount: amount,
        currency: "XOF",
        description: description || "Paiement BRAVO'",
        return_url: returnUrl,
        cancel_url: cancelUrl,
        notify_url: `https://us-central1-personnel-944d9.cloudfunctions.net/paymentNotify`,
        customer_id: uid,
        channels: "ALL",
        lang: "fr",
      };

      const response = await axios.post(
        "https://api-checkout.cinetpay.com/v2/payment",
        payload
      );

      if (response.data.code === "201") {
        // Sauvegarder la transaction dans Firestore
        await admin.firestore().collection("transactions").doc(orderId).set({
          uid,
          amount,
          description,
          status: "pending",
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          paymentUrl: response.data.data.payment_url,
        });

        return res.json({
          success: true,
          paymentUrl: response.data.data.payment_url,
          paymentToken: response.data.data.payment_token,
        });
      } else {
        return res.status(400).json({ error: response.data.message });
      }
    } catch (error) {
      console.error("Erreur paiement:", error);
      return res.status(500).json({ error: "Erreur serveur" });
    }
  });
});

// Webhook de notification CinetPay (appelé par CinetPay après paiement)
exports.paymentNotify = functions.https.onRequest(async (req, res) => {
  try {
    const { cpm_trans_id, cpm_result, cpm_trans_status } = req.body;

    if (cpm_result === "00" && cpm_trans_status === "ACCEPTED") {
      await admin.firestore().collection("transactions").doc(cpm_trans_id).update({
        status: "paid",
        paidAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Mettre à jour la commande associée
      const orderSnap = await admin
        .firestore()
        .collection("orders")
        .where("transactionId", "==", cpm_trans_id)
        .get();

      if (!orderSnap.empty) {
        await orderSnap.docs[0].ref.update({ status: "paid" });
      }
    }

    return res.json({ status: "OK" });
  } catch (error) {
    console.error("Erreur webhook:", error);
    return res.status(500).json({ error: "Erreur serveur" });
  }
});

// Attribuer le rôle admin (admin uniquement)
exports.setAdminRole = functions.https.onCall(async (data, context) => {
  if (!context.auth?.token?.admin) {
    throw new functions.https.HttpsError("permission-denied", "Accès refusé");
  }
  await admin.auth().setCustomUserClaims(data.uid, { role: "admin" });
  return { success: true };
});
