'use strict';
const labels={empty:'Available',wip:'Drawing',process:'In progress',final:'Awaiting approval'};
async function loadQueue(){
 const summary=document.getElementById('summary');
 const list=document.getElementById('slots');
 try{
  const response=await fetch('../queue.json',{cache:'no-store'});
  if(!response.ok)throw Error('Request failed');
  const {slots}=await response.json();
  if(!Array.isArray(slots)||slots.length!==5||slots.some(s=>!s||!Object.hasOwn(labels,s.status)))throw Error('Unknown statuses');
  const available=slots.filter(s=>s.status==='empty').length;
  if(available) summary.textContent=available+' of '+slots.length+' slots available. Please confirm timing when you inquire.';
  else summary.textContent='All commission slots are currently booked.';
  list.replaceChildren(...slots.map(({status},i)=>{
   const li=document.createElement('li'), position=document.createElement('span'), label=document.createElement('strong');
   position.textContent='Slot '+String(i+1).padStart(2,'0'); label.className=status;
   label.textContent=labels[status]; li.append(position,label);return li;
  }));
 }catch{
  summary.textContent='The commission queue is unavailable right now. Please ask before booking.';
 }
}
loadQueue();

function revealPortfolio(){
 if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const observer=new IntersectionObserver((entries)=>{
  for(const {isIntersecting,target} of entries) if(isIntersecting){
   target.classList.add('reveal-in');observer.unobserve(target);
  }
 },{threshold:.17});
 for(const node of document.querySelectorAll('.art figure, .panel'))observer.observe(node);
}
revealPortfolio();
