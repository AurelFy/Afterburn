"use strict";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Chart, LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip, BarController, BarElement } from 'chart.js';
Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip, BarController, BarElement);

gsap.registerPlugin(ScrollTrigger);


//////// Smooth scroll et header caché au scroll //////
const lenis = new Lenis({
  lerp: 0.1,
  smoothWheel: true
});

lenis.on("scroll", ScrollTrigger.update);

const header = document.querySelector(".menu");

lenis.on("scroll", ({ direction, scroll }) => {
  if (!header
  ) return;

  if (scroll < 50 || direction === -1) {
    header.classList.remove("menu--hidden");
  } else if (direction === 1) {
    header.classList.add("menu--hidden");
  }
});

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);


/// cache/montre le menu ///
const menuBtn = document.querySelector(".menu__burger");
const menu = document.querySelector(".menu__links");
const menuLinks = document.querySelectorAll(".menu__links--el");

menuBtn.addEventListener("click", () => {

  const isHidden = menu.classList.contains("menu__links--hidden");

  menu.classList.toggle("menu__links--hidden");
  menuBtn.classList.toggle("active");

  if (isHidden) {

    document.body.style.overflow = "hidden";

    gsap.set(menuLinks, {
      opacity: 0,
      y: 20
    });

    gsap.to(menuLinks, {
      opacity: 1,
      y: 0,
      duration: 0.5,
      stagger: 0.3,
      delay: 0.3,
      ease: "power2.out"
    });

  } else {

    document.body.style.overflow = "";

  }

});

menuLinks.forEach(link => {
  link.addEventListener("click", () => {
    menu.classList.add("menu__links--hidden");
    menuBtn.classList.remove("active");
    document.body.style.overflow = "";
  });
});

//// animation flou scroll home //////

const flouMax = 10;

function majFlou() {
  const progression = Math.min(window.scrollY / window.innerHeight, 1);
  document.documentElement.style.setProperty("--blur", progression * flouMax);
}

window.addEventListener("scroll", () => requestAnimationFrame(majFlou), { passive: true });
majFlou();

//// animation couleur au scroll sur steps.html /////

const container = document.querySelector('.body__steps');
const steps = gsap.utils.toArray('.step');

const tl = gsap.timeline({
  defaults: { ease: 'none' },
  scrollTrigger: {
    trigger: container,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
  },
});

steps.forEach((step, i) => {
  if (i === 0) return;
  tl.to(container, { backgroundColor: step.dataset.bg, duration: 1 });
});

////// animations index.html /////

const heroItems = document.querySelectorAll('.hero > *');

if (heroItems) {
  gsap.from(heroItems, {
    y: 100,
    opacity: 0,
    duration: 0.8,
    ease: "ease-in-out",
    stagger: 0.1,
  });
}

const introText = document.querySelectorAll('.intro > p'); 

if (introText) {
  gsap.from(introText, {
    x: (i) => (i === 0 ? -100 : 100),
    opacity: 0,
    duration: 0.8,
    ease: "ease-in-out",
    stagger: 0.3,
    scrollTrigger: { 
      trigger: '.intro', 
      start: "top 50%", 

    },
  });
}

const homeContent = document.querySelectorAll('.content__txt'); 

gsap.utils.toArray(homeContent).forEach((block) => {
  gsap.from(block, {
    x: -100,
    opacity: 0,
    duration: 1,
    ease: "power2.out",
    scrollTrigger: {
      trigger: block,
      start: "top 85%",
      toggleActions: "play none none none",
    },
  });
});

//////// Animations steps.html ///////////
const introAnat = document.querySelector(".anat");

if (introAnat) {
  const elements = introAnat.children;

  const tl = gsap.timeline();

  tl.from(elements[1], {
    x: -100,
    opacity: 0,
    duration: 1,
    ease: "power2.out"
  })

    .from(elements[2], {
      x: 100,
      opacity: 0,
      duration: 1,
      ease: "power2.out"
    }, "-=0.6")

    .from(elements[3], {
      y: -50,
      opacity: 0,
      duration: 1,
      ease: "power2.out"
    }, "-=0.6");
}


