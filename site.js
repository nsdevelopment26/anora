/* ANORA AGENCY · animations du site (21/12/2026). Aucune dépendance. */
(function () {
  "use strict";
  var D = document, W = window, root = D.documentElement;
  var calme = W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var large = W.matchMedia("(min-width: 901px)");

  /* 1. intro : une fois par visite */
  var intro = D.querySelector(".intro");
  function lancer() { root.classList.add("go"); }
  var vu = false;
  try { vu = sessionStorage.getItem("anora-intro") === "1"; sessionStorage.setItem("anora-intro", "1"); } catch (e) {}
  if (!intro || calme || vu) { if (intro) intro.remove(); lancer(); }
  else {
    setTimeout(function () { intro.classList.add("out"); setTimeout(lancer, 250); }, 1850);
    setTimeout(function () { intro.remove(); }, 3000);
  }

  /* 2. révélations */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -12% 0px" });
  D.querySelectorAll("[data-r]").forEach(function (el) { io.observe(el); });

  /* 3. compteur */
  var big = D.querySelector("[data-count]");
  if (big) {
    var cible = +big.getAttribute("data-count"), out = big.querySelector("span");
    var fmt = function (n) { return n.toLocaleString("en-US"); };
    if (calme) out.textContent = fmt(cible);
    else new IntersectionObserver(function (es, o) {
      if (!es[0].isIntersecting) return; o.disconnect();
      var t0 = performance.now(), dur = 2200;
      (function f(t) {
        var p = Math.min(1, (t - t0) / dur), k = 1 - Math.pow(1 - p, 4);
        out.textContent = fmt(Math.round(cible * k));
        if (p < 1) requestAnimationFrame(f);
      })(t0);
    }, { threshold: .5 }).observe(big);
  }

  /* 4. capture qui s'incline sous le doigt ou la souris */
  var card = D.querySelector(".proof__card");
  if (card && !calme) {
    card.parentNode.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = "rotateY(" + (x * 14).toFixed(2) + "deg) rotateX(" + (-y * 12).toFixed(2) + "deg)";
    });
    card.parentNode.addEventListener("pointerleave", function () { card.style.transform = "rotateY(-6deg) rotateX(4deg)"; });
    card.style.transform = "rotateY(-6deg) rotateX(4deg)";
  }

  /* 5. adresse qui s'écrit seule */
  var typ = D.querySelector("[data-type]");
  if (typ) {
    var noms = typ.getAttribute("data-type").split(","), i = 0, j = 0, sens = 1;
    if (calme) typ.textContent = noms[0];
    else (function pas() {
      var n = noms[i];
      j += sens; typ.textContent = n.slice(0, j);
      var att = 90;
      if (sens > 0 && j === n.length) { sens = -1; att = 1600; }
      else if (sens < 0 && j === 0) { sens = 1; i = (i + 1) % noms.length; att = 300; }
      else if (sens < 0) att = 45;
      setTimeout(pas, att);
    })();
  }

  /* 6. tout ce qui suit le défilement, dans une seule boucle */
  var nav = D.querySelector(".nav"), bar = D.querySelector(".progress"), sticky = D.querySelector(".sticky");
  var hero = D.querySelector(".hero"), apply = D.querySelector("#apply"), foot = D.querySelector(".foot");
  var para = [].slice.call(D.querySelectorAll("[data-para]"));
  var covers = D.querySelector(".covers"), track = D.querySelector(".track");
  var steps = D.querySelector(".steps"), fill = D.querySelector(".steps__fill"), stepEls = [].slice.call(D.querySelectorAll(".step"));
  var blobs = [].slice.call(D.querySelectorAll(".hero .blob"));
  var dernier = 0, travel = 0;

  function mesurer() {
    if (!covers || !track) return;
    if (large.matches && !calme) {
      travel = Math.max(0, track.scrollWidth - W.innerWidth + 40);
      covers.style.setProperty("--travel", travel + "px");
    } else { travel = 0; covers.style.removeProperty("--travel"); track.style.transform = ""; }
  }

  function frame() {
    var y = W.scrollY, vh = W.innerHeight, h = root.scrollHeight - vh;
    if (bar) bar.style.transform = "scaleX(" + (h > 0 ? y / h : 0).toFixed(4) + ")";
    if (nav) {
      nav.classList.toggle("solid", y > 30);
      nav.classList.toggle("hide", y > 500 && y > dernier + 4);
      if (y < dernier - 4) nav.classList.remove("hide");
    }
    dernier = y;
    if (sticky) {
      var hb = hero.getBoundingClientRect().bottom, ab = apply.getBoundingClientRect(), fb = foot.getBoundingClientRect().top;
      sticky.classList.toggle("show", hb < 0 && !(ab.top < vh && ab.bottom > 0) && fb > vh);
    }
    if (calme) return;
    para.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = (r.top + r.height / 2 - vh / 2) / vh, k = +el.getAttribute("data-para") || 1;
      el.style.transform = "translate3d(0," + (p * -60 * k).toFixed(1) + "px,0) scale(1.15)";
    });
    if (travel && covers) {
      var r = covers.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (covers.offsetHeight - vh)));
      track.style.transform = "translate3d(" + (-p * travel).toFixed(1) + "px,0,0)";
    }
    if (steps) {
      var s = steps.getBoundingClientRect(), q = Math.min(1, Math.max(0, (vh * .6 - s.top) / s.height));
      fill.style.transform = "scaleY(" + q.toFixed(3) + ")";
      stepEls.forEach(function (st) { st.classList.toggle("lit", st.getBoundingClientRect().top < vh * .6); });
    }
  }
  var raf = 0;
  function demander() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; frame(); }); }
  W.addEventListener("scroll", demander, { passive: true });
  W.addEventListener("resize", function () { mesurer(); demander(); });
  W.addEventListener("load", function () { mesurer(); demander(); });
  mesurer(); frame();

  /* 7. halos qui suivent la souris (ordinateur) */
  if (!calme && blobs.length && W.matchMedia("(pointer: fine)").matches) {
    W.addEventListener("pointermove", function (e) {
      var x = e.clientX / W.innerWidth - .5, y = e.clientY / W.innerHeight - .5;
      blobs[0].style.transform = "translate3d(" + (x * 80) + "px," + (y * 60) + "px,0)";
      if (blobs[1]) blobs[1].style.transform = "translate3d(" + (x * -90) + "px," + (y * -70) + "px,0)";
    }, { passive: true });
  }
})();
