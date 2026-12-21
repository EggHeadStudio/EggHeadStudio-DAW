const CACHE_NAME = 'ehs-shell-23978a0aa97cd76b3076';
const BUILD_VERSION = '23978a0aa97cd76b3076';
const SHELL_URLS = ["./","./manifest.webmanifest","./version.json","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/apple-touch-icon.png","./icons/icon-1024.png","./assets/23978a0aa97cd76b3076/assets/factory-samples/bass/saw-bass-c2.wav","./assets/23978a0aa97cd76b3076/assets/factory-samples/bass/sub-bass-c2.wav","./assets/23978a0aa97cd76b3076/assets/factory-samples/drums/clap.wav","./assets/23978a0aa97cd76b3076/assets/factory-samples/drums/closed-hat.wav","./assets/23978a0aa97cd76b3076/assets/factory-samples/drums/kick.wav","./assets/23978a0aa97cd76b3076/assets/factory-samples/drums/open-hat.wav","./assets/23978a0aa97cd76b3076/assets/factory-samples/drums/snare.wav","./assets/23978a0aa97cd76b3076/assets/factory-samples/synth/pluck-c4.wav","./assets/23978a0aa97cd76b3076/assets/factory-samples/synth/soft-saw-c4.wav","./assets/23978a0aa97cd76b3076/src/app.js","./assets/23978a0aa97cd76b3076/src/archive-worker.js","./assets/23978a0aa97cd76b3076/src/archive-zip.js","./assets/23978a0aa97cd76b3076/src/arrangement-workspace.js","./assets/23978a0aa97cd76b3076/src/arrangement.css","./assets/23978a0aa97cd76b3076/src/arrangement.js","./assets/23978a0aa97cd76b3076/src/audio-timing-analysis.js","./assets/23978a0aa97cd76b3076/src/audio-timing-job.js","./assets/23978a0aa97cd76b3076/src/audio-timing-worker.js","./assets/23978a0aa97cd76b3076/src/audio.js","./assets/23978a0aa97cd76b3076/src/build-identity.js","./assets/23978a0aa97cd76b3076/src/confirm-action.js","./assets/23978a0aa97cd76b3076/src/design-tokens.css","./assets/23978a0aa97cd76b3076/src/device-ui.js","./assets/23978a0aa97cd76b3076/src/drum-pads.js","./assets/23978a0aa97cd76b3076/src/drum-rack-ui.js","./assets/23978a0aa97cd76b3076/src/edit-transaction.js","./assets/23978a0aa97cd76b3076/src/editor-session.js","./assets/23978a0aa97cd76b3076/src/eq-analyzer.js","./assets/23978a0aa97cd76b3076/src/eq-model.js","./assets/23978a0aa97cd76b3076/src/eq-visualizer.js","./assets/23978a0aa97cd76b3076/src/eq-workspace.js","./assets/23978a0aa97cd76b3076/src/export-dsp.js","./assets/23978a0aa97cd76b3076/src/export-worker.js","./assets/23978a0aa97cd76b3076/src/export.js","./assets/23978a0aa97cd76b3076/src/factory-library.js","./assets/23978a0aa97cd76b3076/src/instrument-clips.js","./assets/23978a0aa97cd76b3076/src/instrument-playback.js","./assets/23978a0aa97cd76b3076/src/instrument-source.js","./assets/23978a0aa97cd76b3076/src/loop-backing.js","./assets/23978a0aa97cd76b3076/src/loop-layer-actions.js","./assets/23978a0aa97cd76b3076/src/loop-studio-view.js","./assets/23978a0aa97cd76b3076/src/loop-studio.js","./assets/23978a0aa97cd76b3076/src/loop-tempo.js","./assets/23978a0aa97cd76b3076/src/loop-tiles.js","./assets/23978a0aa97cd76b3076/src/master-waveform.js","./assets/23978a0aa97cd76b3076/src/mastering-analysis-worker.js","./assets/23978a0aa97cd76b3076/src/mastering-dsp.js","./assets/23978a0aa97cd76b3076/src/mastering-processor.js","./assets/23978a0aa97cd76b3076/src/mastering.js","./assets/23978a0aa97cd76b3076/src/meter-ui.js","./assets/23978a0aa97cd76b3076/src/mobile-focus.js","./assets/23978a0aa97cd76b3076/src/mobile-performance.js","./assets/23978a0aa97cd76b3076/src/mobile-workspace.js","./assets/23978a0aa97cd76b3076/src/mobile.css","./assets/23978a0aa97cd76b3076/src/music.js","./assets/23978a0aa97cd76b3076/src/offline-scheduler.js","./assets/23978a0aa97cd76b3076/src/ordered-audio-bus.js","./assets/23978a0aa97cd76b3076/src/output-click.js","./assets/23978a0aa97cd76b3076/src/pattern-editor.js","./assets/23978a0aa97cd76b3076/src/performance-input-events.js","./assets/23978a0aa97cd76b3076/src/piano-layout.js","./assets/23978a0aa97cd76b3076/src/piano-model.js","./assets/23978a0aa97cd76b3076/src/portable-project.js","./assets/23978a0aa97cd76b3076/src/preset-library.js","./assets/23978a0aa97cd76b3076/src/production.css","./assets/23978a0aa97cd76b3076/src/project-state.js","./assets/23978a0aa97cd76b3076/src/project-storage.js","./assets/23978a0aa97cd76b3076/src/pwa-updates.js","./assets/23978a0aa97cd76b3076/src/recording-capture.js","./assets/23978a0aa97cd76b3076/src/recording-input.js","./assets/23978a0aa97cd76b3076/src/recording-model.js","./assets/23978a0aa97cd76b3076/src/recording-processor.js","./assets/23978a0aa97cd76b3076/src/recording-session.js","./assets/23978a0aa97cd76b3076/src/recording-studio.js","./assets/23978a0aa97cd76b3076/src/release-metadata.js","./assets/23978a0aa97cd76b3076/src/sample-dsp.js","./assets/23978a0aa97cd76b3076/src/sample-editor.js","./assets/23978a0aa97cd76b3076/src/sample-library.js","./assets/23978a0aa97cd76b3076/src/sample-lifecycle.js","./assets/23978a0aa97cd76b3076/src/sample-preview.js","./assets/23978a0aa97cd76b3076/src/sampler-ui.js","./assets/23978a0aa97cd76b3076/src/sampler.css","./assets/23978a0aa97cd76b3076/src/sidechain-processor.js","./assets/23978a0aa97cd76b3076/src/smart-loop.js","./assets/23978a0aa97cd76b3076/src/studio-workflows.js","./assets/23978a0aa97cd76b3076/src/studio.css","./assets/23978a0aa97cd76b3076/src/style.css","./assets/23978a0aa97cd76b3076/src/timeline.js","./assets/23978a0aa97cd76b3076/src/track-actions.js","./assets/23978a0aa97cd76b3076/src/track-duplicate.js","./assets/23978a0aa97cd76b3076/src/track-ui.js","./assets/23978a0aa97cd76b3076/src/transport-shortcuts.js","./assets/23978a0aa97cd76b3076/src/ui-controls.js","./assets/23978a0aa97cd76b3076/src/waveform.js","./assets/23978a0aa97cd76b3076/src/workspace-layout.js","./assets/23978a0aa97cd76b3076/src/workspace-ui.js","./assets/23978a0aa97cd76b3076/src/workspace.css","./assets/23978a0aa97cd76b3076/vendor/fflate/LICENSE.txt","./assets/23978a0aa97cd76b3076/vendor/fflate/fflate.js","./assets/23978a0aa97cd76b3076/vendor/lamejs/LGPL-3.0.txt","./assets/23978a0aa97cd76b3076/vendor/lamejs/README.md","./assets/23978a0aa97cd76b3076/vendor/lamejs/UPSTREAM-LICENSE-NOTICE.txt","./assets/23978a0aa97cd76b3076/vendor/lamejs/lamejs.js"];
const CLIENT_TIMEOUT_MS = 2500;
const CACHE_META_URL = './__ehs_cache_meta__';

