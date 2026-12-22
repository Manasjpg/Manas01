const SIGNS=[
["Aries","♈︎","Mar 21 – Apr 19","Momentum is on your side early in the week. Start the thing you have been rehearsing, and leave the argument you don’t need to win."],
["Taurus","♉︎","Apr 20 – May 20","Slow down and look at what you already have. A small, steady choice about money or home pays off more than a big gesture."],
["Gemini","♊︎","May 21 – Jun 20","Conversations carry the week. Say the plain version of what you mean, and follow up on the message you left unanswered."],
["Cancer","♋︎","Jun 21 – Jul 22","Your feelings are loud, and they are useful. Protect an evening for rest, and let one person see how you really are."],
["Leo","♌︎","Jul 23 – Aug 22","You are easy to notice this week. Use that to back someone else’s idea as well as your own."],
["Virgo","♍︎","Aug 23 – Sep 22","Details come into focus. Fix one nagging thing completely instead of five things halfway."],
["Libra","♎︎","Sep 23 – Oct 22","A decision you have been weighing is ready. Choose the option you can explain without apologizing."],
["Scorpio","♏︎","Oct 23 – Nov 21","Something hidden comes to the surface. Ask the direct question and listen to the whole answer."],
["Sagittarius","♐︎","Nov 22 – Dec 21","You want room to move. Plan a short trip or a new subject to study, and keep one commitment you made."],
["Capricorn","♑︎","Dec 22 – Jan 19","Your effort is noticed by the right person. Say what you want next, and give a date."],
["Aquarius","♒︎","Jan 20 – Feb 18","An unusual idea finds support. Share it with one trusted person before you share it with many."],
["Pisces","♓︎","Feb 19 – Mar 20","Your intuition is sharp, but check the facts. Make time for something creative with no goal attached."]
];
const CARDS=[
["0","The Fool","☆","A fresh start. Step forward before you feel fully ready."],
["I","The Magician","✦","You have the tools. Decide what to make with them."],
["II","The High Priestess","☾","Wait and listen. The answer is quieter than you expect."],
["III","The Empress","❀","Care and abundance. Feed what you want to grow."],
["VI","The Lovers","♡","A choice about values, in love or in work. Choose what is true."],
["X","Wheel of Fortune","☸","A cycle turns. Adapt, and don’t cling to the old position."],
["VIII","Strength","∞","Patience beats force. Be gentle and firm together."],
["XVII","The Star","✶","Hope returns. Rest, then take one small step toward it."],
["XVIII","The Moon","☽","Things are not clear yet. Move slowly and trust what you can verify."],
["XIX","The Sun","☉","Clarity and warmth. Say yes to what is plainly good."]
];
const $=id=>document.getElementById(id);
const box=$("signs");
SIGNS.forEach((s,i)=>{
  const l=document.createElement("label");l.className="sign";
  l.innerHTML=`<input type="radio" name="sign" value="${i}" ${i===0?"checked":""}><span><b aria-hidden="true">${s[1]}</b><small>${s[0]}</small></span>`;
  box.appendChild(l);
});
function show(i){
  const s=SIGNS[i];
  $("readName").textContent=s[0];$("readDates").textContent=s[2];$("readText").textContent=s[3];
}
box.addEventListener("change",e=>{show(+e.target.value);resetCard();});
show(0);

const card=$("card"),again=$("again");
function resetCard(){card.classList.remove("flipped");again.hidden=true;$("cMeaning").textContent="Tap the card to turn it over.";}
function draw(){
  if(card.classList.contains("flipped")){return;}
  const c=CARDS[Math.floor(Math.random()*CARDS.length)];
  $("cNum").textContent=c[0];$("cName").textContent=c[1];$("cGlyph").textContent=c[2];
  $("cMeaning").textContent=c[1]+": "+c[3];
  card.classList.add("flipped");again.hidden=false;
  card.setAttribute("aria-label","Your card: "+c[1]);
}
card.addEventListener("click",draw);
again.addEventListener("click",()=>{
  card.classList.remove("flipped");card.setAttribute("aria-label","Draw a tarot card");
  setTimeout(draw,500);
});

document.querySelectorAll("[data-svc]").forEach(b=>b.addEventListener("click",()=>{
  $("svc").value=b.dataset.svc;
  $("book").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});
  setTimeout(()=>document.querySelector("[name=name]").focus({preventScroll:true}),400);
}));

$("bookForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const f=e.target,m=$("formMsg");
  const missing=["name","email","dob","place"].filter(n=>!f[n].value.trim());
  if(missing.length||!/^\S+@\S+\.\S+$/.test(f.email.value)){
    m.className="err";
    m.textContent=missing.length?"Please fill in your name, email, birth date and birthplace.":"Enter a valid email address, such as name@example.com.";
    (missing.length?f[missing[0]]:f.email).focus();return;
  }
  const btn=f.querySelector("[type=submit]");
  btn.disabled=true;m.className="";m.textContent="Sending your request…";
  try{
    const res=await fetch("/api/bookings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:f.name.value,email:f.email.value,dob:f.dob.value,tob:f.tob.value,place:f.place.value,svc:f.svc.value,q:f.q.value,website:f.website.value})});
    const data=await res.json().catch(()=>({}));
    if(!res.ok)throw new Error(data.error||"Something went wrong. Please try again.");
    m.textContent="Thank you, "+f.name.value.trim().split(" ")[0]+". Your request for a "+f.svc.value.toLowerCase()+" is received. We will email you with available times.";
    f.reset();
  }catch(err){
    m.className="err";m.textContent=err.message;
  }finally{btn.disabled=false;}
});

// WhatsApp button: the number comes from the Supabase `settings` table via /api/config.
fetch("/api/config").then(r=>r.ok?r.json():null).then(d=>{
  const n=d&&String(d.whatsapp||"").replace(/\D/g,"");
  if(!n)return;
  const a=$("wa");
  a.href="https://wa.me/"+n+"?text="+encodeURIComponent("Hello Ommera, I have a question.");
  a.hidden=false;
}).catch(()=>{});

