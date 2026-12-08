/* Self-hosted helpers for the Manu Herrera portfolio clone.
   Adds a simple lightbox to the project galleries (the Wix runtime is not
   included in this static build, so this replaces its media viewer). */
(function () {
  'use strict';

  var overlay, stage, items = [], pos = 0;

  function itemFor(parent, key) {
    // videos first: the iframe lives under an element whose id contains the key
    var frames = parent.querySelectorAll('iframe');
    for (var f = 0; f < frames.length; f++) {
      if (frames[f].closest('[id*="' + key + '"]')) {
        return { type: 'video', src: frames[f].src.split('?')[0] + '?autoplay=1&rel=0' };
      }
    }
    var candidates = parent.querySelectorAll('[data-id="' + key + '"]');
    for (var i = 0; i < candidates.length; i++) {
      var img = candidates[i].querySelector('img');
      if (img && img.src) return { type: 'image', src: img.src };
    }
    var byId = parent.querySelector('[id*="' + key + '"] img');
    if (byId && byId.src) return { type: 'image', src: byId.src };
    var thumb = parent.querySelector('.thumbnailItem[data-key="' + key + '"]');
    if (thumb) {
      var m = /url\(["']?([^"')]+)["']?\)/.exec(thumb.style.backgroundImage || '');
      if (m) return { type: 'image', src: m[1] };
    }
    return null;
  }

  function build() {
    overlay = document.createElement('div');
    overlay.id = 'sh-lightbox';
    overlay.innerHTML =
      '<button class="sh-lb-close" aria-label="Close">&times;</button>' +
      '<button class="sh-lb-prev" aria-label="Previous">&#8249;</button>' +
      '<div class="sh-lb-stage"></div>' +
      '<button class="sh-lb-next" aria-label="Next">&#8250;</button>';
    document.body.appendChild(overlay);
    stage = overlay.querySelector('.sh-lb-stage');

    overlay.querySelector('.sh-lb-close').addEventListener('click', hide);
    overlay.querySelector('.sh-lb-prev').addEventListener('click', function (e) { e.stopPropagation(); move(-1); });
    overlay.querySelector('.sh-lb-next').addEventListener('click', function (e) { e.stopPropagation(); move(1); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) hide(); });
    document.addEventListener('keydown', function (e) {
      if (!overlay.classList.contains('open')) return;
      if (e.key === 'Escape') hide();
      else if (e.key === 'ArrowLeft') move(-1);
      else if (e.key === 'ArrowRight') move(1);
    });
  }

  function render() {
    var item = items[pos];
    stage.innerHTML = '';
    if (!item) return;
    if (item.type === 'video') {
      var f = document.createElement('iframe');
      f.src = item.src;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.frameBorder = '0';
      f.className = 'sh-lb-video';
      stage.appendChild(f);
    } else {
      var img = document.createElement('img');
      img.src = item.src;
      img.alt = '';
      img.className = 'sh-lb-img';
      stage.appendChild(img);
    }
    overlay.classList.toggle('single', items.length < 2);
  }

  function move(d) {
    pos = (pos + d + items.length) % items.length;
    render();
  }

  function show(list, index) {
    items = list;
    pos = index;
    overlay.classList.add('open');
    document.documentElement.style.overflow = 'hidden';
    render();
  }

  function hide() {
    overlay.classList.remove('open');
    stage.innerHTML = '';
    document.documentElement.style.overflow = '';
  }

  // The Wix runtime is gone, so its gallery arrows are inert. Wire them to the
  // horizontal scroller and add the "previous" arrow that Wix normally creates
  // once you navigate away from the first slide.
  function initCarousels() {
    var parents = document.querySelectorAll('.pro-gallery-parent-container');
    Array.prototype.forEach.call(parents, function (parent) {
      var mains = parent.querySelectorAll('.pro-gallery');
      var main = null;
      for (var m = 0; m < mains.length; m++) {
        if (!mains[m].classList.contains('thumbnails-gallery')) { main = mains[m]; break; }
      }
      if (!main) return;

      var scroller = main.querySelector('.gallery-horizontal-scroll');
      var next = main.querySelector('[data-hook="nav-arrow-next"]');
      if (!scroller || !next) return;

      // The captured HTML only contains the "next" arrow; build its mirror.
      var prev = next.cloneNode(true);
      prev.setAttribute('data-hook', 'nav-arrow-prev');
      prev.setAttribute('aria-label', 'Previous Item');
      prev.classList.add('sh-carousel-prev');
      prev.style.left = next.style.right || '23px';
      prev.style.right = 'auto';
      prev.style.transform = 'scaleX(-1)';
      next.parentElement.appendChild(prev);

      function step(direction) {
        var page = scroller.clientWidth || 1;
        var max = scroller.scrollWidth - page;
        var target = scroller.scrollLeft + direction * page;
        target = Math.max(0, Math.min(max, target));
        if (scroller.scrollTo) scroller.scrollTo({ left: target, behavior: 'smooth' });
        else scroller.scrollLeft = target;
      }

      function update() {
        var max = scroller.scrollWidth - scroller.clientWidth;
        var left = scroller.scrollLeft;
        prev.style.visibility = left <= 2 ? 'hidden' : 'visible';
        next.style.visibility = left >= max - 2 ? 'hidden' : 'visible';
      }

      prev.addEventListener('click', function (e) { e.preventDefault(); step(-1); });
      next.addEventListener('click', function (e) { e.preventDefault(); step(1); });
      scroller.addEventListener('scroll', update);
      window.addEventListener('resize', update);
      update();
    });
  }

  function init() {
    initCarousels();
    var parents = document.querySelectorAll('.pro-gallery-parent-container');
    if (!parents.length) return;
    build();
    Array.prototype.forEach.call(parents, function (parent) {
      var thumbs = parent.querySelectorAll('.thumbnailItem');
      if (!thumbs.length) return;
      var list = [];
      Array.prototype.forEach.call(thumbs, function (thumb) {
        var key = thumb.getAttribute('data-key');
        var media = key ? itemFor(parent, key) : null;
        if (media) list.push(media);
      });
      Array.prototype.forEach.call(thumbs, function (thumb, i) {
        thumb.style.cursor = 'pointer';
        thumb.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          if (list.length) show(list, Math.min(i, list.length - 1));
        });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
