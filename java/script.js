
var crsr = document.querySelector("#cursor");
var blur = document.querySelector("#cursor-blur");

document.addEventListener("mousemove", function (dets) {
  crsr.style.left = dets.x + "px";
  crsr.style.top = dets.y + "px";
  blur.style.left = dets.x - 250 + "px";
  blur.style.top = dets.y - 250 + "px";
});

var navLinks = document.querySelectorAll("#nav a:not(.skip), #f2 a");
navLinks.forEach(function (elem) {
  elem.addEventListener("mouseenter", function () {
    crsr.style.scale = 3;
    crsr.style.border = "1px solid #fff";
    crsr.style.backgroundColor = "transparent";
  });
  elem.addEventListener("mouseleave", function () {
    crsr.style.scale = 1;
    crsr.style.border = "0px solid #d8986e";
    crsr.style.backgroundColor = "#d8986e";
  });

  // Handle smooth scrolling for internal links
  elem.addEventListener("click", function (e) {
    const href = elem.getAttribute("href");
    if (href.startsWith("#") && typeof ScrollToPlugin !== "undefined") {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        gsap.to(window, {
          scrollTo: { y: target, offsetY: document.querySelector("#nav").offsetHeight },
          duration: 1,
          ease: "power2.out"
        });
      }
    }
    // External links (e.g., LinkedIn) will follow href normally
  });
});

// Ensure GSAP animations are applied only if GSAP and ScrollTrigger are loaded
if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
  gsap.to("#nav", {
    backgroundColor: "#000",
    duration: 0.5,
    height: "110px",
    scrollTrigger: {
      trigger: "#nav",
      scroller: "body",
      start: "top -10%",
      end: "top -11%",
      scrub: 1,
    },
  });

  gsap.to("#main", {
    backgroundColor: "rgba(0, 0, 0, 1)", // Ensure video darkens fully
    scrollTrigger: {
      trigger: "#main",
      scroller: "body",
      start: "top -25%",
      end: "top -70%",
      scrub: 2,
    },
  });

  gsap.from("#about-us img,#about-us-in", {
    y: 90,
    opacity: 0,
    duration: 1,
    scrollTrigger: {
      trigger: "#about-us",
      scroller: "body",
      start: "top 70%",
      end: "top 65%",
      scrub: 1,
    },
  });

  gsap.from(".card", {
    scale: 0.8,
    duration: 1,
    stagger: 0.1,
    scrollTrigger: {
      trigger: ".card",
      scroller: "body",
      start: "top 70%",
      end: "top 65%",
      scrub: 1,
    },
  });

  gsap.from("#page4 h2", {
    y: 50,
    scrollTrigger: {
      trigger: "#page4 h2",
      scroller: "body",
      start: "top 75%",
      end: "top 70%",
      scrub: 3,
    },
  });
} else {
  // Fallback if GSAP fails to load
  console.warn("GSAP or ScrollTrigger not loaded, applying fallback styles");
  document.querySelector("#nav").style.backgroundColor = "#000";
  document.querySelector("#main").style.backgroundColor = "rgba(0, 0, 0, 1)";
}

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  var bg = document.querySelector("video");
  bg.removeAttribute("autoplay");
  bg.pause();
}