function respond(port, message) {
  port?.postMessage(message);
  port?.close();
}

function appClients() {
  return self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(clients =>
    clients.filter(client => client.url.startsWith(self.registration.scope)));
}

function requestClient(client, type) {
  return new Promise(resolve => {
    const channel = new MessageChannel();
    const timeout = setTimeout(() => {
      channel.port1.close();
      resolve(null);
    }, CLIENT_TIMEOUT_MS);
    channel.port1.onmessage = event => {
      clearTimeout(timeout);
      channel.port1.close();
      resolve(event.data || null);
    };
    try {
      client.postMessage({type}, [channel.port2]);
    } catch {
      clearTimeout(timeout);
      channel.port1.close();
      resolve(null);
    }
  });
}

async function inspectClients(clients, query) {
  return Promise.all(clients.map(async client => ({
    client,
    status: await requestClient(client, query)
  })));
}

async function cleanOldCachesWhenSafe() {
  const clients = await appClients();
  if (!clients.length) return;
  const reports = await inspectClients(clients, 'EHS_CLIENT_VERSION');
  if (reports.some(({status}) => status?.version !== BUILD_VERSION)) return;
  const current = await caches.open(CACHE_NAME);
  const currentMeta = await current.match(new URL(CACHE_META_URL, self.registration.scope));
  if (!currentMeta) return;
  const currentInstallTime = (await currentMeta.json()).installedAt;
  if (!Number.isFinite(currentInstallTime)) return;
  const names = await caches.keys();
  await Promise.all(names.filter(name => name.startsWith('ehs-shell-') && name !== CACHE_NAME)
    .map(async name => {
      const cache = await caches.open(name);
      const metadata = await cache.match(new URL(CACHE_META_URL, self.registration.scope));
      const installedAt = metadata ? (await metadata.json()).installedAt : 0;
      if (Number.isFinite(installedAt) && installedAt < currentInstallTime) await caches.delete(name);
    }));
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(SHELL_URLS.map(path => new URL(path, self.registration.scope)));
      await cache.put(new URL(CACHE_META_URL, self.registration.scope), new Response(
        JSON.stringify({version: BUILD_VERSION, installedAt: Date.now()}),
        {headers: {'Content-Type': 'application/json'}}
      ));
    } catch (error) {
      await caches.delete(CACHE_NAME);
      throw error;
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil(Promise.resolve());
});

