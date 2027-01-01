(function() {
    var existing = document.getElementById('pagebox-root');
    if (existing) {
        existing.remove();
        return;
    }

    var lastStripped = 0;
    var metaOpen = true;
    var metaRows = [];


    function getCleanUrl() {
        try {
            lastStripped = 0;
            var url = new URL(location.href);
            var drop = ['fbclid', 'gclid', 'yclid', 'mc_eid', 'ref', 'ref_src'];
            var keys = Array.from(url.searchParams.keys());
            for (var i = 0; i < keys.length; i++) {
                var k = keys[i];
                if (k.indexOf('utm_') === 0 || drop.indexOf(k) !== -1) {
                    url.searchParams.delete(k);
                    lastStripped += 1;
                }
            }
            return url.toString();
        } catch(err) {
            return location.href;
        }
    }

    function getLoadMs() {
        var nav = performance.getEntriesByType('navigation')[0];
        if (!nav || !nav.loadEventEnd) return 'n/a';
        return Math.round(nav.loadEventEnd - nav.startTime) + ' ms';
    }

    var canonicalEl = document.querySelector('link[rel="canonical"]');
    var descEl = document.querySelector('meta[name="description"]');
    var desc = descEl && descEl.content ? descEl.content.trim() : '';
    if (desc.length > 120) {
        desc = desc.slice(0, 117) + '...';
    }

    var host = location.host || '(local)';
    var queryCount = 0;
    try {
        var cleanedUrl = getCleanUrl();
        var currentUrl = new URL(cleanedUrl);
        queryCount = Array.from(currentUrl.searchParams.keys()).length;
    } catch (err) {
        queryCount = 0;
    }

    var info = {
        title: document.title || '(no title)',
        cleanUrl: getCleanUrl(),
        stripped: lastStripped,
        links: document.querySelectorAll('a[href]').length,
        images: document.querySelectorAll('img').length,
        loadTime: getLoadMs(),
        lang: document.documentElement.lang || 'n/a',
        canonical: canonicalEl && canonicalEl.href ? canonicalEl.href : '',
        description: desc
    };


    var root = document.createElement('div');
    root.id = 'pagebox-root';
    document.body.appendChild(root);

    root.style.cssText = [
        'position:fixed',
        'right:14px',
        'bottom:14px',
        'z-index:2147483647',
        'width:330px',
        'max-width:calc(100vw - 32px)',
        'padding:10px 14px',
        'background:#f3f1eb',
        'color:#18181b',
        'border:1px solid #18181b',
        'border-radius:2px',
        'font:12px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif',
        'box-shadow:0 4px 4px 0 #18181b'
    ].join(';');

    var top = document.createElement('div');
    top.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;';

    var title = document.createElement('strong');
    title.textContent = 'pagebox';

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = 'x';
    closeBtn.style.cssText = 'background:#e7e4dc;border:1px solid #18181b;color:#18181b;border-radius:2px;padding:0 6px;cursor:pointer;';

    var metaBtn = document.createElement('button');
    metaBtn.type = 'button';
    metaBtn.textContent = 'meta';
    metaBtn.style.cssText = 'background:#e7e4dc;border:1px solid #18181b;color:#18181b;border-radius:2px;padding:0 6px;margin-right:4px;cursor:pointer;font:inherit;';
    metaBtn.onclick = function () {
        metaOpen = !metaOpen;
        for (var i = 0; i < metaRows.length; i++) {
            metaRows[i].style.display = metaOpen ? '' : 'none';
        }
        metaBtn.style.opacity = metaOpen ? '1' : '0.6';
    };

    function onKeyDown(e) {
        if (e.key === 'Escape') {
            closePanel();
        }
    }

    function closePanel() {
        document.removeEventListener('keydown', onKeyDown);
        root.remove();
    }

    document.addEventListener('keydown', onKeyDown);

    closeBtn.onclick = function() {
        closePanel();
    };
    
    var controls = document.createElement('div');
    controls.style.cssText = 'display:flex;gap;4px;';
    controls.appendChild(metaBtn);
    controls.appendChild(closeBtn);

    top.appendChild(title);
    top.appendChild(metaBtn);
    top.appendChild(closeBtn);
    root.appendChild(top);

    function addRow(label, value) {
        var row = document.createElement('div');
        row.style.cssText = 'margin:4px 0;word-break:break-all;';
        var k = document.createElement('span');
        k.textContent = label + ': ';
        k.style.color = '#52525b';
        var v = document.createElement('span');
        v.textContent = value;
        row.appendChild(k);
        row.appendChild(v);
        root.appendChild(row);
        return row;
    }

    addRow('title', info.title);
    addRow('url', info.cleanUrl);

    if (info.stripped) {
        addRow('stripped', String(info.stripped));
    }

    addRow('host', host);
    if (queryCount > 0) {
        addRow('params', String(queryCount));
    }

    if (info.canonical && info.canonical !== info.cleanUrl) {
        var canonRow = addRow('canonical', info.canonical);
        if (canonRow) {
            metaRows.push(canonRow);
        }
    }

    if (info.description) {
        var descRow = addRow('desc', info.description);
        if (descRow) {
            metaRows.push(descRow);
        }
    }

    addRow('links', String(info.links));
    addRow('imgs', String(info.images));
    addRow('load', info.loadTime);
    addRow('lang', info.lang);

    function copyText(text, btn, doneLabel) {
        var prev = btn.textContent;
        function markDone() {
            btn.textContent = doneLabel;
            setTimeout(function() {
                btn.textContent = prev;
            }, 1200);
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(markDone, function() {
                fallbackCopy(text, markDone);
            });
            return;
        }
        fallbackCopy(text, markDone);
    }

    function fallbackCopy(text, done) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
        } catch (e) {}
        ta.remove();
        done();
    }

    var actions = document.createElement('div');
    actions.style.cssText = 'display:flex;gap:6px;margin-top:10px;';

    var btnCss = 'flex:1;background:#e7e4dc;border:1px solid #18181b;color:#18181b;border-radius:2px;padding:4px 8px;cursor:pointer;font:inherit;';

    var copyUrlBtn = document.createElement('button');
    copyUrlBtn.type = 'button';
    copyUrlBtn.textContent = 'copy url';
    copyUrlBtn.style.cssText = btnCss;
    copyUrlBtn.onclick = function() {
        copyText(info.cleanUrl, copyUrlBtn, 'copied');
    };

    var copyMdBtn = document.createElement('button');
    copyMdBtn.type = 'button';
    copyMdBtn.textContent = 'copy md';
    copyMdBtn.style.cssText = btnCss;
    copyMdBtn.onclick = function() {
        var safeTitle = info.title.replace(/[\[\]]/g, '');
        copyText('[' + safeTitle + '](' + info.cleanUrl + ')', copyMdBtn, 'copied');
    };

    var copyInfoBtn = document.createElement('button');
    copyInfoBtn.type = 'button';
    copyInfoBtn.textContent = 'copy info';
    copyInfoBtn.style.cssText = btnCss;
    copyInfoBtn.onclick = function() {
        var summary = info.title + '\n' + info.cleanUrl + '\nload: ' + info.loadTime;
        copyText(summary, copyInfoBtn, 'copied');
    };

    actions.appendChild(copyUrlBtn);
    actions.appendChild(copyMdBtn);
    actions.appendChild(copyInfoBtn);
    root.appendChild(actions);

}) ();