function initStepAnimations() {
  const sections = gsap.utils.toArray(".lstep");

  sections.forEach((section) => {
    const fromRight = section.classList.contains("lstep2");
    const direction = fromRight ? -1 : 1;

    const targets = section.querySelectorAll(
      ".lstep__title, .lstep__sub, .lstep__text"
    );

    const tl = gsap
      .timeline({ paused: true })
      .fromTo(
        targets,
        { x: direction * 120, autoAlpha: 0 },
        {
          x: 0,
          autoAlpha: 1,
          duration: 1.2,
          ease: "power3.out",
          stagger: 0.3,
        }
      );

    const play = () => tl.timeScale(1).play();
    const hide = () => tl.timeScale(1.5).reverse();

    ScrollTrigger.create({
      trigger: section,
      start: "top 50%",
      end: "bottom 50%",
      onEnter: play,
      onEnterBack: play,
      onLeave: hide,
      onLeaveBack: hide,
    });
  });
}

initStepAnimations();


//// anim visualisation.html ////

const visuTitle = document.querySelector('.title__big');

if (visuTitle) {
  gsap.from('.title__big, .title__text', {
    y: 40,
    opacity: 0,
    duration: 0.8,
    ease: "power3.out",
    stagger: 0.15,
  });

  gsap.from('.visu__map', {
    opacity: 0,
    scale: 0.96,
    duration: 1,
    ease: "power2.out",
    scrollTrigger: {
      trigger: '.visu',
      start: "top 60%",
      toggleActions: "play none none none",
    },
  });

  gsap.from('.visu__selects--field', {
    y: 30,
    opacity: 0,
    duration: 0.6,
    ease: "power2.out",
    stagger: 0.15,
    scrollTrigger: {
      trigger: '.visu__selects',
      start: "top 80%",
      toggleActions: "play none none none",
    },
  });

  gsap.from('.num__title', {
    x: -60,
    opacity: 0,
    duration: 0.8,
    ease: "power2.out",
    scrollTrigger: {
      trigger: '.num__title',
      start: "top 85%",
      toggleActions: "play none none none",
    },
  });

  gsap.from('.num__data--el', {
    y: 40,
    opacity: 0,
    duration: 0.6,
    ease: "power2.out",
    stagger: 0.12,
    scrollTrigger: {
      trigger: '.num__data',
      start: "top 75%",
      toggleActions: "play none none none",
    },
  });

  gsap.from('.num__graph--el', {
    y: 50,
    opacity: 0,
    duration: 0.7,
    ease: "power2.out",
    stagger: 0.3,
    scrollTrigger: {
      trigger: '.num__graph',
      start: "top 75%",
      toggleActions: "play none none none",
    },
  });

  gsap.from('.num__txt--el', {
    y: 40,
    opacity: 0,
    duration: 0.7,
    ease: "power2.out",
    stagger: 0.2,
    scrollTrigger: {
      trigger: '.num__txt',
      start: "top 60%",
      toggleActions: "play none none none",
    },
  });
}


// accordeon facts.html section 4 //

const tabs = document.querySelectorAll('.reason');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {

    const isActive = tab.classList.contains('active');

    tabs.forEach(el => {
      el.classList.remove('active');
    });

    if (!isActive) {
      tab.classList.add('active');

      tab.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }

  });
});

// anim facts.html //


const title = new SplitText(".facts__intro--title", { type: "words" });
const text = new SplitText(".facts__intro--text", { type: "lines" });

gsap.timeline({ defaults: { ease: "power3.out" } })
  .from(title.words, {
    y: 60,
    opacity: 0,
    duration: 0.8,
    stagger: 0.1,
  })
  .from(text.lines, {
    y: 20,
    opacity: 0,
    duration: 0.6,
    stagger: 0.01,
  }, "-=0.4");


function initFactsAnimations() {
  const sections = gsap.utils.toArray(".facts__content");

  sections.forEach((section) => {
    const title = section.querySelector(".facts__content--title");
    const fromRight = title?.classList.contains("facts__content--title-right");
    const direction = fromRight ? 1 : -1;

    const titleTargets = title ? title.children : [];
    const bottomTargets = section.querySelectorAll(
      ".facts__content--graph, .facts__content--landtype, .facts__content--reason, .facts__content--landtext, .facts__content--sub, .facts__content--tab"
    );

    const tl = gsap.timeline({ paused: true });

    if (titleTargets.length) {
      tl.fromTo(
        titleTargets,
        { x: direction * 120, autoAlpha: 0 },
        {
          x: 0,
          autoAlpha: 1,
          duration: 1,
          ease: "power3.out",
          stagger: 0.3,
        },
        0
      );
    }

    if (bottomTargets.length) {
      tl.fromTo(
        bottomTargets,
        { y: 80, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 1.2,
          ease: "power3.out",
          stagger: 0.3,
        },
        0.3
      );
    }

    const play = () => tl.timeScale(1).play();
    const hide = () => tl.timeScale(1.5).reverse();

    ScrollTrigger.create({
      trigger: section,
      start: "top 50%",
      end: "bottom 25%",
      onEnter: play,
      onEnterBack: play,
      onLeave: hide,
      onLeaveBack: hide,
    });
  });
}