self.addEventListener('message', event => {
  const message = event.data;
  if (message?.type === 'EHS_GET_BUILD_VERSION') {
    respond(event.ports[0], {version: BUILD_VERSION});
    return;
  }
  if (message?.type === 'EHS_CLIENT_HEARTBEAT') {
    event.waitUntil(cleanOldCachesWhenSafe().catch(error =>
      console.error('EggHeadStudio could not safely clean an old app cache.', error)));
    return;
  }
  if (message?.type !== 'EHS_ACTIVATE_IF_SAFE' || !event.source) return;

  event.waitUntil((async () => {
    try {
      const clients = await appClients();
      const reports = await inspectClients(clients, 'EHS_CHECK_UPDATE_SAFETY');
      const blockers = reports.flatMap(({status}) =>
        !status || !status.version || !Array.isArray(status.blockers) ?
          ['Another open tab could not confirm update safety. Close it or reload it online.'] :
          status.blockers);
      if (!reports.some(({client}) => client.id === event.source.id)) {
        blockers.push('The requesting application tab is no longer available.');
      }
      if (blockers.length) {
        respond(event.ports[0], {ok: false, blockers: [...new Set(blockers)]});
        return;
      }

      await self.skipWaiting();
      for (const {client} of reports) {
        client.postMessage({type: 'EHS_UPDATE_APPROVED', version: BUILD_VERSION});
      }
      respond(event.ports[0], {ok: true, version: BUILD_VERSION});
    } catch (error) {
      console.error('EggHeadStudio could not safely activate the update.', error);
      respond(event.ports[0], {
        ok: false,
        blockers: ['The update could not be activated. Your current version is still running.']
      });
    }
  })());
});

self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => {
      const shell = await caches.open(CACHE_NAME).then(cache =>
        cache.match(new URL('./', self.registration.scope)));
      return shell || Response.error();
    }));
    return;
  }

  event.respondWith((async () => {
    const current = await caches.open(CACHE_NAME);
    const cached = await current.match(request);
    if (cached) return cached;

    const names = (await caches.keys()).filter(name =>
      name.startsWith('ehs-shell-') && name !== CACHE_NAME);
    for (const name of names) {
      const older = await caches.open(name);
      const retained = await older.match(request);
      if (retained) return retained;
    }
    return fetch(request);
  })());
});
