// Adaptador de anúncios: só age dentro do app Android nativo.
const TEST = true; // trocar para false só na versão de publicação

const IDS = {
  rewardedAndroid: TEST
    ? 'ca-app-pub-3940256099942544/5224354917'   // teste oficial do Google
    : 'ca-app-pub-6148013399359273/2797567924'   // seu recompensado
};

function plugin() {
  return window.Capacitor?.isNativePlatform?.()
    ? window.Capacitor.Plugins.AdMob
    : null;
}

export async function initAds() {
  const admob = plugin();
  if (!admob) return;
  await admob.initialize({ initializeForTesting: TEST });
}

// Chama onReward() somente se o jogador assistir até o fim.
// onFail() é chamado se o anúncio não estiver pronto.
export async function showRewarded(onReward, onFail) {
  const admob = plugin();
  if (!admob) { onFail && onFail(); return; }

  let rewarded = false;
  const sub = await admob.addListener('onRewardedVideoAdReward', () => {
    rewarded = true;
  });
  const closed = await admob.addListener('onRewardedVideoAdDismissed', () => {
    sub.remove();
    closed.remove();
    if (rewarded) onReward();
  });

  try {
    await admob.prepareRewardVideoAd({ adId: IDS.rewardedAndroid, isTesting: TEST });
    await admob.showRewardVideoAd();
  } catch (e) {
    sub.remove();
    closed.remove();
    onFail && onFail();
  }
}
