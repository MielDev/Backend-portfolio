const db = require('../config/db');

// Durées annoncées dans la politique de confidentialité du site
// (src/app/home/legal/privacy.component.html) : modifier les deux ensemble.
const ANALYTICS_MONTHS = 13;
const MESSAGES_MONTHS = 24;

const DAY_MS = 24 * 60 * 60 * 1000;

async function purgeExpiredData() {
  const [analytics] = await db.execute(
    `DELETE FROM analytics WHERE visited_at < DATE_SUB(NOW(), INTERVAL ${ANALYTICS_MONTHS} MONTH)`
  );
  const [messages] = await db.execute(
    `DELETE FROM messages WHERE created_at < DATE_SUB(NOW(), INTERVAL ${MESSAGES_MONTHS} MONTH)`
  );
  return { analytics: analytics.affectedRows, messages: messages.affectedRows };
}

function startRetention() {
  const run = () =>
    purgeExpiredData()
      .then(({ analytics, messages }) => {
        if (analytics || messages) {
          console.log(`[retention] supprimés : ${analytics} visites, ${messages} messages`);
        }
      })
      .catch((err) => console.error('[retention] Échec de la purge :', err.message));

  run();
  setInterval(run, DAY_MS).unref();
}

module.exports = { purgeExpiredData, startRetention };
