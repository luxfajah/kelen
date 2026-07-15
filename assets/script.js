document.addEventListener('DOMContentLoaded', () => {
  const slides = document.querySelectorAll('.slide');
  const totalSlides = slides.length;
  let currentSlideIndex = 0;
  
  // Navigation elements
  const currentIndicator = document.getElementById('nav-current');
  const totalIndicator = document.getElementById('nav-total');
  const progressBar = document.getElementById('nav-progress-bar');
  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');
  const presentationContainer = document.querySelector('.presentation-container');

  // Define post card images structure for the interactive carousels
  const postData = {
    1: {
      title: "Post 1 — Sinais do Bebê (10 Cards)",
      total: 10,
      images: Array.from({ length: 10 }, (_, i) => `./Post 1 - ${i + 1}.jpg`)
    },
    2: {
      title: "Post 2 — O Papel da Família (5 Cards)",
      total: 5,
      images: Array.from({ length: 5 }, (_, i) => `./Post 2 - ${i + 1}.jpg`)
    },
    3: {
      title: "Post 3 — A Causa Reais dos Sintomas (4 Cards)",
      total: 4,
      images: Array.from({ length: 4 }, (_, i) => `./Post 3 - ${i + 1}.jpg`)
    },
    4: {
      title: "Post 4 — Acolhimento e Trajetória (4 Cards)",
      total: 4,
      images: Array.from({ length: 4 }, (_, i) => `./Post 4 - ${i + 1}.jpg`)
    }
  };

  // Viewport Scaling: Scale fixed 1920x1080 canvas to fit viewport
  function handleResize() {
    if (!presentationContainer) return;
    
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const isLandscape = windowWidth > windowHeight;
    
    if (isLandscape) {
      const targetWidth = 1920;
      const targetHeight = 1080;
      const scale = Math.min(windowWidth / targetWidth, windowHeight / targetHeight);
      
      presentationContainer.style.width = `${targetWidth}px`;
      presentationContainer.style.height = `${targetHeight}px`;
      presentationContainer.style.top = '50%';
      presentationContainer.style.left = '50%';
      presentationContainer.style.transform = `translate(-50%, -50%) scale(${scale})`;
      
      // Proportional full-bleed scaling to fill window aspect ratio
      const fullBleedImages = document.querySelectorAll('.full-bleed-slide-img');
      const offsetWidth = windowWidth / scale;
      const offsetHeight = windowHeight / scale;
      fullBleedImages.forEach(img => {
        img.style.width = `${offsetWidth}px`;
        img.style.height = `${offsetHeight}px`;
        img.style.left = `${(targetWidth - offsetWidth) / 2}px`;
        img.style.top = `${(targetHeight - offsetHeight) / 2}px`;
      });
    } else {
      // Portrait fallback
      presentationContainer.style.width = '100%';
      presentationContainer.style.height = '100%';
      presentationContainer.style.top = '0';
      presentationContainer.style.left = '0';
      presentationContainer.style.transform = 'none';
      
      const fullBleedImages = document.querySelectorAll('.full-bleed-slide-img');
      fullBleedImages.forEach(img => {
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.left = '0';
        img.style.top = '0';
      });
    }
  }

  // Slide Navigation
  function goToSlide(index) {
    if (index < 0 || index >= totalSlides) return;
    
    slides.forEach((slide, idx) => {
      slide.classList.remove('active', 'past', 'future');
      
      if (idx === index) {
        slide.classList.add('active');
      } else if (idx < index) {
        slide.classList.add('past');
      } else {
        slide.classList.add('future');
      }
    });

    // Handle Dark HUD background states
    const activeSlide = slides[index];
    if (activeSlide) {
      const isDark = activeSlide.classList.contains('slide-dark') || activeSlide.id === 'slide-01';
      if (isDark) {
        document.body.classList.add('hud-dark');
        document.body.style.backgroundColor = '#141613'; // Dark background
      } else {
        document.body.classList.remove('hud-dark');
        document.body.style.backgroundColor = '#FAF9F6'; // Warm off-white
      }
    }

    currentSlideIndex = index;
    
    // Update indicators
    if (currentIndicator) {
      currentIndicator.textContent = String(index + 1).padStart(2, '0');
    }
    if (totalIndicator) {
      totalIndicator.textContent = String(totalSlides).padStart(2, '0');
    }
    if (progressBar) {
      const percentage = ((index + 1) / totalSlides) * 100;
      progressBar.style.width = `${percentage}%`;
    }

    // Toggle button states
    if (prevBtn) {
      if (index === 0) {
        prevBtn.setAttribute('disabled', 'true');
      } else {
        prevBtn.removeAttribute('disabled');
      }
    }
    if (nextBtn) {
      if (index === totalSlides - 1) {
        nextBtn.setAttribute('disabled', 'true');
      } else {
        nextBtn.removeAttribute('disabled');
      }
    }
  }

  function nextSlide() {
    // Prevent switching slides when the carousel modal is active
    if (document.querySelector('.carousel-modal.active')) return;
    if (currentSlideIndex < totalSlides - 1) {
      goToSlide(currentSlideIndex + 1);
    }
  }

  function prevSlide() {
    if (document.querySelector('.carousel-modal.active')) return;
    if (currentSlideIndex > 0) {
      goToSlide(currentSlideIndex - 1);
    }
  }

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    // If carousel modal is active, bypass normal slide keyboard navigation
    if (document.querySelector('.carousel-modal.active')) return;
    
    switch (e.key) {
      case 'ArrowRight':
      case 'Space':
      case ' ':
      case 'Enter':
      case 'PageDown':
        e.preventDefault();
        nextSlide();
        break;
      case 'ArrowLeft':
      case 'Backspace':
      case 'PageUp':
        e.preventDefault();
        prevSlide();
        break;
      case 'Home':
        e.preventDefault();
        goToSlide(0);
        break;
      case 'End':
        e.preventDefault();
        goToSlide(totalSlides - 1);
        break;
    }
  });

  // Debounced scroll navigation
  let lastScrollTime = 0;
  const scrollCooldown = 900;

  window.addEventListener('wheel', (e) => {
    if (document.querySelector('.carousel-modal.active')) return;
    
    // Allow natural scrolling inside slide 37's Instagram content area
    const igContent = document.querySelector('#slide-37 .slide-content > div:last-child');
    if (igContent && igContent.contains(e.target)) return;
    
    const currentTime = Date.now();
    if (currentTime - lastScrollTime < scrollCooldown) return;

    if (Math.abs(e.deltaY) > 30) {
      if (e.deltaY > 0) {
        nextSlide();
        lastScrollTime = currentTime;
      } else if (e.deltaY < 0) {
        prevSlide();
        lastScrollTime = currentTime;
      }
    }
  }, { passive: true });

  // Touch swipe navigation
  let touchStartX = 0;
  let touchStartY = 0;

  window.addEventListener('touchstart', (e) => {
    if (document.querySelector('.carousel-modal.active')) return;
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });

  window.addEventListener('touchend', (e) => {
    if (document.querySelector('.carousel-modal.active')) return;
    
    const touchEndX = e.changedTouches[0].screenX;
    const touchEndY = e.changedTouches[0].screenY;
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    
    if (Math.abs(deltaX) > 50 && Math.abs(deltaY) < 100) {
      if (deltaX < 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
  }, { passive: true });

  // Navigation button listeners
  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      prevSlide();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      nextSlide();
    });
  }

  // Interactive Sumário Table of Contents clicks
  const indexItems = document.querySelectorAll('.index-item');
  indexItems.forEach((item) => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetStr = item.getAttribute('data-target');
      if (targetStr) {
        const targetIdx = parseInt(targetStr, 10);
        goToSlide(targetIdx);
      }
    });
  });

  // ==========================================================================
  // CAROUSEL MODAL (INSTAGRAM CARDS VIEWER)
  // ==========================================================================
  const postCards = document.querySelectorAll('.post-group-card');
  const carouselModal = document.getElementById('carousel-modal');
  const carouselInner = document.getElementById('carousel-inner');
  const carouselPrevBtn = document.getElementById('carousel-prev');
  const carouselNextBtn = document.getElementById('carousel-next');
  const carouselTitle = document.getElementById('carousel-title');
  const carouselCounter = document.getElementById('carousel-counter');
  const carouselIndicators = document.getElementById('carousel-indicators');
  const closeCarouselBtn = document.getElementById('close-carousel');

  let activePostId = null;
  let activeCardIndex = 0;

  function updateCarouselView() {
    if (!activePostId) return;
    const post = postData[activePostId];
    
    // Slide translate
    const offset = -activeCardIndex * 100;
    carouselInner.style.transform = `translateX(${offset}%)`;
    
    // Update counter
    carouselCounter.textContent = `${activeCardIndex + 1} / ${post.total}`;
    
    // Update indicator dots
    const dots = carouselIndicators.querySelectorAll('.carousel-indicator-dot');
    dots.forEach((dot, idx) => {
      if (idx === activeCardIndex) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });

    // Update buttons
    if (activeCardIndex === 0) {
      carouselPrevBtn.setAttribute('disabled', 'true');
    } else {
      carouselPrevBtn.removeAttribute('disabled');
    }

    if (activeCardIndex === post.total - 1) {
      carouselNextBtn.setAttribute('disabled', 'true');
    } else {
      carouselNextBtn.removeAttribute('disabled');
    }
  }

  function openCarousel(postId) {
    activePostId = postId;
    activeCardIndex = 0;
    const post = postData[postId];

    // Set title
    carouselTitle.textContent = post.title;

    // Clear and build slides
    carouselInner.innerHTML = '';
    post.images.forEach((imgSrc) => {
      const slide = document.createElement('div');
      slide.className = 'carousel-slide';
      const img = document.createElement('img');
      img.src = imgSrc;
      img.alt = post.title;
      slide.appendChild(img);
      carouselInner.appendChild(slide);
    });

    // Build indicator dots
    carouselIndicators.innerHTML = '';
    for (let i = 0; i < post.total; i++) {
      const dot = document.createElement('div');
      dot.className = 'carousel-indicator-dot';
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => {
        activeCardIndex = i;
        updateCarouselView();
      });
      carouselIndicators.appendChild(dot);
    }

    updateCarouselView();

    // Show modal
    carouselModal.classList.add('active');
  }

  function closeCarousel() {
    carouselModal.classList.remove('active');
    setTimeout(() => {
      carouselInner.innerHTML = '';
      activePostId = null;
    }, 400);
  }

  // Click handlers on grid post cards
  postCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      e.stopPropagation();
      const postId = card.getAttribute('data-post-id');
      if (postId) {
        openCarousel(parseInt(postId, 10));
      }
    });
  });

  // Carousel Arrow listeners
  if (carouselPrevBtn) {
    carouselPrevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (activeCardIndex > 0) {
        activeCardIndex--;
        updateCarouselView();
      }
    });
  }

  if (carouselNextBtn) {
    carouselNextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const post = postData[activePostId];
      if (post && activeCardIndex < post.total - 1) {
        activeCardIndex++;
        updateCarouselView();
      }
    });
  }

  // Carousel Close Button & Backdrop clicks
  if (closeCarouselBtn) {
    closeCarouselBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeCarousel();
    });
  }

  if (carouselModal) {
    carouselModal.addEventListener('click', (e) => {
      if (e.target === carouselModal) {
        closeCarousel();
      }
    });
  }

  // Keyboard navigation inside carousel modal
  window.addEventListener('keydown', (e) => {
    if (!carouselModal.classList.contains('active')) return;

    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        closeCarousel();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        if (activeCardIndex > 0) {
          activeCardIndex--;
          updateCarouselView();
        }
        break;
      case 'ArrowRight':
        e.preventDefault();
        const post = postData[activePostId];
        if (post && activeCardIndex < post.total - 1) {
          activeCardIndex++;
          updateCarouselView();
        }
        break;
    }
  });

  // Listen for resize
  window.addEventListener('resize', handleResize);
  
  // Init
  handleResize();
  goToSlide(0);
  
  window.focus();
});
