(function() {
    'use strict';

    // Progress bar
    const pb = document.getElementById('progress-bar');

    function updatePb() {
        const h = document.documentElement;
        const pct = (h.scrollTop || document.body.scrollTop) / (h.scrollHeight - h.clientHeight) || 0;
        pb.style.transform = 'scaleX(' + Math.min(pct, 1) + ')';
    }
    window.addEventListener('scroll', updatePb, { passive: true });

    // Fade-in observer
    const obs = new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
            if (e.isIntersecting) {
                e.target.classList.add('show');
                obs.unobserve(e.target);
            }
        });
    }, { threshold: .08, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.fi, .fi-left').forEach(function(el) { obs.observe(el) });

    // Nav scroll
    const nav = document.getElementById('main-nav');
    window.addEventListener('scroll', function() {
        nav.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });

    // Hamburger
    const hb = document.getElementById('hamburger');
    const mm = document.getElementById('mobile-menu');
    hb.addEventListener('click', function() {
        hb.classList.toggle('open');
        mm.classList.toggle('open');
    });
    mm.querySelectorAll('a').forEach(function(a) {
        a.addEventListener('click', function() {
            hb.classList.remove('open');
            mm.classList.remove('open');
        });
    });

    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(function(a) {
        a.addEventListener('click', function(e) {
            const t = document.querySelector(this.getAttribute('href'));
            if (t) { e.preventDefault();
                t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        });
    });

    // Stat counter
    let counted = false;

    function runCounters() {
        if (counted) return;
        const strip = document.querySelector('.stats-strip');
        if (!strip) return;
        if (strip.getBoundingClientRect().top < window.innerHeight - 80) {
            counted = true;
            document.querySelectorAll('.stat-num').forEach(function(el) {
                const target = parseInt(el.getAttribute('data-count'), 10);
                let cur = 0;
                const inc = Math.max(1, Math.ceil(target / 55));
                const t = setInterval(function() {
                    cur += inc;
                    if (cur >= target) { el.textContent = target;
                        clearInterval(t); } else { el.textContent = cur; }
                }, 18);
            });
        }
    }
    window.addEventListener('scroll', runCounters, { passive: true });
    setTimeout(runCounters, 400);

    // Back to top
    const btt = document.getElementById('back-top');
    window.addEventListener('scroll', function() {
        btt.classList.toggle('show', window.scrollY > 500);
    }, { passive: true });
    btt.addEventListener('click', function() { window.scrollTo({ top: 0, behavior: 'smooth' }) });

    // Dark mode
    const themeBtn = document.getElementById('theme-btn');
    const themeIcon = document.getElementById('theme-icon');
    let dark = false;
    themeBtn.addEventListener('click', function() {
        dark = !dark;
        document.documentElement.setAttribute('data-theme', dark ? 'dark' : '');
        themeIcon.className = dark ? 'fas fa-sun' : 'fas fa-moon';
        themeBtn.title = dark ? 'مۆدی ڕووناک' : 'مۆدی تاریک';
    });

    // Quote slider
    const slides = document.querySelectorAll('.quote-slide');
    const dots = document.querySelectorAll('.q-dot');
    let cur = 0;

    function goSlide(i) {
        slides[cur].classList.remove('active');
        dots[cur].classList.remove('on');
        cur = i;
        slides[cur].classList.add('active');
        dots[cur].classList.add('on');
    }
    dots.forEach(function(d) {
        d.addEventListener('click', function() { goSlide(parseInt(this.dataset.i, 10)) });
    });
    let sliderTimer = setInterval(function() { goSlide((cur + 1) % slides.length) }, 5500);

    // Hero animations trigger
    document.querySelectorAll('.hero .fi').forEach(function(el, i) {
        setTimeout(function() { el.classList.add('show') }, 150 + i * 140);
    });

    // Toast helper
    function showToast(msg) {
        const t = document.getElementById('toast');
        t.textContent = msg;
        t.classList.add('show');
        setTimeout(function() { t.classList.remove('show') }, 3000);
    }
    window.showToast = showToast;

    // PDF download
    window.downloadPDF = function() {
        showToast('⏳ PDF داگرتنەکە دەستپێدەکات...');
        setTimeout(function() {
            const style = document.createElement('style');
            style.textContent = `
              @media print {
                nav,#back-top,.scroll-ind,#progress-bar,.hamburger,.mobile-menu,.s-share,footer,.q-dots{display:none!important}
                .hero{min-height:auto;padding:3rem 1rem 2rem!important}
                section{padding:2rem 1rem!important}
                .fi,.fi-left{opacity:1!important;transform:none!important}
                body{font-size:13px!important}
                .stats-strip{padding:1.5rem 1rem!important}
                .desert-map-wrap{height:280px!important}
              }
            `;
            document.head.appendChild(style);
            window.print();
            setTimeout(function() { document.head.removeChild(style) }, 2000);
        }, 400);
    };

    // Share link
    window.shareLink = function() {
        const url = window.location.href;
        if (navigator.share) {
            navigator.share({ title: 'کۆچی پێغەمبەر (د.خ)', text: 'گەشتێک کە مێژووی مرۆڤایەتی گۆڕی', url: url })
                .catch(function() { copyUrl(url) });
        } else {
            copyUrl(url);
        }
    };

    function copyUrl(url) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(url).then(function() {
                showToast('✓ بەستەر لەبەرگیرایەوە!');
            }).catch(function() { fallbackCopy(url) });
        } else {
            fallbackCopy(url);
        }
    }

    function fallbackCopy(url) {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('✓ بەستەر لەبەرگیرایەوە!');
    }

})();
// ===== TIME COUNTER =====
(function() {
    'use strict';

    // Hijri date: 1st Rabi' al-Awwal, 1 AH
    // Corresponds to: September 20, 622 CE
    const hijriDate = new Date(622, 8, 20); // September 20, 622

    function updateCounter() {
        const now = new Date();
        let diff = now - hijriDate;

        if (diff < 0) {
            document.getElementById('counter-years').textContent = '٠';
            document.getElementById('counter-months').textContent = '٠';
            document.getElementById('counter-days').textContent = '٠';
            document.getElementById('counter-hours').textContent = '٠';
            document.getElementById('counter-minutes').textContent = '٠';
            document.getElementById('hijri-year').textContent = '١٤٤٨';
            return;
        }

        // Calculate total days
        const totalDays = Math.floor(diff / (1000 * 60 * 60 * 24));
        const totalHours = Math.floor(diff / (1000 * 60 * 60));
        const totalMinutes = Math.floor(diff / (1000 * 60));

        // Calculate years (using 365.25 days per year for accuracy)
        const years = Math.floor(totalDays / 365.25);
        const remainingDaysAfterYears = Math.floor(totalDays % 365.25);
        
        // Calculate months (using 30.44 days per month average)
        const months = Math.floor(remainingDaysAfterYears / 30.44);
        const days = Math.floor(remainingDaysAfterYears % 30.44);
        
        // Calculate hours and minutes from current day
        const hours = totalHours % 24;
        const minutes = totalMinutes % 60;

        // Current Hijri year is 1448
        const hijriYear = 1448;

        // Convert numbers to Arabic numerals
        const arabicNumbers = {
            '0': '٠', '1': '١', '2': '٢', '3': '٣', '4': '٤',
            '5': '٥', '6': '٦', '7': '٧', '8': '٨', '9': '٩'
        };

        function toArabic(num) {
            return String(num).split('').map(d => arabicNumbers[d] || d).join('');
        }

        // Update the DOM with Arabic numerals
        document.getElementById('counter-years').textContent = toArabic(years);
        document.getElementById('counter-months').textContent = toArabic(months);
        document.getElementById('counter-days').textContent = toArabic(days);
        document.getElementById('counter-hours').textContent = toArabic(hours);
        document.getElementById('counter-minutes').textContent = toArabic(minutes);
        document.getElementById('hijri-year').textContent = toArabic(hijriYear);
    }

    // Update immediately
    updateCounter();

    // Update every minute
    setInterval(updateCounter, 60000);

    // Also update when the section comes into view (for performance)
    const counterSection = document.getElementById('time-counter');
    let counterInterval;

    const counterObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                updateCounter();
                if (!counterInterval) {
                    counterInterval = setInterval(updateCounter, 60000);
                }
            }
        });
    }, { threshold: 0.1 });

    if (counterSection) {
        counterObserver.observe(counterSection);
    }

})();