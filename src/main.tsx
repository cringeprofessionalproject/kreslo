import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { rememberActiveBotFromUrl } from './game/telegramStars';
import './styles.css';

declare global {
  interface Window {
    __kresloCssDone?: boolean;
    __kresloStep?: (pct: number, label?: string) => void;
    __kresloFinishBoot?: () => void;
  }
}

window.__kresloStep?.(78, 'Тасуем рабочие дилеммы…');
rememberActiveBotFromUrl();

function isTelegramContext(): boolean {
  const w = window as unknown as { TelegramWebviewProxy?: unknown };
  return (
    Boolean(w.TelegramWebviewProxy) ||
    /tgWebApp/i.test(window.location.hash) ||
    /tgWebApp/i.test(window.location.search) ||
    /Telegram/i.test(navigator.userAgent)
  );
}

function loadTelegramScript(): Promise<void> {
  return new Promise((resolve) => {
    if (!isTelegramContext()) {
      resolve();
      return;
    }
    const sc = document.createElement('script');
    sc.src = './telegram-web-app.js';
    sc.async = true;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    sc.onload = finish;
    sc.onerror = () => {
      sc.remove();
      finish();
    };
    document.head.appendChild(sc);
    window.setTimeout(finish, 700);
  });
}

function waitForMainStylesheet(): Promise<void> {
  return new Promise((resolve) => {
    const link = document.getElementById('kreslo-main-css') as HTMLLinkElement | null;
    if (!link || window.__kresloCssDone || link.media === 'all') {
      if (link) link.media = 'all';
      resolve();
      return;
    }
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      link.media = 'all';
      resolve();
    };
    link.addEventListener('load', done, { once: true });
    link.addEventListener('error', done, { once: true });
    window.setTimeout(done, 2500);
  });
}

function initTelegramMiniApp() {
  const tg = (
    window as unknown as {
      Telegram?: {
        WebApp?: {
          ready?: () => void;
          expand?: () => void;
          disableVerticalSwipes?: () => void;
          setHeaderColor?: (color: string) => void;
          setBackgroundColor?: (color: string) => void;
        };
      };
    }
  ).Telegram?.WebApp;
  if (!tg) return;
  try {
    tg.ready?.();
    tg.expand?.();
    tg.disableVerticalSwipes?.();
    const curBg =
      getComputedStyle(document.documentElement).getPropertyValue('--bg-canvas').trim() ||
      '#0d1512';
    tg.setHeaderColor?.(curBg);
    tg.setBackgroundColor?.(curBg);
  } catch {
    // ignore outside Telegram
  }
}

window.addEventListener('load', initTelegramMiniApp);

const isLocalDevHost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

if ('serviceWorker' in navigator) {
  if (isLocalDevHost) {
    void navigator.serviceWorker.getRegistrations().then((regs) => {
      const hadController = Boolean(navigator.serviceWorker.controller) && regs.length > 0;
      Promise.all([
        ...regs.map((r) => r.unregister()),
        typeof caches !== 'undefined'
          ? caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k))))
          : Promise.resolve(),
      ]).then(() => {
        if (hadController && !sessionStorage.getItem('kreslo_sw_purged')) {
          sessionStorage.setItem('kreslo_sw_purged', '1');
          window.location.reload();
        }
      });
    });
  } else if (import.meta.env.PROD) {
    const hadPrevController = Boolean(navigator.serviceWorker.controller);
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      try {
        if (hadPrevController && !refreshing && !sessionStorage.getItem('kreslo_sw_reloaded_v57')) {
          refreshing = true;
          sessionStorage.setItem('kreslo_sw_reloaded_v57', '1');
          window.location.reload();
        }
      } catch {
        // ignore in restricted webviews
      }
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js')
        .then((reg) => {
          reg.update().catch(() => {});
        })
        .catch(() => {});
    });
  }
}

void Promise.all([loadTelegramScript(), waitForMainStylesheet()]).then(() => {
  window.__kresloStep?.(94, 'Открываем кабинет…');
  initTelegramMiniApp();
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      window.__kresloFinishBoot?.();
      // В фоне прогреваем лёгкие окна итогов через 2.2 с, когда первый экран уже полностью интерактивен
      window.setTimeout(() => {
        void import('./ui/Modals');
      }, 2200);
    });
  });
});
