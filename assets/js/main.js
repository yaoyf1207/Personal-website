    // ========== LOADER ==========
    window.addEventListener('load', () => {
      setTimeout(() => {
        document.getElementById('loader').classList.add('done');
      }, 1400);
    });

    // ========== YEAR ==========
    document.getElementById('year').textContent = new Date().getFullYear();

    // ========== NAV SCROLL ==========
    const navbar = document.getElementById('navbar');
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      navbar.classList.toggle('scrolled', scrollY > 50);

      // Active nav link
      sections.forEach(section => {
        const top = section.offsetTop - 200;
        const bottom = top + section.offsetHeight;
        const id = section.getAttribute('id');
        if (scrollY >= top && scrollY < bottom) {
          navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === '#' + id);
          });
        }
      });
    });


    // ========== INTERACTIVE CARDS (keyboard) ==========
    document.querySelectorAll('.interactive-card').forEach(card => {
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.classList.toggle('open');
        }
      });
    });

    // ========== READING BOOKSHELF (人生之书) ==========
    const books = [
      { cn: '红楼梦', img: 'media/books/01-hongloumeng.jpg', en: 'Dream of the Red Chamber', t: 'Dream of the Red Chamber', a: 'Cao Xueqin',
        bg: 'linear-gradient(150deg, #9E2A38, #6E1622)', fg: '#F5D9A8',
        d: 'The great Chinese classic. It showed me that the rise and fall of a person or a family is usually tied to the times they live in, rather than to any individual cause.',
        tags: ['Classic Literature'] },
      { cn: '南渡北归', img: 'media/books/02-nandubeigui.jpg', en: 'South Crossing, North Return', t: 'South Crossing, North Return', a: 'Yue Nan',
        bg: 'linear-gradient(150deg, #4A5C6E, #232F3C)', fg: '#E8DCC4',
        d: 'The story of Chinese scholars during the war years. Reading how they kept teaching and researching while everything around them fell apart gave me a very different sense of what dedication means.',
        tags: ['History'] },
      { cn: '始于极限', img: 'media/books/03-shiyujixian.jpg', en: 'Beginning from the Limit', t: 'Beginning from the Limit', a: 'Chizuko Ueno & Suzuki Suzumi',
        bg: 'linear-gradient(150deg, #D94F70, #A32B52)', fg: '#FFF0F3',
        d: 'A correspondence between two women who disagree honestly with each other. I love that it argues without pretending to reach an easy answer.',
        tags: ['Feminism'] },
      { cn: '被讨厌的勇气', img: 'media/books/04-courage.jpg', en: 'The Courage to Be Disliked', t: 'The Courage to Be Disliked', a: 'Ichiro Kishimi & Fumitake Koga',
        bg: 'linear-gradient(150deg, #3E7CB1, #1F4E79)', fg: '#EAF4FF',
        d: 'Adlerian psychology in the form of a dialogue. It made me rethink how much of my life I was arranging around other people\'s approval.',
        tags: ['Psychology'] },
      { cn: '当下的力量', img: 'media/books/05-powerofnow.jpg', en: 'The Power of Now', t: 'The Power of Now', a: 'Eckhart Tolle',
        bg: 'linear-gradient(150deg, #4E8D7C, #24544A)', fg: '#F2EAD3',
        d: 'A book I return to when my head is too loud. Its reminder to stay in the present is simple, and much harder to practise than to read.',
        tags: ['Philosophy'] },
      { cn: '看见', img: 'media/books/06-kanjian.jpg', en: 'Insight', t: 'Insight', a: 'Chai Jing',
        bg: 'linear-gradient(150deg, #8C8279, #4F4943)', fg: '#F7F3EC',
        d: 'A journalist writing honestly about the people she reported on and about her own mistakes. It shaped how I think about seeing people clearly instead of conveniently.',
        tags: ['Non-fiction'] },
      { cn: '北京折叠', img: 'media/books/07-beijingzhedie.jpg', en: 'Folding Beijing', t: 'Folding Beijing', a: 'Hao Jingfang',
        bg: 'linear-gradient(150deg, #3B3A5A, #17162B)', fg: '#C7B9FF',
        d: 'A city that literally folds away its classes on a schedule. The premise is science fiction and the inequality underneath it is not.',
        tags: ['Science Fiction'] },
      { cn: '鱼不存在', img: 'media/books/08-yubucunzai.jpg', en: 'Why Fish Don\'t Exist', t: 'Why Fish Don\'t Exist', a: 'Lulu Miller',
        bg: 'linear-gradient(150deg, #35A0B5, #1B6478)', fg: '#EAFBFF',
        d: 'Part biography, part science, part memoir, ending somewhere I did not expect. It is the best argument I have read for holding your categories loosely.',
        tags: ['Popular Science'] }
    ];

    function makeCover(b, big) {
      const c = document.createElement('div');
      c.className = big ? 'bd-cover' : 'bk-cover';
      const img = document.createElement('img');
      img.src = b.img;
      img.alt = b.cn + ' cover';
      img.loading = 'lazy';
      c.appendChild(img);
      return c;
    }

    (function renderShelf() {
      const rows = [document.getElementById('shelfRow1'), document.getElementById('shelfRow2')];
      if (!rows[0]) return;
      books.forEach((b, i) => {
        const btn = document.createElement('button');
        btn.className = 'bk';
        btn.type = 'button';
        btn.title = b.cn + ' · ' + b.t;
        btn.appendChild(makeCover(b, false));
        btn.addEventListener('click', () => showBook(i, btn));
        rows[i < 4 ? 0 : 1].appendChild(btn);
      });
    })();

    function showBook(i, el) {
      const b = books[i];
      document.querySelectorAll('.bk').forEach(x => x.classList.remove('active'));
      if (el) el.classList.add('active');
      const d = document.getElementById('bookDetail');
      d.classList.remove('empty');
      const info = document.createElement('div');
      info.className = 'bd-info';
      const h = document.createElement('h4'); h.textContent = b.cn;
      const et = document.createElement('div'); et.className = 'bd-en-title'; et.textContent = b.t;
      const au = document.createElement('div'); au.className = 'bd-author'; au.textContent = b.a;
      const de = document.createElement('div'); de.className = 'bd-desc'; de.textContent = b.d;
      const tg = document.createElement('div'); tg.className = 'bd-tags';
      b.tags.forEach(t => { const sp = document.createElement('span'); sp.textContent = t; tg.appendChild(sp); });
      info.append(h, et, au, de, tg);
      d.innerHTML = '';
      d.append(makeCover(b, true), info);
    }

    // ========== SLIDE DECK ==========
    function deckNav(btn, dir) {
      const deck = btn.closest('.deck');
      const track = deck.querySelector('.deck-track');
      const slides = track.querySelectorAll('.deck-slide');
      let idx = parseInt(deck.dataset.index) || 0;
      idx += dir;
      if (idx < 0) idx = slides.length - 1;
      if (idx >= slides.length) idx = 0;
      deck.dataset.index = idx;
      track.style.transform = `translateX(-${idx * 100}%)`;
      const now = deck.querySelector('.deck-now');
      if (now) now.textContent = idx + 1;
    }

    // ========== FLIP CARD & CAROUSEL ==========
    function flipCard(card, event) {
      // Don't flip if clicking carousel arrows
      if (event.target.closest('.carousel-arrow')) return;
      card.classList.toggle('flipped');
    }

    function carouselNav(btn, dir) {
      const carousel = btn.closest('.carousel');
      const track = carousel.querySelector('.carousel-track');
      const slides = track.querySelectorAll('.carousel-slide');
      const dots = carousel.querySelectorAll('.carousel-dot');
      let idx = parseInt(carousel.dataset.index) || 0;
      idx += dir;
      if (idx < 0) idx = slides.length - 1;
      if (idx >= slides.length) idx = 0;
      carousel.dataset.index = idx;
      track.style.transform = `translateX(-${idx * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('active', i === idx));
    }

    // Touch swipe for carousels
    document.querySelectorAll('.carousel').forEach(carousel => {
      let startX = 0;
      carousel.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, {passive: true});
      carousel.addEventListener('touchend', e => {
        const diff = startX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 40) {
          const btn = carousel.querySelector(diff > 0 ? '.carousel-arrow.next' : '.carousel-arrow.prev');
          if (btn) btn.click();
        }
      }, {passive: true});
    });

    // ========== HAMBURGER ==========
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      mobileMenu.classList.toggle('open');
      document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
    });
    document.querySelectorAll('.mobile-link').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });

    // ========== ROTATING WORDS ==========
    const words = document.querySelectorAll('.rw-word');
    let currentWord = 0;
    setInterval(() => {
      words[currentWord].classList.remove('active');
      words[currentWord].classList.add('exit');
      setTimeout(() => words[currentWord].classList.remove('exit'), 500);
      currentWord = (currentWord + 1) % words.length;
      words[currentWord].classList.add('active');
    }, 2500);

    // ========== SCROLL REVEAL ==========
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

    revealElements.forEach(el => revealObserver.observe(el));

    // ========== COUNTER ANIMATION ==========
    const counters = document.querySelectorAll('.fact-number');
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.target);
          const duration = 2000;
          const start = performance.now();

          function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
            const current = Math.round(eased * target);

            if (target >= 1000) {
              el.textContent = current.toLocaleString() + '+';
            } else {
              el.textContent = current + (target === 394 ? '' : '+');
            }

            if (progress < 1) requestAnimationFrame(update);
          }
          requestAnimationFrame(update);
          counterObserver.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(c => counterObserver.observe(c));

    // ========== TILT CARD EFFECT ==========
    document.querySelectorAll('.tilt-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / centerY * -5;
        const rotateY = (x - centerX) / centerX * 5;
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
      });
    });

    // ========== MAGNETIC BUTTONS ==========
    document.querySelectorAll('.magnetic').forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });

    // ========== SPARKLE ON CLICK ==========
    const sparkleColors = ['#FF8C6B', '#FFB347', '#C3B1E1', '#A8D8EA', '#F4A0A0', '#A8C5A0'];
    document.addEventListener('click', e => {
      const sparkle = document.createElement('div');
      sparkle.className = 'sparkle';
      sparkle.style.left = e.clientX + 'px';
      sparkle.style.top = e.clientY + 'px';

      for (let i = 0; i < 8; i++) {
        const particle = document.createElement('div');
        particle.className = 'sparkle-particle';
        const angle = (Math.PI * 2 / 8) * i;
        const distance = 20 + Math.random() * 30;
        particle.style.setProperty('--tx', Math.cos(angle) * distance + 'px');
        particle.style.setProperty('--ty', Math.sin(angle) * distance + 'px');
        particle.style.background = sparkleColors[Math.floor(Math.random() * sparkleColors.length)];
        sparkle.appendChild(particle);
      }

      document.body.appendChild(sparkle);
      setTimeout(() => sparkle.remove(), 700);
    });

    // ========== PARALLAX BLOBS ==========
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      document.querySelectorAll('.blob').forEach((blob, i) => {
        const speed = 0.03 + i * 0.01;
        blob.style.transform = `translateY(${scrollY * speed}px)`;
      });
    });
