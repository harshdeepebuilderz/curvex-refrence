/* Curex homepage concept: interactions (vanilla JS, no dependencies) */
{
const tick='<svg aria-hidden="true" class="ok" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>';
const cross='<svg aria-hidden="true" class="x" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>';
const row=(t,i)=>`<div class="row">${i}<span>${t}</span></div>`;
const $=id=>document.getElementById(id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const feedbackAnimations = new WeakMap();

const heroVideo = $('clinic-hero-video');

function syncHeroVideo() {
  if (reducedMotion.matches) {
    heroVideo.pause();
    heroVideo.hidden = true;
    return;
  }
  if (!heroVideo.hasAttribute('src')) heroVideo.src = heroVideo.dataset.src;
  heroVideo.play().catch(() => {});
}

heroVideo.addEventListener('playing', () => {
  if (reducedMotion.matches) return;
  heroVideo.hidden = false;
});
heroVideo.addEventListener('error', () => {
  heroVideo.hidden = true;
});
reducedMotion.addEventListener('change', syncHeroVideo);
syncHeroVideo();

function animateFeedback(element, keyframes, duration = 260) {
  if (reducedMotion.matches || !element.animate) return;
  feedbackAnimations.get(element)?.cancel();
  feedbackAnimations.set(element, element.animate(keyframes, {
    duration, easing: 'cubic-bezier(.2,.8,.2,1)'
  }));
}

const valueFeedback = [
  { opacity: .72, transform: 'translateY(4px)' },
  { opacity: 1, transform: 'translateY(0)' }
];

const spotlight = $('cursor-spotlight');
const finePointer = matchMedia('(any-pointer: fine)');
const mousePosition = { x: 0, y: 0 };
const glowPosition = { x: 0, y: 0 };
let spotlightFrame = 0;

function drawSpotlight() {
  const distance = Math.hypot(mousePosition.x - glowPosition.x, mousePosition.y - glowPosition.y);
  const moving = distance > .5;
  const follow = moving ? .28 : 1;
  glowPosition.x += (mousePosition.x - glowPosition.x) * follow;
  glowPosition.y += (mousePosition.y - glowPosition.y) * follow;
  spotlight.style.setProperty('--spot-x', `${glowPosition.x}px`);
  spotlight.style.setProperty('--spot-y', `${glowPosition.y}px`);
  spotlightFrame = moving ? requestAnimationFrame(drawSpotlight) : 0;
}

function hideSpotlight() {
  spotlight.removeAttribute('data-visible');
  cancelAnimationFrame(spotlightFrame);
  spotlightFrame = 0;
}

window.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || !finePointer.matches || reducedMotion.matches) return;
  mousePosition.x = event.clientX;
  mousePosition.y = event.clientY;
  if (!spotlight.hasAttribute('data-visible')) {
    Object.assign(glowPosition, mousePosition);
    spotlight.setAttribute('data-visible', '');
  }
  if (!spotlightFrame) spotlightFrame = requestAnimationFrame(drawSpotlight);
}, { passive: true });
document.documentElement.addEventListener('pointerleave', hideSpotlight);
window.addEventListener('blur', hideSpotlight);
finePointer.addEventListener('change', hideSpotlight);
reducedMotion.addEventListener('change', hideSpotlight);

const growthArrow = document.querySelector('.hero-growth');
const growthLine = growthArrow.querySelector('.growth-line');
const sparkTrail = growthArrow.querySelector('.growth-sparks');
const growthLength = growthLine.getTotalLength();
const sparks = document.createDocumentFragment();
const sparkCount = 108;

