'use strict';

///////////////////////////////////////
// Modal window

const modal = document.querySelector('.modal');
const overlay = document.querySelector('.overlay');
const btnCloseModal = document.querySelector('.btn--close-modal');
const btnsOpenModal = document.querySelectorAll('.btn--show-modal');
const btnScrollTo = document.querySelector('.btn--scroll-to');
const section1 = document.querySelector('#section--1');
const allButtons = document.getElementsByTagName('button')
const header = document.querySelector('.header');
const allSelections = document.querySelectorAll('.section');
const tabsContainer = document.querySelector('.operations__tab-container');
const tabs = document.querySelectorAll('.operations__tab'); //returns nodelist
const tabsContent = document.querySelectorAll('.operations__content');
const nav = document.querySelector('.nav');
const allSections = document.querySelectorAll('.section');


const openModal = function (e) {
  e.preventDefault();

  modal.classList.remove('hidden');
  overlay.classList.remove('hidden');
};

const closeModal = function () {
  modal.classList.add('hidden');
  overlay.classList.add('hidden');
};

// for (let i = 0; i < btnsOpenModal.length; i++)
//   btnsOpenModal[i].addEventListener('click', openModal);
btnsOpenModal.forEach(modal => modal.addEventListener('click', openModal))

btnCloseModal.addEventListener('click', closeModal);
overlay.addEventListener('click', closeModal);

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
    closeModal();
  }
});


// LearnMore-Scroll

btnScrollTo.addEventListener('click',function(e){
  // const s1coords = section1.getBoundingClientRect();
  // console.log(s1coords);
  // console.log(e.target.getBoundingClientRect());
  // //.getBoundingClientRect relative to view point
  // console.log('Current scroll (X/Y)',window.pageXOffset,pageYOffset);

  // console.log('height/width of viewport',document.documentElement.clientHeight,document.documentElement.clientWidth);

  //Scrolling
  // window.scrollTo(s1coords.left+window.pageXOffset, s1coords.top + window.pageYOffset)

  // window.scrollTo({
  //   left: s1coords.left+window.pageXOffset,
  //   top: s1coords.top + window.pageYOffset,
  //   behavior: 'smooth',
  // });

  //more modern-way (supports modern-browsers)
  section1.scrollIntoView({behavior:'smooth'});

});

//page-navigation

// document.querySelectorAll('.nav__link').forEach(function(el){
//   el.addEventListener('click', function(e){
//     e.preventDefault();
//     const id = this.getAttribute('href');
//     console.log(id);//id selector
//     document.querySelector(id).scrollIntoView({behavior:'smooth'})
//   });
// });

//event delegation

//1. add event listener to common parent element
//2. determine what element originated the event (event.target)
//2. matching strategy to focus on the elements we want

document.querySelector('.nav__links').addEventListener('click', function(e){
  //console.log(e.target);
  e.preventDefault();

  //matching strategy
  if(e.target.classList.contains('nav__link')){
    //console.log('LINK');
    const id = e.target.getAttribute('href');
    //console.log(id);
    document.querySelector(id).scrollIntoView({behavior:'smooth'});
  }
});

//Tabbed Components

//event delegation (selecting parent element)
tabsContainer.addEventListener('click',function(e){
  //e.preventDefault();
  //closest parent with this class name
  const clicked = e.target.closest('.operations__tab'); //returns null when no matching parent el

  //Guard clause 
  if(!clicked) return;

  //removing active classlist (for both the tabs & tabsContent)
  tabs.forEach(el => el.classList.remove('operations__tab--active'));
  tabsContent.forEach(el => el.classList.remove('operations__content--active'));

  //adding active tab
  clicked.classList.add('operations__tab--active');

  //adding active content on the clicked tab
  document.querySelector(`.operations__content--${clicked.dataset.tab}`).classList.add('operations__content--active');
});

//menu  fade  animation
const  handleHover  = function(e){

  //console.log( this, e.currentTarget);// by default this === e.currentTarget
    if(e.target.classList.contains('nav__link')){
    const link = e.target;
    const siblings = link.closest('.nav').querySelectorAll('.nav__link');
    const logo = link.closest('.nav').querySelector('img');

    siblings.forEach(el => {
      if (el !==  link) el.style.opacity = this;
    });
    logo.style.opacity = this;
  };
};

//passing "arguments" into hander function
nav.addEventListener('mouseover', handleHover.bind(0.5));
nav.addEventListener('mouseout', handleHover.bind(1));

//STICKY navigation effect

// const initialCords = section1.getBoundingClientRect()
// window.addEventListener('scroll',function(){
//   console.log(window.scrollY);

//   if (window.scrollY > initialCords.top) nav.classList.add('sticky');
//   else nav.classList.remove('sticky');
// });

//Sticky  navigation : Intersection Observer API
// const obsCallback =  function(entries, observer){
//   entries.forEach(entry => {
//     console.log(entry);
//   });
// };

