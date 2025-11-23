document.addEventListener('DOMContentLoaded', () => {
    /* --- ANIMACIONES SCROLL --- */
    const reveals = document.querySelectorAll('.reveal');
    const revealOnScroll = () => {
        const windowHeight = window.innerHeight;
        const elementVisible = 100;
        reveals.forEach((reveal) => {
            const elementTop = reveal.getBoundingClientRect().top;
            if (elementTop < windowHeight - elementVisible) {
                reveal.classList.add('active');
            }
        });
    };
    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll();

    /* --- COOKIES SIMPLIFICADO --- */
    const cookieBanner = document.getElementById('cookie-banner');
    if (!localStorage.getItem('mr_cookies_ok')) {
        setTimeout(() => cookieBanner.classList.add('show'), 2000);
    }
    document.getElementById('accept-cookies').addEventListener('click', () => {
        localStorage.setItem('mr_cookies_ok', 'true');
        cookieBanner.classList.remove('show');
    });

    /* --- MENÚ MÓVIL BÁSICO --- */
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    if(mobileBtn) {
        mobileBtn.addEventListener('click', () => {
            if(navLinks.style.display === 'flex') {
                navLinks.style.display = 'none';
            } else {
                navLinks.style.display = 'flex';
                navLinks.style.flexDirection = 'column';
                navLinks.style.position = 'absolute';
                navLinks.style.top = '60px';
                navLinks.style.left = '0';
                navLinks.style.width = '100%';
                navLinks.style.background = 'white';
                navLinks.style.padding = '20px';
                navLinks.style.boxShadow = '0 5px 10px rgba(0,0,0,0.1)';
            }
        });
    }
});