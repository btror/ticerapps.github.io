/* Ticerapps download links (/get/<app>/).
   Sends each visitor to the right store for their device. It reads only the browser's
   device selection and this page's query string, stores nothing, and loads nothing else.

   Store targets come from data attributes on <body>:
     data-ios       App Store URL for iPhone and iPad (empty: not on the App Store yet)
     data-android   Google Play URL (empty: not on Google Play yet)
     data-mac       URL for Macs (optional, e.g. a Mac App Store listing)
     data-desktop   URL for other computers (optional)
     data-fallback  where anyone else goes (the app's page)
     data-apple-pt  App Store Connect provider token, for App Store campaign links (optional)

   Campaign tags in the link are passed on to the stores. Either form works:
     ?src=tiktok&c=launch-week
     ?utm_source=tiktok&utm_medium=paid_social&utm_campaign=launch-week&utm_content=video-a
   Google Play receives them as its install referrer (Play Console > acquisition reports).
   The App Store receives ct=<source>-<campaign> when data-apple-pt is set.
   Add ?stay to the link to see this page without being redirected. */
(function () {
  var d = document.body.dataset;
  var q = new URLSearchParams(location.search);
  var device = document.documentElement.dataset.device;

  function tag(name, short) { return (q.get('utm_' + name) || (short && q.get(short)) || '').trim(); }
  var source = tag('source', 'src'), medium = tag('medium'), campaign = tag('campaign', 'c'), content = tag('content');
  var tagged = source || medium || campaign || content;

  function forPlay(url) {
    if (!url || !tagged) return url;
    var parts = ['utm_source=' + encodeURIComponent(source || 'ticerapps.com')];
    if (medium) parts.push('utm_medium=' + encodeURIComponent(medium));
    if (campaign) parts.push('utm_campaign=' + encodeURIComponent(campaign));
    if (content) parts.push('utm_content=' + encodeURIComponent(content));
    return url + (url.indexOf('?') < 0 ? '?' : '&') + 'referrer=' + encodeURIComponent(parts.join('&'));
  }
  function forApple(url) {
    if (!url || !tagged || !d.applePt) return url;
    var ct = [source, campaign || content].filter(Boolean).join('-').slice(0, 40);
    return url + (url.indexOf('?') < 0 ? '?' : '&') + 'pt=' + encodeURIComponent(d.applePt) +
      '&ct=' + encodeURIComponent(ct) + '&mt=8';
  }

  var ios = forApple(device === 'mac' && d.mac ? d.mac : d.ios), android = forPlay(d.android);
  // The store buttons carry the same campaign tags as the redirect.
  var appleBtn = document.querySelector('[data-store="ios"]');
  var playBtn = document.querySelector('[data-store="android"]');
  if (appleBtn && ios) appleBtn.href = ios;
  if (playBtn && android) playBtn.href = android;

  if (device === 'crawler') return;
  var isApple = device === 'ios' || device === 'mac';
  var target = isApple ? ios : device === 'play' ? android : d.desktop || d.fallback;
  // An unreleased app keeps its Coming soon badge on screen.
  if (!target) return;

  var status = document.getElementById('status');
  if (q.has('stay')) {
    if (status) status.textContent = 'Preview: this device would go to ' + target;
    return;
  }
  if (status && isApple) status.textContent = 'Opening the App Store…';
  if (status && device === 'play') status.textContent = 'Opening Google Play…';
  location.replace(target);
})();