initFactsAnimations();


/// facts moments navigation ///
var buttonAll = document.querySelectorAll(".tab__btn");

for (let value of buttonAll) {
  value.addEventListener("click", selectTab);
}
function selectTab(event) {
  let tabAll = document.querySelectorAll(".tab__content");

  for (let value of tabAll) {
    value.classList.add("tab__content--hidden");
  }

  let tabId = event.currentTarget.getAttribute("data-tab");
  let currentTab = document.querySelector("#" + tabId);

  currentTab.classList.remove("tab__content--hidden");

  let activeBtn = document.querySelector(".tab__btn--active");

  activeBtn.classList.remove("tab__btn--active");
  event.currentTarget.classList.add("tab__btn--active");
}

/////// years_stat chargé que quand on en a besoin (facts.html) //////

let yearStatsPromise = null;

function getYearStats() {
  yearStatsPromise ??= fetch('./api/year_stats.php').then((res) => {
    if (!res.ok) throw new Error(`API year_stats ${res.status}`);
    return res.json();
  });
  return yearStatsPromise;
}

/////// Graphique : surface brûlée de 2012 à 2022 //////

const factsGraphEl = document.querySelector('.graph__area');

if (factsGraphEl) {
  const factsCanvas = document.createElement('canvas');
  factsGraphEl.appendChild(factsCanvas);

  getYearStats()
    .then((data) => {
      new Chart(factsCanvas, {
        type: 'line',
        data: {
          labels: data.years.map((y) => y.year),
          datasets: [{
            data: data.years.map((y) => y.burned_area_km2),
            borderColor: '#3DDC7A',
            borderWidth: 4,
            tension: 0,
            pointRadius: 0,
            pointHoverRadius: 5,
            pointBackgroundColor: '#3DDC7A',
            pointBorderColor: '#fafafa',
            pointBorderWidth: 2,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (item) => `${(item.parsed.y / 1e6).toFixed(2)} million km²`,
              },
            },
          },
          layout: { padding: { top: 10, right: 10 } },
          scales: {
            x: {
              grid: { display: false },
              border: { color: 'rgba(255, 255, 255, 0.35)' },
              ticks: {
                color: '#c9c9c4',
                font: { size: 12 },
                maxRotation: 0,
                autoSkip: false,
                callback: function (value) {
                  const year = this.getLabelForValue(value);
                  return [2012, 2017, 2022].includes(Number(year)) ? year : '';
                },
              },
            },
            y: { display: false },
          },
        },
      });
    })
    .catch((err) => console.error('Impossible de charger la surface brûlée :', err));
}


// graph batonnet émission carbon dans le monde par année // 

const carbonGraphEl = document.querySelector('.graph__carbon');

if (carbonGraphEl) {
  const carbonCanvas = document.createElement('canvas');
  carbonGraphEl.appendChild(carbonCanvas);

  getYearStats()
    .then((data) => {
      new Chart(carbonCanvas, {
        type: 'bar',
        data: {
          labels: data.years.map((y) => y.year),
          datasets: [{
            data: data.years.map((y) => y.carbon_mt),
            backgroundColor: 'rgba(61, 220, 122, 0.75)',
            hoverBackgroundColor: 'rgba(61, 220, 122, 1)',
            borderRadius: 3,
            barPercentage: 1,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (item) => `${Math.round(item.parsed.y).toLocaleString('en-US')} Mt of carbon`,
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              border: { color: 'rgba(255, 255, 255, 0.35)' },
              ticks: {
                color: '#c9c9c4',
                font: { size: 12 },
                maxRotation: 0,
                autoSkip: false,
                callback: function (value) {
                  const year = this.getLabelForValue(value);
                  return [2012, 2017, 2022].includes(Number(year)) ? year : '';
                },
              },
            },
            y: {
              beginAtZero: true,
              display: false,
            },
          },
        },
      });
    })
    .catch((err) => console.error('Impossible de charger le carbone émis :', err));
}

// graph feux en fonctions des mois par continent //

const seasonsEl = document.querySelector('.seasons');

