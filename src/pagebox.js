(function() {
    var existing = document.getElementById('pagebox-root');
    if (existing) {
        existing.remove();
        return;
    }

    var root = document.createElement('div');
    root.id = 'pagebox-root';
    document.body.appendChild(root);
}) ();