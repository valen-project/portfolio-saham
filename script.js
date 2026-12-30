/* Rafi Pratama — Portofolio Saham
   Menu mobile, indikator navbar, scrollspy, progress scroll,
   animasi reveal, counter angka, spotlight kartu, parallax,
   tooltip grafik interaktif, dan sorotan sektor. */
(function () {
  "use strict";

  var reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mobileQuery = window.matchMedia("(max-width: 900px)");
  var finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

  var sidebar = document.getElementById("sidebar");
  var toggle = document.getElementById("menuToggle");
  var closeBtn = document.getElementById("sidebarClose");
  var overlay = document.getElementById("overlay");
  var navIndicator = document.getElementById("navIndicator");
  var mobileSection = document.getElementById("mobileSection");
  var sidebarProgress = document.getElementById("sidebarProgress");
  var mobileProgress = document.getElementById("mobileProgress");

  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll(".nav-link[href^='#']")
  );
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      try {
        return id ? document.querySelector(id) : null;
      } catch (e) {
        return null;
      }
    });

  /* ---------- Mobile drawer ---------- */

  function syncSidebarState(open) {
    if (!sidebar) return;

    if (mobileQuery.matches) {
      sidebar.inert = !open;
      if (open) {
        sidebar.removeAttribute("aria-hidden");
      } else {
        sidebar.setAttribute("aria-hidden", "true");
      }
    } else {
      sidebar.inert = false;
      sidebar.removeAttribute("aria-hidden");
    }
  }

  function setMenu(open, options) {
    if (!sidebar || !toggle || !overlay) return;

    options = options || {};
    sidebar.classList.toggle("open", open);
    overlay.classList.toggle("show", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    document.body.classList.toggle("menu-open", open);
    syncSidebarState(open);

    if (open) {
      var focusTarget = closeBtn || sidebar.querySelector(".nav-link");
      if (focusTarget) {
        window.setTimeout(function () {
          focusTarget.focus();
        }, 40);
      }
    } else if (options.focusToggle !== false) {
      toggle.focus();
    }
  }

  if (toggle && overlay && sidebar) {
    if (mobileQuery.matches) {
      sidebar.inert = true;
      sidebar.setAttribute("aria-hidden", "true");
    }

    toggle.addEventListener("click", function () {
      setMenu(!sidebar.classList.contains("open"));
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        setMenu(false);
      });
    }

    overlay.addEventListener("click", function () {
      setMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && sidebar.classList.contains("open")) {
        setMenu(false);
      }
    });

    mobileQuery.addEventListener("change", function (event) {
      if (!event.matches) {
        setMenu(false, { focusToggle: false });
      } else {
        syncSidebarState(false);
      }
      positionIndicator(getActiveLink(), false);
    });

    document.querySelectorAll('.sidebar a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function () {
        if (mobileQuery.matches) {
          setMenu(false, { focusToggle: false });
        }
      });
    });
  }

  /* ---------- Sliding nav indicator & scrollspy ---------- */

  function getActiveLink() {
    for (var i = 0; i < navLinks.length; i++) {
      if (navLinks[i].classList.contains("active")) return navLinks[i];
    }
    return navLinks[0] || null;
  }

  function positionIndicator(activeLink, animate) {
    if (!navIndicator || !activeLink) return;

    if (animate === false) {
      navIndicator.style.transition = "none";
    }

    navIndicator.style.height = activeLink.offsetHeight + "px";
    navIndicator.style.transform = "translateY(" + activeLink.offsetTop + "px)";
    navIndicator.classList.add("ready");

    if (animate === false) {
      /* Flush layout before re-enabling transition */
      void navIndicator.offsetHeight;
      navIndicator.style.transition = "";
    }
  }

  var currentActiveLink = null;

  function setActiveLink(activeLink) {
    if (!activeLink || activeLink === currentActiveLink) return;
    currentActiveLink = activeLink;

    navLinks.forEach(function (link) {
      var active = link === activeLink;
      link.classList.toggle("active", active);
      if (active) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    positionIndicator(activeLink, true);

    if (mobileSection) {
      var labelEl = activeLink.querySelector(".nav-text");
      mobileSection.textContent = labelEl ? labelEl.textContent : activeLink.textContent.trim();
    }
  }

  function detectActiveSection() {
    if (!sections.length) return;

    var scrollY = window.scrollY || window.pageYOffset;
    var docHeight = document.documentElement.scrollHeight;
    var viewHeight = window.innerHeight;

    /* Jika sudah di paling bawah, aktifkan item terakhir */
    if (scrollY + viewHeight >= docHeight - 24) {
      setActiveLink(navLinks[navLinks.length - 1]);
      return;
    }

    /* Jika masih di paling atas, aktifkan Beranda */
    if (scrollY < 80) {
      setActiveLink(navLinks[0]);
      return;
    }

    var marker = scrollY + viewHeight * 0.34;
    var chosen = 0;

    for (var i = 0; i < sections.length; i++) {
      var section = sections[i];
      if (!section) continue;
      if (section.offsetTop <= marker) {
        chosen = i;
      }
    }

    setActiveLink(navLinks[chosen]);
  }

  /* Inisialisasi link aktif berdasarkan hash */
  var initialLink = null;
  if (window.location.hash && window.location.hash.length > 1) {
    for (var i = 0; i < navLinks.length; i++) {
      if (navLinks[i].getAttribute("href") === window.location.hash) {
        initialLink = navLinks[i];
        break;
      }
    }
  }
  setActiveLink(initialLink || navLinks[0]);
  positionIndicator(currentActiveLink, false);

  /* Reposition indicator saat font selesai dimuat atau ukuran berubah */
  window.addEventListener("resize", function () {
    positionIndicator(currentActiveLink, false);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      positionIndicator(currentActiveLink, false);
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      setActiveLink(link);
    });
  });

  /* ---------- Scroll progress & parallax ---------- */

  var parallaxItems = Array.prototype.slice.call(
    document.querySelectorAll("[data-parallax]")
  );
  var scrollTicking = false;

  function updateScrollEffects() {
    scrollTicking = false;

    var scrollY = window.scrollY || window.pageYOffset;
    var maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    var ratio = Math.min(Math.max(scrollY / maxScroll, 0), 1);

    if (sidebarProgress) {
      sidebarProgress.style.transform = "scaleY(" + ratio.toFixed(4) + ")";
    }
    if (mobileProgress) {
      mobileProgress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }

    if (!reduceMotionQuery.matches && parallaxItems.length && window.innerWidth > 640) {
      parallaxItems.forEach(function (el) {
        var speed = parseFloat(el.getAttribute("data-parallax")) || 0;
        var offset = Math.max(Math.min(scrollY * speed, 36), -36);
        el.style.transform = "translate3d(0, " + offset.toFixed(2) + "px, 0)";
      });
    }

    detectActiveSection();
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollEffects);
      }
    },
    { passive: true }
  );

  updateScrollEffects();

  /* ---------- Reveal animations ---------- */

  var revealEls = document.querySelectorAll(".reveal, .reveal-scale");

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Number counters ---------- */

  function animateCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (isNaN(target)) return;

    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var prefix = el.getAttribute("data-prefix") || "";
    var suffix = el.getAttribute("data-suffix") || "";
    var formatter = new Intl.NumberFormat("id-ID", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
    var finalText = prefix + formatter.format(target) + suffix;

    if (reduceMotionQuery.matches) {
      el.textContent = finalText;
      return;
    }

    var duration = 1450;
    var start = null;

    function step(now) {
      if (start === null) start = now;
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = prefix + formatter.format(target * eased) + suffix;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = finalText;
      }
    }

    window.requestAnimationFrame(step);
  }

  var counters = document.querySelectorAll("[data-count]");

  if (counters.length) {
    if ("IntersectionObserver" in window) {
      var counterObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );

      counters.forEach(function (el) {
        counterObserver.observe(el);
      });
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* ---------- Pointer spotlight on cards ---------- */

  if (finePointerQuery.matches && !reduceMotionQuery.matches) {
    var spotlightCards = document.querySelectorAll(
      ".portfolio-card, .analysis-card, .fact-card, .contact"
    );

    spotlightCards.forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        var x = event.clientX - rect.left;
        var y = event.clientY - rect.top;
        card.style.setProperty("--mx", x.toFixed(1) + "px");
        card.style.setProperty("--my", y.toFixed(1) + "px");
      });
    });
  }

  /* ---------- Interactive chart tooltips ---------- */

  function bindChartTooltip(svgSelector, opts) {
    var svg = document.querySelector(svgSelector);
    if (!svg) return;

    var wrap = svg.parentElement;
    var tooltip = document.getElementById(opts.tooltipId);
    var crosshair = document.getElementById(opts.crosshairId);
    var dots = opts.dotIds.map(function (id) {
      return document.getElementById(id);
    });
    if (!wrap || !tooltip || !crosshair) return;

    function getNearestIndex(clientX) {
      var rect = svg.getBoundingClientRect();
      var svgX = ((clientX - rect.left) / rect.width) * opts.viewBoxW;
      var bestIdx = 0;
      var bestDist = Infinity;

      for (var i = 0; i < opts.points.length; i++) {
        var d = Math.abs(opts.points[i].x - svgX);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      return bestIdx;
    }

    function showAt(idx) {
      var pt = opts.points[idx];
      var rect = svg.getBoundingClientRect();
      var wrapRect = wrap.getBoundingClientRect();
      var pxX = (pt.x / opts.viewBoxW) * rect.width + (rect.left - wrapRect.left);
      var minY = pt.y;

      crosshair.setAttribute("x1", pt.x);
      crosshair.setAttribute("x2", pt.x);
      crosshair.classList.add("show");

      dots.forEach(function (dot, sIdx) {
        if (!dot) return;
        var yVal = opts.series[sIdx][idx];
        dot.setAttribute("cx", pt.x);
        dot.setAttribute("cy", yVal);
        dot.classList.add("show");
        if (yVal < minY) minY = yVal;
      });

      var pxY = (minY / opts.viewBoxH) * rect.height + (rect.top - wrapRect.top);
      var clampedX = Math.max(66, Math.min(wrapRect.width - 66, pxX));

      tooltip.innerHTML = opts.renderHTML(idx);
      tooltip.style.left = clampedX + "px";
      tooltip.style.top = Math.max(46, pxY) + "px";
      tooltip.classList.add("show");
    }

    function hide() {
      crosshair.classList.remove("show");
      dots.forEach(function (dot) {
        if (dot) dot.classList.remove("show");
      });
      tooltip.classList.remove("show");
    }

    svg.addEventListener("pointermove", function (event) {
      showAt(getNearestIndex(event.clientX));
    });
    svg.addEventListener("pointerleave", hide);
    svg.addEventListener("pointercancel", hide);
  }

  /* Hero chart data (matches SVG polyline) */
  var heroY = [190, 174, 180, 150, 160, 122, 134, 98, 108, 62];
  var heroX = [0, 60, 120, 180, 240, 300, 360, 420, 480, 560];
  var heroLabels = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Agu", "Sep", "Nov", "Des"];
  var heroValues = [31.7, 32.8, 32.4, 34.3, 33.7, 36.1, 35.4, 37.5, 36.9, 39.5];
  var heroFormat = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });

  bindChartTooltip(".chart-svg", {
    viewBoxW: 560,
    viewBoxH: 240,
    tooltipId: "heroTooltip",
    crosshairId: "heroCrosshair",
    dotIds: ["heroHoverDot"],
    points: heroX.map(function (x, i) {
      return { x: x, y: heroY[i] };
    }),
    series: [heroY],
    renderHTML: function (idx) {
      var val = heroValues[idx];
      var pct = ((val - 31.7) / 31.7) * 100;
      return (
        "<strong>" + heroLabels[idx] + " 2026</strong>" +
        '<span class="tt-port">Rp ' + heroFormat.format(val) + " jt</span>" +
        ' <span class="up">(' + (pct >= 0 ? "+" : "") + heroFormat.format(pct) + "%)</span>"
      );
    }
  });

  /* Compare chart data (matches SVG polylines) */
  var cmpX = [0, 90, 180, 270, 360, 450, 540, 630, 720, 800];
  var cmpPortY = [240, 226, 232, 198, 206, 168, 182, 138, 152, 96];
  var cmpIdxY = [244, 240, 224, 220, 210, 206, 196, 190, 186, 176];
  var cmpLabels = ["Okt", "Nov", "Des", "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul"];
  var cmpPortPct = [0, 2.4, 1.4, 7.2, 5.8, 12.3, 9.9, 17.4, 15.0, 24.6];
  var cmpIdxPct = [0, 0.7, 3.4, 4.1, 5.8, 6.5, 8.2, 9.2, 9.9, 11.6];

  bindChartTooltip(".compare-svg", {
    viewBoxW: 800,
    viewBoxH: 300,
    tooltipId: "compareTooltip",
    crosshairId: "compareCrosshair",
    dotIds: ["compareHoverPort", "compareHoverIndex"],
    points: cmpX.map(function (x, i) {
      return { x: x, y: cmpPortY[i] };
    }),
    series: [cmpPortY, cmpIdxY],
    renderHTML: function (idx) {
      return (
        "<strong>" + cmpLabels[idx] + "</strong>" +
        '<div class="tt-row"><span class="tt-port">Portofolio</span><b>+' +
        heroFormat.format(cmpPortPct[idx]) + "%</b></div>" +
        '<div class="tt-row"><span class="tt-idx">IHSG</span><b>+' +
        heroFormat.format(cmpIdxPct[idx]) + "%</b></div>"
      );
    }
  });

  /* ---------- Allocation -> table sector cross-highlight ---------- */

  var tbody = document.querySelector("#portofolio tbody");
  var tableRows = tbody ? Array.prototype.slice.call(tbody.querySelectorAll("tr[data-sector]")) : [];
  var allocRows = Array.prototype.slice.call(
    document.querySelectorAll(".alloc-row[data-sector-filter]")
  );

  function setSectorHighlight(sector) {
    if (!tbody || !tableRows.length) return;

    if (!sector) {
      tbody.classList.remove("has-sector-filter");
      tableRows.forEach(function (row) {
        row.classList.remove("is-highlighted");
      });
      return;
    }

    tbody.classList.add("has-sector-filter");
    tableRows.forEach(function (row) {
      row.classList.toggle("is-highlighted", row.getAttribute("data-sector") === sector);
    });
  }

  allocRows.forEach(function (item) {
    var sector = item.getAttribute("data-sector-filter");
    item.setAttribute("tabindex", "0");

    item.addEventListener("pointerenter", function () {
      setSectorHighlight(sector);
    });
    item.addEventListener("pointerleave", function () {
      setSectorHighlight(null);
    });
    item.addEventListener("focus", function () {
      setSectorHighlight(sector);
    });
    item.addEventListener("blur", function () {
      setSectorHighlight(null);
    });
  });
})();