for (let index = 0; index < sparkCount; index++) {
  const progress = (index + Math.random()) / sparkCount;
  const point = growthLine.getPointAtLength(growthLength * progress);
  const spark = document.createElementNS(growthArrow.namespaceURI, 'circle');
  spark.classList.add('growth-spark');
  spark.setAttribute('cx', point.x + (Math.random() - .5) * 15);
  spark.setAttribute('cy', point.y + Math.random() * 13 - 3);
  spark.setAttribute('r', .55 + Math.random() * 1.65);
  // Stagger sparks from the base to the tip during the arrow's first 1.5 seconds.
  spark.style.setProperty('--spark-delay', `${90 + 1410 * progress}ms`);
  spark.style.setProperty('--spark-opacity', .25 + Math.random() * .6);
  spark.style.setProperty('--spark-x', `${(Math.random() - .5) * 24}px`);
  spark.style.setProperty('--spark-y', `${7 + Math.random() * 17}px`);
  sparks.append(spark);
}
sparkTrail.append(sparks);

if ('IntersectionObserver' in window) {
  const growthObserver = new IntersectionObserver(([entry]) => {
    growthArrow.toggleAttribute('data-offscreen', !entry.isIntersecting);
  });
  growthObserver.observe(growthArrow);
}

const marquee = document.querySelector('.specialty-strip');
const marqueeTrack = $('strip');
const marqueeToggle = marquee.querySelector('.strip-toggle');
const marqueeCopy = marqueeTrack.firstElementChild.cloneNode(true);
marqueeCopy.classList.add('strip-copy');
marqueeCopy.setAttribute('aria-hidden', 'true');
marqueeTrack.append(marqueeCopy);
marquee.classList.add('marquee-ready');
marqueeToggle.hidden = false;

marqueeToggle.addEventListener('click', () => {
  const paused = marquee.classList.toggle('is-paused');
  marqueeToggle.setAttribute('aria-label', paused ? 'Play specialties marquee' : 'Pause specialties marquee');
});
if ('IntersectionObserver' in window) {
  const marqueeObserver = new IntersectionObserver(([entry]) => {
    marquee.classList.toggle('is-in-view', entry.isIntersecting);
  });
  marqueeObserver.observe(marquee);
} else {
  marquee.classList.add('is-in-view');
}


const engine=[
 ['Found','Patients find you on Google, AI search and Instagram.',['SEO','Ads','Reels'],'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>'],
 ['Convinced','A fast website that answers their questions.',['Website','Content'],'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>'],
 ['Booked','Online booking and replies within minutes.',['Booking','Missed-call text'],'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4"/>'],
 ['Shows up','Automatic reminders and digital intake.',['WhatsApp & SMS','Forms'],'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'],
 ['Comes back','Recalls, reviews and a CRM that tracks it all.',['CRM','Dashboard','Apps'],'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>']
];
$('engineSteps').innerHTML = engine.map(([title, description, , icon], index) => `
  <li class="step" data-reveal="station">
    <span class="step-marker" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
    <div class="step-content">
      <span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24">${icon}</svg></span>
      <div><h3>${title}</h3><p>${description}</p></div>
    </div>
  </li>`).join('');

function animatePatientJourney() {
  if (!('IntersectionObserver' in window)) return;

  const timeline = $('engineSteps');
  const steps = Array.from(timeline.children);
  const travelTime = 440;
  const holdTime = 180;
  let inView = false;
  let timer;
  let current = null;
  let target = null;

  function positionSignal() {
    if (!target) return;
    const marker = target.querySelector('.step-marker').getBoundingClientRect();
    const position = marker.top + marker.height / 2 - timeline.getBoundingClientRect().top;
    timeline.style.setProperty('--journey-position', `${position}px`);
  }

  function reset() {
    clearTimeout(timer);
    current = target = null;
    timeline.classList.remove('flow-ready', 'flow-reset');
    timeline.style.removeProperty('--journey-position');
    for (const step of steps) step.classList.remove('is-current', 'is-visited');
  }

  function advance(index) {
    target = steps[index];
    positionSignal();
    timer = window.setTimeout(() => {
      current?.classList.remove('is-current');
      current = target;
      current.classList.add('is-current', 'is-visited');
      if (index + 1 < steps.length) {
        timer = window.setTimeout(() => advance(index + 1), holdTime);
      } else {
        timer = window.setTimeout(start, 1000);
      }
    }, travelTime);
  }

  function start() {
    reset();
    if (!inView || reducedMotion.matches) return;
    timeline.classList.add('flow-ready', 'flow-reset');
    timer = window.setTimeout(() => {
      timeline.classList.remove('flow-reset');
      advance(0);
    }, 180);
  }

  timeline.style.setProperty('--journey-travel-time', `${travelTime}ms`);
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .2;
    start();
  }, { threshold: .2 }).observe(timeline);
  reducedMotion.addEventListener('change', start);
  if ('ResizeObserver' in window) new ResizeObserver(positionSignal).observe(timeline);
}