// const obsOptions = {
//   root: null,
//   threshold:[0, 1, 0.2]
// };

// const observer = new IntersectionObserver(obsCallback, obsOptions);
// observer.observe(section1);

const navHeight =  nav.getBoundingClientRect().height;
//console.log(navHeight);

const stickyNav = function(entries){
  const [entry] = entries;
  //console.log(entry);

  if(!entry.isIntersecting) nav.classList.add('sticky');
  else nav.classList.remove('sticky')
};

const headerObserver = new IntersectionObserver(stickyNav,{
  root:null,
  threshold:0,
  rootMargin: `-${navHeight}px`,
});
headerObserver.observe(header);

//Revealing Elements on scroll

const revealSection = function(entries, observer){
  const [entry] = entries;
  //console.log(entry); 

  //Guard claus
  if (!entry.isIntersecting) return;
  entry.target.classList.remove('section--hidden');

  observer.unobserve(entry.target);

};

const sectionObserver = new IntersectionObserver(revealSection, {
  root:null,
  threshold: 0.15,
});

// section observing
allSections.forEach(function(section){
  sectionObserver.observe(section);
  //section.classList.add('section--hidden') //hidding all sections
});

//Lazy loading images
const imgTargets = document.querySelectorAll('img[data-src]');

const loadImg = function(entries, observer){
  const [entry] = entries;
  //console.log(entry);

  //Guard Clause
  if (!entry.isIntersecting) return;

  //replace src with data-src
  entry.target.src = entry.target.dataset.src;
  entry.target.addEventListener('load',function(){
    // we remove blur once the data-src imag if fully loaded
    entry.target.classList.remove('lazy-img');
  });

  observer.unobserve(entry.target);
};

const imgObserver = new IntersectionObserver(loadImg,{
  root:null,
  threshold:0,
  rootMargin: '200px',
});

imgTargets.forEach(img => imgObserver.observe(img));

//SLIDER testimonial
const slider = function () {

const slides = document.querySelectorAll('.slide');
const btnLeft = document.querySelector('.slider__btn--left');
const btnRight = document.querySelector('.slider__btn--right');
const dotContainer = document.querySelector('.dots');


//hold state of current slide
let curSlide = 0;
const maxSlide = slides.length;

//Functions
const createDots = function(){
  slides.forEach(function(_,i){
    dotContainer.insertAdjacentHTML('beforeend',
    `<button class="dots__dot" data-slide="${i}"></button>`);
  });
};

const activateDot = function(slide){
  document.querySelectorAll('.dots__dot').forEach(dot => dot.classList.remove('dots__dot--active'));
  document.querySelector(`.dots__dot[data-slide="${slide}"]`).classList.add('dots__dot--active');
};

const goToSlide =  function(slide){
  slides.forEach((s, i) => s.style.transform = `translateX(${100 * (i - slide)}%)`);
};

//NEXT slide
const nextSlide = function(){
  //checking for the last slide
  if(curSlide=== maxSlide - 1) curSlide = 0;
  else curSlide += 1;

  goToSlide(curSlide);
  activateDot(curSlide);
};

//PREV slide
const prevSlide = function(){
  if(curSlide === 0) curSlide = maxSlide-1;
  else curSlide -=1;

  goToSlide(curSlide);
  activateDot(curSlide);
};

//initialization
const init = function(){
createDots();
activateDot(curSlide);
goToSlide(curSlide);

};
init();

//EventHandlers
btnRight.addEventListener('click',nextSlide);
btnLeft.addEventListener('click',prevSlide)
document.addEventListener('keydown',function(e){
  console.log(e);
  if(e.key=== 'ArrowLeft') prevSlide();
  e.key === 'ArrowRight' && nextSlide();
});

dotContainer.addEventListener('click', function(e){
  if(e.target.classList.contains('dots__dot')){
    const {slide} = e.target.dataset
    goToSlide(slide);
    activateDot(slide);
  }
});
}();

const now = new Date();
//console.log(now.getFullYear());
document.querySelector('.footer__copyright').insertAdjacentText('afterbegin',now.getFullYear());






///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////// EXPERIMENTING
//create and insert elements
//.insertAdjacentHTML

