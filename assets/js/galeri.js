// Project Violet - galeri büyütme penceresi (görsel + YouTube/Drive video)
(function () {
    const SECICI = '.galeri-oge, img.yama-resmi';
    const ingilizce = document.documentElement.lang === 'en';
    const metin = ingilizce
        ? { kapat: 'Close', onceki: 'Previous', sonraki: 'Next' }
        : { kapat: 'Kapat', onceki: 'Önceki', sonraki: 'Sonraki' };

    let grup = [], sira = 0, oncekiOdak = null, dokunmaX = null;

    const pencere = document.createElement('div');
    pencere.className = 'buyutec';
    pencere.hidden = true;
    pencere.setAttribute('role', 'dialog');
    pencere.setAttribute('aria-modal', 'true');
    pencere.innerHTML =
        `<button type="button" class="buyutec-btn buyutec-kapat" aria-label="${metin.kapat}">&#10005;</button>` +
        `<button type="button" class="buyutec-btn buyutec-onceki" aria-label="${metin.onceki}">&#10094;</button>` +
        `<div class="buyutec-sahne"></div>` +
        `<button type="button" class="buyutec-btn buyutec-sonraki" aria-label="${metin.sonraki}">&#10095;</button>` +
        `<div class="buyutec-sayac"></div>`;
    document.body.appendChild(pencere);

    const sahne = pencere.querySelector('.buyutec-sahne');
    const sayac = pencere.querySelector('.buyutec-sayac');
    const kapatBtn = pencere.querySelector('.buyutec-kapat');

    // Küçük piksel çizimleri bulanıklaşmadan büyüsün
    function pikselKontrol(img) {
        const uygula = () => {
            if (img.naturalWidth && img.naturalWidth <= 256) img.classList.add('piksel');
        };
        img.complete ? uygula() : img.addEventListener('load', uygula, { once: true });
    }

    function goster(yeniSira) {
        sira = (yeniSira + grup.length) % grup.length;
        const oge = grup[sira];
        sahne.textContent = ''; // önceki video durur

        if (oge.dataset.embed) {
            const cerceve = document.createElement('iframe');
            cerceve.src = oge.dataset.embed;
            cerceve.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
            cerceve.allowFullscreen = true;
            cerceve.referrerPolicy = 'strict-origin-when-cross-origin';
            sahne.appendChild(cerceve);
        } else {
            const kaynak = oge.tagName === 'IMG' ? oge : oge.querySelector('img');
            const img = document.createElement('img');
            img.src = oge.tagName === 'IMG' ? oge.currentSrc || oge.src : oge.href;
            img.alt = kaynak ? kaynak.alt : '';
            sahne.appendChild(img);
            pikselKontrol(img);
        }
        sayac.textContent = grup.length > 1 ? `${sira + 1} / ${grup.length}` : '';
        pencere.classList.toggle('tekli', grup.length < 2);
    }

    function ac(oge) {
        const kutu = oge.closest('.kutu') || document.body;
        grup = Array.from(kutu.querySelectorAll(SECICI));
        oncekiOdak = document.activeElement;
        pencere.hidden = false;
        document.body.classList.add('buyutec-acik');
        goster(grup.indexOf(oge));
        kapatBtn.focus();
    }

    function kapat() {
        pencere.hidden = true;
        sahne.textContent = '';
        document.body.classList.remove('buyutec-acik');
        if (oncekiOdak) oncekiOdak.focus();
    }

    document.addEventListener('click', e => {
        const oge = e.target.closest(SECICI);
        if (!oge || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        ac(oge);
    });

    pencere.addEventListener('click', e => {
        if (e.target === pencere || e.target === sahne || e.target.closest('.buyutec-kapat')) kapat();
        else if (e.target.closest('.buyutec-onceki')) goster(sira - 1);
        else if (e.target.closest('.buyutec-sonraki')) goster(sira + 1);
    });

    document.addEventListener('keydown', e => {
        if (pencere.hidden) {
            // Tek başına duran eski görseller klavyeyle de açılsın
            if (e.key === 'Enter' && e.target.matches('img.yama-resmi')) ac(e.target);
            return;
        }
        if (e.key === 'Escape') kapat();
        else if (e.key === 'ArrowLeft') goster(sira - 1);
        else if (e.key === 'ArrowRight') goster(sira + 1);
    });

    pencere.addEventListener('touchstart', e => { dokunmaX = e.touches[0].clientX; }, { passive: true });
    pencere.addEventListener('touchend', e => {
        if (dokunmaX === null || grup.length < 2) return;
        const fark = e.changedTouches[0].clientX - dokunmaX;
        if (Math.abs(fark) > 50) goster(sira + (fark < 0 ? 1 : -1));
        dokunmaX = null;
    });

    document.querySelectorAll('.galeri-oge img, img.yama-resmi').forEach(pikselKontrol);
    document.querySelectorAll('img.yama-resmi').forEach(img => { img.tabIndex = 0; });
    // Video kapağı yüklenemezse (ör. herkese açık olmayan Drive) yalnızca oynat düğmesi kalsın
    document.querySelectorAll('.galeri-video img').forEach(img => {
        const gizle = () => { img.style.visibility = 'hidden'; };
        if (img.complete && !img.naturalWidth) gizle();
        else img.addEventListener('error', gizle);
    });
})();