animatePatientJourney();

const sp=[
 ['Hair restoration','Patients research for months. Be the clinic they trust when they\'re ready.',['Leads go cold during long research','Price shoppers compare graft counts','Overseas patients lost across time zones'],['Follow-ups that nurture leads for months','Results galleries with consent-safe before-and-afters','Virtual consults and secure photo upload']],
 ['Dental','Fill the chair schedule, not the phone queue.',['No-shows and late cancellations','New-patient calls missed at lunch','Recall lists nobody works'],['Online booking with WhatsApp and SMS reminders','Missed-call text-back in seconds','Automatic recall and review campaigns']],
 ['Med spa','Turn followers into booked treatments.',['Followers who never book','Packages tracked by hand','Ad spend you can\'t trace'],['Reels and ads linked to booking pages','Memberships and packages in your CRM','Cost per booked treatment, on one dashboard']],
 ['Plastic surgery','High-value consults deserve a high-touch journey.',['Enquiries wait days for a reply','Patients need reassurance to commit','Coordinators juggle spreadsheets'],['Instant replies and coordinator alerts','Procedure pages with surgeon video','A pipeline from enquiry to surgery date']],
 ['Fertility','Guide anxious patients gently to their first appointment.',['Sensitive enquiries left waiting','Options and costs hard to follow','Long journeys, many touchpoints'],['Private, compassionate enquiry flows','Clear treatment and cost guides','A patient portal with reminders']],
 ['Physio','Keep patients coming back for every session.',['Drop-off after two visits','Rebooking everyone by phone','Referrals tracked on paper'],['An aftercare app in your brand','One-tap rebooking after each session','Referral tracking from GP to discharge']]
];
const tabs = $('tabs');
const panel = $('panel');
tabs.innerHTML = sp.map((item, index) => `<button type="button" role="tab" class="tab" id="specialty-${index}" aria-controls="panel" data-index="${index}">${item[0]}</button>`).join('');

function selectSpecialty(index) {
  const previous = panel.getAttribute('aria-labelledby');
  if (previous === `specialty-${index}`) return;
  Array.from(tabs.children).forEach((tab, position) => {
    tab.setAttribute('aria-selected', String(position === index));
    tab.tabIndex = position === index ? 0 : -1;
  });
  panel.setAttribute('aria-labelledby', `specialty-${index}`);
  const [name, description, problems, builds] = sp[index];
  panel.innerHTML = `<div class="panel-content">
    <header class="specialty-panel-head">
      <p>${name}</p>
      <h3>${description}</h3>
    </header>
    <div class="specialty-cards">
      <div class="specialty-challenges">
        <h4>Where patients slip away</h4>
        <ul role="list">${problems.map(problem => `<li>${cross}<span>${problem}</span></li>`).join('')}</ul>
      </div>
      <div class="specialty-solutions">
        <h4>What we build</h4>
        <ul role="list">${builds.map(build => `<li>${tick}<span>${build}</span></li>`).join('')}</ul>
      </div>
    </div>
    <div class="specialty-action"><a class="btn btn-p" href="#book">Book a call for ${name.toLowerCase()} clinics <span aria-hidden="true">↗</span></a></div>
  </div>`;
  if (previous) animateFeedback(panel.firstElementChild, valueFeedback, 320);
}