if (seasonsEl) {
  const SEASON_MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  fetch('./api/month_country.php')
    .then((res) => {
      if (!res.ok) throw new Error(`API seasons ${res.status}`);
      return res.json();
    })
    .then(({ continents }) => {
      const rows = continents.map((c) => {
        const max = Math.max(...c.months, 1);
        const cells = c.months.map((n, i) => `
          <span class="seasons__cell" style="--i: ${(n / max).toFixed(3)}"
                title="${c.name} · ${SEASON_MONTHS[i]} · ${n.toLocaleString('en-US')} detections per year on average"></span>`
        ).join('');
        return `<div class="seasons__row" tabindex="0" role="button">
                  <span class="seasons__name">${c.name}</span>${cells}
                </div>`;
      }).join('');

      const letters = SEASON_MONTHS.map((m) => `<span class="seasons__month">${m[0]}</span>`).join('');
      seasonsEl.innerHTML = `${rows}<div class="seasons__months"><span></span>${letters}</div>`;

      const rowEls = [...seasonsEl.querySelectorAll('.seasons__row')];
      const activate = (row) => rowEls.forEach((r) => r.classList.toggle('seasons__row--active', r === row));

      rowEls.forEach((row) => {
        row.addEventListener('mouseenter', () => activate(row));
        row.addEventListener('focus', () => activate(row));
        row.addEventListener('click', () => activate(row));
      });

      activate(rowEls[0]);
    })
    .catch((err) => console.error('Impossible de charger les saisons :', err));
}

/////// Carte visualisatio.html //////

const mapContainer = document.querySelector('#map');

