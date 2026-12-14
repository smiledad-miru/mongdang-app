/* 몽당분필 회원 앱 — 알림용 서비스워커 */
var EXEC = 'https://script.google.com/macros/s/AKfycbzLD7YevNBIjI_-imcGQsbgu820tQwLZt9r53gs3SmZu4U-r8IVYDIvu3eJ0fWWu9aw/exec';
var ICON = 'https://lh3.googleusercontent.com/d/1bM6Cj0QHvaLXWGHFga9GOQZZFH9oQAL5=s192?type=.png';

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  e.waitUntil(
    self.registration.pushManager.getSubscription().catch(function () { return null; })
      .then(function (sub) { return fetch(EXEC, { method: 'POST', body: JSON.stringify({ fn: 'pushMsg', args: [sub ? sub.endpoint : ''] }), credentials: 'omit', redirect: 'follow' }); })
      .then(function (r) { return r.json(); })
      .then(function (j) { return j && j.ok ? j.ok : {}; })
      .catch(function () { return {}; })
      .then(function (m) {
        return self.registration.showNotification(m.title || '몽당분필', {
          body: m.body || '앱에서 새 소식을 확인해 주세요.',
          icon: ICON, badge: ICON, tag: 'mbbf-' + (m.id || 'news'),
          data: { url: m.url || 'app.html?go=meet' }
        });
      })
  );
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || 'app.html', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.url.indexOf(self.registration.scope) === 0 && 'focus' in c) {
        c.postMessage({ mbbf: 'go', url: url });
        return c.focus();
      }
    }
    return self.clients.openWindow(url);
  }));
});