tabs.addEventListener('click', event => {
  const button = event.target.closest('[data-index]');
  if (button) selectSpecialty(Number(button.dataset.index));
});
tabs.addEventListener('keydown', event => {
  const button = event.target.closest('[data-index]');
  if (!button) return;
  const index = Number(button.dataset.index);
  const nextByKey = { ArrowDown: (index + 1) % sp.length, ArrowRight: (index + 1) % sp.length, ArrowUp: (index + sp.length - 1) % sp.length, ArrowLeft: (index + sp.length - 1) % sp.length, Home: 0, End: sp.length - 1 };
  if (!Object.hasOwn(nextByKey, event.key)) return;
  event.preventDefault();
  const next = nextByKey[event.key];
  selectSpecialty(next);
  tabs.children[next].focus();
});
selectSpecialty(0);
const ownershipRows = [
  ['A monthly retainer, forever', 'One fixed price to build'],
  ['They hold your accounts and data', 'Your accounts and data from day one'],
  ['Reports show clicks, not patients', 'A dashboard of booked patients by source'],
  ['Leave, and you start from zero', "Stay because it works, not because you're locked in"],
];
$('rent').innerHTML = ownershipRows.map(([renting]) => row(renting, cross)).join('');
$('ownList').innerHTML = ownershipRows.map(([, owning]) => row(owning, tick)).join('');
const promises = [
  ['Fixed price first', '<path d="M20 13l-7 7-9-9V4h7z"/><circle cx="8" cy="8" r="1"/>'],
  ['You own the code', '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-14-2 16"/>'],
  ['Same-day replies', '<path d="M8 21l-5 1 1-5a8 8 0 1 1 4 4z"/><path d="M12 8v4l3 2"/>'],
  ['BAA available · HIPAA-ready builds', '<path d="M12 22s7-4 7-11V5l-7-3-7 3v6c0 7 7 11 7 11z"/><path d="m9 12 2 2 4-4"/>'],
  ['Healthcare only', '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>'],
];
$('promises').innerHTML = promises.map(([label, icon]) => `<li>
  <span class="promise-icon" aria-hidden="true"><svg viewBox="0 0 24 24">${icon}</svg></span>
  <span>${label}</span>
</li>`).join('');

const moneyFormat = new Intl.NumberFormat('en-GB', {style: 'currency', currency: 'GBP', maximumFractionDigits: 0});
const missedSlider = $('missed');
const patientSlider = $('val');
function updateSlider(slider, displayValue) {
  const portion = (Number(slider.value) - Number(slider.min)) / (Number(slider.max) - Number(slider.min));
  slider.style.setProperty('--range-fill', `${portion * 100}%`);
  slider.setAttribute('aria-valuetext', displayValue);
}

function updateEstimate(animate = false) {
  const enquiries = Number(missedSlider.value);
  const value = Number(patientSlider.value);
  const formattedValue = moneyFormat.format(value);
  const monthly = enquiries * 4.33 * .25 * value;
  $('missedOut').textContent = enquiries;
  $('valOut').textContent = formattedValue;
  updateSlider(missedSlider, String(enquiries));
  updateSlider(patientSlider, formattedValue);
  $('lost').textContent = moneyFormat.format(monthly);
  $('year').textContent = moneyFormat.format(monthly * 12);
  if (animate) {
    animateFeedback($('lost'), valueFeedback, 230);
    animateFeedback($('year'), valueFeedback, 280);
  }
}
const days = [['Mon',7],['Tue',8],['Wed',9],['Thu',10],['Fri',11]];
const sampleTimes = ['10:00', '11:30', '13:00', '14:00', '15:30', '16:30'];
const dayChoices = $('days');
const timeChoices = $('slots');
const sampleSelection = $('sample-selection');

