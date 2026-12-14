document.querySelectorAll(".wordmark path").forEach(p=>p.setAttribute("pathLength","1"));
const header=document.querySelector('header'), progress=document.querySelector('progress');
let last=scrollY;
function scrollState(){
  header.classList.toggle('is-hidden', scrollY>200 && scrollY>last);
  progress.value=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
  last=scrollY;
}
addEventListener('scroll',scrollState,{passive:true});
scrollState();
const loadArt=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries) if(isIntersecting){
    for(const id of target.dataset.art.split(' ').filter(Boolean)){
      const image=document.getElementById(id);
      if(image.dataset.src) {image.setAttribute('href',image.dataset.src);delete image.dataset.src}
    }
    loadArt.unobserve(target)
  }
},{rootMargin:'1200px 0px'});
document.querySelectorAll('[data-art]').forEach(el=>loadArt.observe(el));
const reveal=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries) if(isIntersecting){
    target.classList.add('shown');reveal.unobserve(target)
  }
},{rootMargin:'0px 0px -6%'});
document.querySelectorAll('.rise,.trace,.mask,.letter,.photo,.wordmark').forEach(el=>reveal.observe(el));
