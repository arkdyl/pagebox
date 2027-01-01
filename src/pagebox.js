(function() {
    var existing = document.getElementById('pagebox-root');
    if (existing) {
        existing.remove();
        return;
    }

    function getCleanUrl() {
        var url = new URL(location.href);
        var drop = ['fbclid', 'gclid', 'yclid', 'mc_eid', 'ref', 'ref_src'];
        var keys = Array.from(url.searchParams.keys());
        for (var i = 0; i < keys.length; i++) {
            var k = keys[i];
            if (k.indexOf('utm_') === 0 || drop.indexOf(k) !== -1) {
                url.searchParams.delete(k);
            }
        }
        return url.toString();
    }

    function getLoadMs() {
        var nav = performance.getEntriesByType('navigation')[0];
        if (!nav || !nav.loadEventEnd) return 'n/a';
        return Math.round(nav.loadEventEnd - nav.startTime) + ' ms';
    }

    var info = {
        title: document.title || '(no title)',
        cleanUrl: getCleanUrl(),
        links: document.querySelectorAll('a[href]').length,
        images: document.querySelectorAll('img').length,
        loadTime: getLoadMs()
    };


    var root = document.createElement('div');
    root.id = 'pagebox-root';
    document.body.appendChild(root);
}) ();