function updateSampleSelection() {
  const dayIndex = [...dayChoices.children].findIndex(button => button.getAttribute('aria-pressed') === 'true');
  const timeIndex = [...timeChoices.children].findIndex(button => button.getAttribute('aria-pressed') === 'true');
  const [weekday, day] = days[dayIndex];
  sampleSelection.textContent = `Selected sample: ${weekday} ${day} Dec · ${sampleTimes[timeIndex]} ${$('tz2').textContent}`;
}
function drawCalendar() {
  dayChoices.innerHTML = days.map(([name, day], index) => `<button type="button" class="pick" aria-pressed="${index === 1}"><small>${name}</small>${day}</button>`).join('');
  timeChoices.innerHTML = sampleTimes.map((time, index) => `<button type="button" class="pick" aria-pressed="${index === 1}">${time}</button>`).join('');
  updateSampleSelection();
}

function selectSample(group, pick) {
  if (!pick || pick.getAttribute('aria-pressed') === 'true') return;
  group.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
  pick.setAttribute('aria-pressed', 'true');
  updateSampleSelection();
  animateFeedback(pick, [{ transform: 'scale(.94)' }, { transform: 'scale(1)' }], 220);
  animateFeedback(sampleSelection, valueFeedback);
  if (group === dayChoices) animateFeedback(timeChoices, valueFeedback, 260);
}

for (const group of [dayChoices, timeChoices]) {
  group.addEventListener('click', event => {
    const pick = event.target.closest('.pick');
    selectSample(group, pick);
  });
}
$('val-min').textContent = moneyFormat.format(Number(patientSlider.min));
$('val-max').textContent = moneyFormat.format(Number(patientSlider.max));
missedSlider.addEventListener('input', () => updateEstimate(true));
patientSlider.addEventListener('input', () => updateEstimate(true));
updateEstimate();
drawCalendar();

const workProjects = $('featured-projects');
const workCount = workProjects.children.length;
if (workCount > 1) {
  const workCarousel = workProjects.closest('.work-carousel');
  const workPosition = workCarousel.querySelector('.work-position');
  let workIndex = 0;
  let workScrollTimer;

  function showWorkPosition(index) {
    workIndex = index;
    const label = `Project ${index + 1} of ${workCount}`;
    if (workPosition.textContent !== label) workPosition.textContent = label;
  }

  workCarousel.setAttribute('data-carousel-ready', '');
  workPosition.hidden = false;
  showWorkPosition(0);

  workCarousel.querySelectorAll('[data-work-step]').forEach(arrow => {
    arrow.disabled = false;
    arrow.addEventListener('click', () => {
      clearTimeout(workScrollTimer);
      const target = workIndex + Number(arrow.dataset.workStep);
      const index = (target + workCount) % workCount;
      showWorkPosition(index);
      workProjects.scrollTo({
        left: index * workProjects.clientWidth,
        behavior: reducedMotion.matches || target !== index ? 'auto' : 'smooth'
      });
    });
  });

  workProjects.addEventListener('scroll', () => {
    clearTimeout(workScrollTimer);
    workScrollTimer = setTimeout(() => {
      const index = Math.round(workProjects.scrollLeft / workProjects.clientWidth);
      if (index >= 0 && index < workCount) showWorkPosition(index);
    }, 120);
  }, { passive: true });
}

const mobileMenu = document.querySelector('.mobile-menu');
mobileMenu.addEventListener('click', event => {
  if (event.target.closest('a')) mobileMenu.open = false;
});
function openSecurityAnswer() {
  if (location.hash === '#security') $('security').open = true;
}
window.addEventListener('hashchange', openSecurityAnswer);
openSecurityAnswer();

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  for (const group of document.querySelectorAll('[data-stagger]')) {
    Array.from(group.children).forEach((child, index) => {
      if (!child.hasAttribute('data-reveal')) child.dataset.reveal = '';
      child.style.setProperty('--reveal-delay', `${Math.min(index * 62, 220)}ms`);
    });
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }
  }, { threshold: .12 });
  document.documentElement.classList.add('reveal-ready');
  for (const target of document.querySelectorAll('[data-reveal]')) observer.observe(target);
}
}
