(function () {
  const FRAME_COUNT = 240;
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas.getContext('2d');
  const loader = document.getElementById('loader');
  const loaderPercent = document.getElementById('loader-percent');

  const images = [];
  let loadedCount = 0;
  let currentFrame = 0;
  let targetFrame = 0;
  let isLoaded = false;

  function currentFrameUrl(index) {
    const padded = String(index + 1).padStart(3, '0');
    return `frames/ezgif-frame-${padded}.jpg`;
  }

  // Preload frames
  for (let i = 0; i < FRAME_COUNT; i++) {
    const img = new Image();
    img.src = currentFrameUrl(i);
    img.onload = () => {
      loadedCount++;
      const percent = Math.floor((loadedCount / FRAME_COUNT) * 100);
      if (loaderPercent) loaderPercent.textContent = `${percent}%`;

      if (loadedCount === FRAME_COUNT) {
        onImagesLoaded();
      }
    };
    img.onerror = () => {
      loadedCount++;
      if (loadedCount === FRAME_COUNT) {
        onImagesLoaded();
      }
    };
    images.push(img);
  }

  function onImagesLoaded() {
    isLoaded = true;
    if (loader) {
      loader.classList.add('hidden');
    }
    resizeCanvas();
    updateTargetFrame();
    currentFrame = targetFrame;
    requestAnimationFrame(renderLoop);
  }

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.scale(dpr, dpr);
    drawFrame(Math.round(currentFrame));
  }

  window.addEventListener('resize', resizeCanvas);

  function updateTargetFrame() {
    const scrollTop = window.scrollY || window.pageYOffset;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll <= 0) {
      targetFrame = 0;
      return;
    }
    const scrollFraction = Math.max(0, Math.min(1, scrollTop / maxScroll));
    targetFrame = scrollFraction * (FRAME_COUNT - 1);
  }

  window.addEventListener('scroll', updateTargetFrame, { passive: true });

  function drawFrame(frameIndex) {
    const idx = Math.max(0, Math.min(FRAME_COUNT - 1, frameIndex));
    const img = images[idx];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const canvasWidth = window.innerWidth;
    const canvasHeight = window.innerHeight;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = canvasWidth / canvasHeight;

    let drawWidth, drawHeight, drawX, drawY;

    if (canvasRatio > imgRatio) {
      drawHeight = canvasHeight;
      drawWidth = canvasHeight * imgRatio;
      drawX = (canvasWidth - drawWidth) / 2;
      drawY = 0;
    } else {
      drawWidth = canvasWidth;
      drawHeight = canvasWidth / imgRatio;
      drawX = 0;
      drawY = (canvasHeight - drawHeight) / 2;
    }

    ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
  }

  function renderLoop() {
    if (!isLoaded) return;

    const lerpFactor = 0.12;
    const diff = targetFrame - currentFrame;

    if (Math.abs(diff) > 0.001) {
      currentFrame += diff * lerpFactor;
      drawFrame(Math.round(currentFrame));
    } else {
      currentFrame = targetFrame;
      drawFrame(Math.round(currentFrame));
    }

    requestAnimationFrame(renderLoop);
  }
})();
