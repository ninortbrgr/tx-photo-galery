// Vollbildansicht: Klick, Pfeiltasten, Wischen und Esc.
// Ohne JavaScript öffnen die Kacheln einfach die Datei.
(() => {
    const viewer = document.querySelector('.viewer');
    if (!viewer || !viewer.showModal) return;

    const media = viewer.querySelector('.viewer-media');
    const stage = viewer.querySelector('.viewer-stage');
    const count = viewer.querySelector('.viewer-count');
    const title = viewer.querySelector('.viewer-title');
    const prev = viewer.querySelector('.viewer-prev');
    const next = viewer.querySelector('.viewer-next');
    const calm = matchMedia('(prefers-reduced-motion: reduce)');

    let tiles = [];
    let index = 0;

    function render() {
        const tile = tiles[index];
        const isVideo = tile.dataset.kind === 'video';
        const element = document.createElement(isVideo ? 'video' : 'img');
        element.src = tile.href;
        if (isVideo) {
            element.controls = true;
            element.playsInline = true;
        } else {
            element.alt = tile.getAttribute('aria-label');
            element.draggable = false;
        }
        media.replaceChildren(element);
        count.textContent = `${index + 1} von ${tiles.length}`;
        title.textContent = tile.dataset.title;
        prev.hidden = index === 0;
        next.hidden = index === tiles.length - 1;
        return element;
    }

    // Kachel und Vollbild teilen sich einen Namen, der Browser animiert dazwischen
    function morph(from, change) {
        if (!document.startViewTransition || calm.matches) {
            change();
            return;
        }
        from.style.viewTransitionName = 'photo';
        let to;
        const transition = document.startViewTransition(async () => {
            from.style.viewTransitionName = '';
            to = change();
            to.style.viewTransitionName = 'photo';
            if (to.decode) {
                const timeout = new Promise((resolve) => setTimeout(resolve, 400));
                await Promise.race([to.decode().catch(() => {}), timeout]);
            }
        });
        transition.finished.finally(() => { to.style.viewTransitionName = ''; });
    }

    function open(tile) {
        tiles = [...tile.closest('.gallery').querySelectorAll('.tile')];
        index = tiles.indexOf(tile);
        morph(tile.firstElementChild, () => {
            const element = render();
            viewer.showModal();
            return element;
        });
    }

    function close() {
        const tile = tiles[index];
        tile.scrollIntoView({ block: 'nearest' });
        morph(media.firstElementChild, () => {
            viewer.close();
            media.replaceChildren();
            tile.focus({ preventScroll: true });
            return tile.firstElementChild;
        });
    }

    function step(amount) {
        const target = index + amount;
        if (target < 0 || target >= tiles.length) return;
        index = target;
        render();
        // Ein ausgeblendeter Pfeil darf den Fokus nicht verlieren
        if (!viewer.contains(document.activeElement) || document.activeElement.hidden) {
            (amount > 0 ? prev : next).focus();
        }
    }

    document.addEventListener('click', (event) => {
        const tile = event.target.closest('.tile');
        if (!tile || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        open(tile);
    });

    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    viewer.querySelector('.viewer-close').addEventListener('click', close);
    viewer.addEventListener('cancel', (event) => {
        event.preventDefault();
        close();
    });
    viewer.addEventListener('keydown', (event) => {
        if (event.target.tagName === 'VIDEO') return;
        if (event.key === 'ArrowLeft') step(-1);
        if (event.key === 'ArrowRight') step(1);
    });

    // Klick neben das Foto schließt
    let swiped = false;
    stage.addEventListener('click', (event) => {
        if (!swiped && (event.target === stage || event.target === media)) close();
        swiped = false;
    });

    let startX = null;
    stage.addEventListener('touchstart', (event) => {
        swiped = false;
        const onVideo = event.target.tagName === 'VIDEO';
        startX = event.touches.length === 1 && !onVideo ? event.touches[0].clientX : null;
    }, { passive: true });
    stage.addEventListener('touchend', (event) => {
        if (startX === null) return;
        const distance = event.changedTouches[0].clientX - startX;
        startX = null;
        if (Math.abs(distance) < 50 || (window.visualViewport && visualViewport.scale > 1)) return;
        swiped = true;
        step(distance < 0 ? 1 : -1);
    });
})();
