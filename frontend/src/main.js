"use strict"; 

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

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
var menuBtn = document.querySelector(".menu__burger");
var menu = document.querySelector(".menu__links");
var menuLinks = document.querySelectorAll(".menu__links--el");

if (menuBtn && menu) {
  menuBtn.addEventListener("click", function () {
    menu.classList.toggle("menu__links--hidden");
  });
}

if (menu && menuLinks.length > 0) {
  menuLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      menu.classList.toggle("menu__links--hidden");
    });
  });
}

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



//////// Animations steps.html ///////////
const introAnat = document.querySelector(".anat");

if (introAnat) {
  const elements = introAnat.children;

  const tl = gsap.timeline();

  tl.from(elements[1], {
    x: -100,
    opacity: 0,
    duration: 0.8,
    ease: "power2.out"
  })

  .from(elements[2], {
    x: 100,
    opacity: 0,
    duration: 0.8,
    ease: "power2.out"
  }, "-=0.6")

  .from(elements[3], {
    y: -50,
    opacity: 0,
    duration: 0.8,
    ease: "power2.out"
  }, "-=0.6");
}





/////// Carte visualisatio.html //////

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

// Les données du test ne couvrent que les États-Unis : la carte démarre là
const map = L.map('map', { minZoom: 1 }).setView([39, -98], 4);

const key = import.meta.env.VITE_CARTO_KEY;

L.tileLayer(`https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png?key=${key}`, {
  attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
  maxZoom: 20,
}).addTo(map);

const firesLayer = L.layerGroup().addTo(map); // les cercles du mois affiché
let lastRequest = 0;

async function showMonth(year, month) {
  const id = ++lastRequest;
  try {
    const res = await fetch(`./api/fires.php?year=${year}&month=${month}`);
    if (!res.ok) throw new Error(`API ${res.status}`);
    const cells = await res.json();

    if (id !== lastRequest) return; // une demande plus récente est partie entre-temps

    console.log(`${cells.length} zones reçues pour ${month}/${year}`);

    firesLayer.clearLayers();
    cells.forEach((c) => {
      L.circleMarker([c.lat, c.lon], {
        radius: Math.min(3 + Math.sqrt(c.n), 20), // plus de détections = plus grand
        stroke: false,
        fillColor: '#3DDC7A',
        fillOpacity: 0.55,
      }).addTo(firesLayer);
    });
  } catch (err) {
    console.error('Impossible de charger les feux :', err);
  }
}

map.scrollWheelZoom.disable();

/////// Sélecteurs année / mois //////

function initPicker({ years, year, month, onChange }) {
  const yearEl  = document.querySelector('#year');
  const monthEl = document.querySelector('#month');
  const boxEl   = document.querySelector('.visu__selects--field-month');
  const valueEl = boxEl.querySelector('.value');
  const ticksEl = boxEl.querySelector('.ticks');

  yearEl.innerHTML  = years.map((y) => `<option value="${y}">${y}</option>`).join('');
  ticksEl.innerHTML = '<span></span>'.repeat(12);
  yearEl.value  = year;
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
  years: Array.from({ length: 11 }, (_, i) => 2026 - i), 
  year: 2022,
  month: 7,
  onChange: showMonth,
});