/*
//its not yet in the DOM
const message = document.createElement('div');
message.classList.add('cookie-message');
message.textContent = 'We use cookies for functionality and analytics.';
message.innerHTML = 'We use cookies for functionality and analytics. <button class="btn btn--close--cookie">Got it!</button>';

//appending to header (live elemnt of the DOM )
// header.prepend(message);
header.append(message);
// header.append(message.cloneNode(true));

//SIBLING
// header.before(message); sibling
// header.after(message);

//DELETE elements
document.querySelector('.btn--close--cookie').addEventListener('click',()=> {
  message.remove();
  //message.parentElement.removeChild(message); //pre-remove method
})

//SPECIAL elements that don't need a selector

console.log(document.documentElement);
console.log(document.head);
console.log(document.body);

console.log(allSelections);

document.getElementById('section--1');
console.log(allButtons);

console.log(document.getElementsByClassName('btn'));

// STYLES
message.style.backgroundColor = '#37383d';
message.style.width = '120$';

console.log(message.style.color); //prints nothing
console.log(message.style.backgroundColor);// we set it so exists

console.log(getComputedStyle(message).color);
console.log(getComputedStyle(message).height);

message.style.height = Number.parseFloat(getComputedStyle(message).height, 10 ) + 30 +'px';

document.documentElement.style.setProperty('--color-primary','orangered');

//ATRIBUTES eg (src, alt, class) 
const logo = document.querySelector('.nav__logo');
console.log(logo.alt,logo.src, logo.className);

//non-standard attribute (created a custom attribute to an element)
console.log(logo.designer); //undefined
console.log(logo.getAttribute('designer'));

//setting attributes
logo.alt ='Beautiful minimalist logo';
logo.setAttribute('company','Bankist');

console.log(logo.getAttribute('src'));//relative link
console.log(logo.src); //absolute link

const link = document.querySelector('.nav__link--btn');
console.log(link.href);
console.log(link.getAttribute('href'));

//special attributes data (has to start with data)
console.log(logo.data.set.versionNumber);
// version-number (has to be in camelCase where we have the -)

//classes
logo.classList.add('j','c');
logo.classList.remove('j','c');
logo.classList.toggle('c');
logo.classList.contains('c');//not includes like in arrays

//dont use 
logo.className = 'jonas'


//any thing that happens in a web app generates an event

const h1 = document.querySelector('h1');

const alertH1 = function(e){
  e.preventDefault();
  alert("you're in")// alerts once
  ///removing it 
  //h1.removeEventListener('mouseenter', alertH1);
};

//removing it using timer
// h1.addEventListener('mouseenter',alertH1);
// setTimeout(() => h1.removeEventListener('mouseenter', alertH1),3000 );

//classic
// h1.onmouseenter = function(e){
//   e.preventDefault();
//   alert("you're in");
// };


//event capturing && bubbling

//rgb(255,255,255);
const randomInt = (min, max) => Math.floor(Math.random()* (max-min +1)+min);
const randomColor = () => `rgb(${randomInt(0,255)},${randomInt(0,255)},${randomInt(0,255)})`;
console.log(randomColor((0,255)));

document.querySelector('.nav__link').addEventListener('click', function(e){
  console.log('LINK', e.target,e.currentTarget);
  this.style.backgroundColor = randomColor();
  //e.stopPropagation()
});
document.querySelector('.nav__links').addEventListener('click', function(e){
  console.log('CONTAINER', e.target,e.currentTarget);
  this.style.backgroundColor = randomColor();
  //e.stopPropagation()

});
document.querySelector('.nav').addEventListener('click', function(e){
  console.log('NAV', e.target,e.currentTarget);
  console.log(e.currentTarget === this);
  this.style.backgroundColor = randomColor();

  //Stoping propergation not a good idea
  //e.stopPropagation()

})


const eventPropagation = document.querySelectorAll('.nav__item')
console.log(eventPropagation);

eventPropagation.addEventListener('click',(e) =>{
  e.preventDefault();
  
})

//DOM TRAVERSING

const h1 = document.querySelector('h1');


//Going downwards : selecting child elements
console.log(h1.querySelectorAll('.highlight'));
console.log(h1.childNodes);
console.log(h1.children); //live collection, return elements
h1.firstElementChild.style.color = "white";
h1.lastElementChild.style.color = "orangered";


//Going upwards : selecting parent elements
console.log(h1.parentNode);
console.log(h1.parentElement);
h1.closest('.header').style.background = 'var(--gradient-secondary)'; //delegation
h1.closest('h1').style.background = 'var(--gradient-primary)';

//Going sideways : siblings
console.log(h1.previousElementSibling);
console.log(h1.nextElementSibling);

console.log(h1.previousSibling);
console.log(h1.nextSibling);

//getting all the children from parent
console.log(h1.parentElement.children); //live collection
[...h1.parentElement.children].forEach(function(el){
  if (el !== h1) el.style.transform  = 'scale(0.5)';
});

//DOM lifecycle
document.addEventListener('DOMContentLoaded', function(e){
  console.log('HTML PARSED AND DOM TREE BUILD', e);
});

document.addEventListener('load', function(e){
  console.log('PAGE FULLY LOADED', e);
});

document.addEventListener('beforeunload', function(e){
  //e.preventDefault()
  console.log(e);
  e.returnValue = 'message';
});

*/

//footer smooth scrolling
document.querySelector('.footer__nav').addEventListener('click', function(e){
  e.preventDefault();

  if(e.target.classList.contains('footer__link')){
    const id = e.target.getAttribute('href');
    document.querySelector(id).scrollIntoView({behavior:'smooth'});
  }
});
