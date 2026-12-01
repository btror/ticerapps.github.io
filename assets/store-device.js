// Set the storefront before the first paint. An unknown device keeps both choices.
(function () {
  var ua = navigator.userAgent || '';
  var hints = navigator.userAgentData;
  var platform = (hints && hints.platform) || navigator.platform || '';
  var deviceInfo = platform + ' ' + ua;
  var root = document.documentElement.dataset;

  if (/bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|lighthouse|headless/i.test(ua)) {
    root.device = 'crawler';
  } else if (/iPhone|iPad|iPod/i.test(ua)) {
    root.device = 'ios';
  } else if (/Android|Windows|Win32|Win64|CrOS|Chrome OS/i.test(deviceInfo)) {
    root.device = 'play';
  } else if (/Macintosh|Mac OS X|macOS|MacIntel|MacPPC|Mac68K/i.test(deviceInfo)) {
    root.device = navigator.maxTouchPoints > 1 ? 'ios' : 'mac';
  }
})();