if (mapContainer) {
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  const map = L.map('map', {
    preferCanvas: true,
    minZoom: 2,
    maxBounds: [[-85, -180], [85, 180]],
    maxBoundsViscosity: 1,
  }).setView([20, 0], 2);

  const key = import.meta.env.VITE_CARTO_KEY;

  L.tileLayer(`https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png?key=${key}`, {
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    maxZoom: 20,
  }).addTo(map);

  const firesLayer = L.layerGroup().addTo(map);
  let lastRequest = 0;


  async function loadFires(year, month) {
    const res = await fetch(`./api/fires.php?year=${year}&month=${month}`);
    if (!res.ok) throw new Error(`API fires ${res.status}`);
    return res.json();
  }

  async function loadStats(year, month) {
    const res = await fetch(`./api/month_stats.php?year=${year}&month=${month}`);
    if (!res.ok) throw new Error(`API stats ${res.status}`);
    return res.json();
  }

  const detectionsEl = document.querySelector('.el__num--detections');
  const activeDaysEl = document.querySelector('.el__num--active');
  const peakDayEl = document.querySelector('.el__num--peak')



  // graph jour par jour avce le peak en évidence //

  const bydayEl = document.querySelector('.el__graph--byday');

  let bydayCanvas = null;
  let bydayChart = null;

  if (bydayEl) {
    bydayCanvas = document.createElement('canvas');
    bydayEl.appendChild(bydayCanvas);
  }

  function showByDay(s) {
    const counts = Array(s.days_in_month).fill(null);
    s.daily.forEach((d) => { counts[Number(d.date.slice(8, 10)) - 1] = d.n; });

    const labels = counts.map((_, i) => i + 1);
    const peakIndex = s.peak_date ? Number(s.peak_date.slice(8, 10)) - 1 : -1;
    const radius = counts.map((_, i) => (i === peakIndex ? 7 : 0));

    if (bydayChart) {
      bydayChart.data.labels = labels;
      bydayChart.data.datasets[0].data = counts;
      bydayChart.data.datasets[0].pointRadius = radius;
      bydayChart.data.datasets[0].pointHoverRadius = radius.map((r) => r || 4);
      bydayChart.update();
      return;
    }

    bydayChart = new Chart(bydayCanvas, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          data: counts,
          borderColor: '#3DDC7A',
          borderWidth: 4,
          tension: 0.4,
          cubicInterpolationMode: 'monotone',
          borderJoinStyle: 'round',
          borderCapStyle: 'round',
          spanGaps: false,
          pointRadius: radius,
          pointHoverRadius: radius.map((r) => r || 4),
          pointBackgroundColor: '#3DDC7A',
          pointBorderColor: '#fafafa',
          pointBorderWidth: 2,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 400 },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (items) => `Day ${items[0].label}`,
              label: (item) => `${item.parsed.y.toLocaleString('en-US')} detections`,
            },
          },
        },
        layout: { padding: { top: 10, right: 10 } },
        scales: {
          x: {
            display: true,
            grid: { display: false },
            border: { color: 'rgba(255, 255, 255, 0.35)' },
            ticks: {
              color: '#c9c9c4',
              font: { size: 12 },
              maxTicksLimit: 6,
              maxRotation: 0,
            },
          },
          y: {
            display: false,
          },
        },
      },
    });
  }



  // graph comparatif entre un même mois sur plusieurs années, en fonction du mois choisit
  const sameYearsEl = document.querySelector('.el__graph--sameyears');

  let sameYearsCanvas = null;
  let sameYearsChart = null;

  if (sameYearsEl) {
    sameYearsCanvas = document.createElement('canvas');
    sameYearsEl.appendChild(sameYearsCanvas);
  }

  function showSameYears(s) {
    const labels = s.same_month_years.map((y) => y.year);
    const values = s.same_month_years.map((y) => y.n);
    const colors = s.same_month_years.map((y) => y.year === s.year ? 'rgba(111, 220, 125, 1)' : 'rgba(111, 220, 125, 0.5)');

    if (sameYearsChart) {
      sameYearsChart.data.labels = labels;
      sameYearsChart.data.datasets[0].data = values;
      sameYearsChart.data.datasets[0].backgroundColor = colors;
      sameYearsChart.update();
      return;
    }

    sameYearsChart = new Chart(sameYearsCanvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          data: values,
          backgroundColor: colors,
          borderRadius: 3,
          barPercentage: 0.75,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 400 },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (item) => `${item.parsed.y.toLocaleString('en-US')} detections`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            border: { color: 'rgba(255, 255, 255, 0.35)' },
            ticks: { color: '#c9c9c4', font: { size: 12 } },
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(255, 255, 255, 0.08)' },
            border: { display: false },
            ticks: {
              color: '#c9c9c4',
              font: { size: 12 },
              maxTicksLimit: 4,
              callback: (v) => (v >= 1e6 ? `${v / 1e6}M` : v >= 1e3 ? `${v / 1e3}k` : v),
            },
          },
        },
      },
    });
  }



  const countryEl = document.querySelector('.el__graph--country');
  const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });
  const SHORT_NAMES = { CD: 'DRC', CG: 'Congo', US: 'USA', GB: 'UK', RU: 'Russia' };

  function countryName(code) {
    if (SHORT_NAMES[code]) return SHORT_NAMES[code];
    try { return regionNames.of(code) || code; } catch { return code; }
  }

  function showCountries(s) {
    const top = s.top_countries;
    const max = top.length ? top[0].n : 1;

    countryEl.innerHTML = top.map((c) => `
    <span class="el__country-name">${countryName(c.code)}</span>
    <span class="el__country-bar" style="--w: ${(c.n / max) * 100}%"></span>
  `).join('');
  }


  function showStats(s) {
    detectionsEl.textContent = s.detections.toLocaleString('en-US');
    activeDaysEl.textContent = s.active_days;
    peakDayEl.textContent = s.peak_date
      ? new Date(`${s.peak_date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : '-';
    showByDay(s);
    showSameYears(s);
    showCountries(s);
  }

  async function showMonth(year, month) {
    const id = ++lastRequest;
    try {
      const [cells, stats] = await Promise.all([
        loadFires(year, month),
        loadStats(year, month),
      ]);

      if (id !== lastRequest) return;

      showStats(stats);

      firesLayer.clearLayers();
      cells.forEach((c) => {
        L.circleMarker([c.lat, c.lon], {
          radius: Math.min(3 + Math.sqrt(c.n), 20),
          stroke: false,
          fillColor: '#C2410C',
          fillOpacity: 0.55,
        }).addTo(firesLayer);
      });
    } catch (err) {
      console.error('Impossible de charger les données :', err);
    }
  }

  map.scrollWheelZoom.disable();

  /////// sélecteurs années et mois //////

  function initPicker({ years, year, month, onChange }) {
    const yearEl = document.querySelector('#year');
    const monthEl = document.querySelector('#month');
    const boxEl = document.querySelector('.visu__selects--field-month');
    const valueEl = boxEl.querySelector('.value');
    const ticksEl = boxEl.querySelector('.ticks');

    yearEl.innerHTML = years.map((y) => `<option value="${y}">${y}</option>`).join('');
    ticksEl.innerHTML = '<span></span>'.repeat(12);
    yearEl.value = year;
    monthEl.value = month;


    function render() {
      const m = Number(monthEl.value);
      valueEl.textContent = MONTHS[m - 1];
      boxEl.style.setProperty('--p', (m - 1) / 11);
    }

    function notify() {
      onChange(Number(yearEl.value), Number(monthEl.value));
    }

    monthEl.addEventListener('input', render);
    monthEl.addEventListener('change', notify);
    yearEl.addEventListener('change', notify);

    render();
    notify();
  }

  initPicker({
    years: Array.from({ length: 11 }, (_, i) => 2022 - i),
    year: 2022,
    month: 7,
    onChange: showMonth,
  });
}