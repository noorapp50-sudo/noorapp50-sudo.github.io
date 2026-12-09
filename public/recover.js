/* Self-heal for a stale cached index.html: if the page's own bundle fails to
   load (the HTML came from the browser cache and points at a build that is no
   longer on the server), the app never mounts and the screen stays blank.
   In that case reload once with a cache-busting query. */
(function () {
  var K = 'attendance-recover-reload';
  function once() {
    try {
      if (sessionStorage.getItem(K)) return false;
      sessionStorage.setItem(K, '1');
      return true;
    } catch (e) { return false; }
  }
  function reload() {
    if (once()) location.replace(location.pathname + '?r=' + Date.now());
  }
  addEventListener('error', function (e) {
    var t = e && e.target;
    if (t && t.tagName === 'SCRIPT' && t.src && t.src.indexOf('/assets/') >= 0) reload();
  }, true);
  addEventListener('load', function () {
    setTimeout(function () {
      var r = document.getElementById('root');
      if (!r || r.childElementCount === 0) reload();
    }, 2500);
  });
})();
