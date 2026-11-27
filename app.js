(() => {
"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const questions=[
{q:"عدد بعدی در این دنباله چیست؟ ۲، ۴، ۸، ۱۶، ؟",a:["۲۴","۳۰","۳۲","۳۶"],correct:2,why:"هر عدد دو برابر عدد قبلی است؛ ۱۶ × ۲ = ۳۲."},
{q:"اگر همه گل‌ها گیاه باشند و بعضی گیاهان قرمز باشند، کدام نتیجه قطعی است؟",a:["همه گل‌ها قرمزند","بعضی گل‌ها قرمزند","همه گل‌ها گیاه‌اند","هیچ گلی قرمز نیست"],correct:2,why:"تنها گزاره‌ای که مستقیماً در فرض مسئله آمده، گیاه بودن همه گل‌هاست."},
{q:"کدام عدد با بقیه متفاوت است؟",a:["۹","۱۶","۲۵","۴۵"],correct:3,why:"۹، ۱۶ و ۲۵ مربع کامل‌اند؛ ۴۵ مربع کامل نیست."},
{q:"یک ساعت و نیم چند دقیقه است؟",a:["۶۰","۷۵","۹۰","۱۲۰"],correct:2,why:"۶۰ دقیقه + ۳۰ دقیقه = ۹۰ دقیقه."},
{q:"اگر امروز دوشنبه باشد، ۱۰۰ روز دیگر چه روزی است؟",a:["سه‌شنبه","چهارشنبه","پنجشنبه","جمعه"],correct:1,why:"۱۰۰ تقسیم بر ۷ باقیمانده ۲ دارد؛ دو روز بعد از دوشنبه، چهارشنبه است."}
];
const defaults={score:0,played:0,best:0};let stats={...defaults};
try{stats={...defaults,...JSON.parse(localStorage.getItem("sabil-stats")||"{}")}}catch{}
const fa=n=>new Intl.NumberFormat("fa-IR").format(n);
function renderStats(){$("#totalScore").textContent=fa(stats.score);$("#playedCount").textContent=fa(stats.played);$("#bestScore").textContent=fa(stats.best)}
function saveStats(){try{localStorage.setItem("sabil-stats",JSON.stringify(stats))}catch{}renderStats()}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2300)}
renderStats();
$$("[data-filter]").forEach(button=>button.addEventListener("click",()=>{$$("[data-filter]").forEach(b=>b.classList.toggle("selected",b===button));const f=button.dataset.filter;$$(".game-card").forEach(card=>card.classList.toggle("hidden",f!=="all"&&card.dataset.category!==f))}));
const modal=$("#gameModal"),content=$("#gameContent"),progress=$("#progressBar");let index=0,correctCount=0,locked=false;
function openGame(){modal.classList.add("open");modal.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";index=0;correctCount=0;locked=false;progress.style.width="0%";content.innerHTML='<h2 id="modalTitle">نبرد ذهن</h2><p class="modal-intro">پنج سؤال منطقی پیش روی توست. هر پاسخ درست ۲۰ امتیاز دارد.</p><button class="button button-primary modal-start" id="startGame">شروع بازی ←</button>';$("#startGame").addEventListener("click",showQuestion)}
function showQuestion(){locked=false;const item=questions[index];progress.style.width=(index/questions.length*100)+"%";content.innerHTML='<div class="question-count">سؤال '+fa(index+1)+' از '+fa(questions.length)+'</div><h2 class="question-text"></h2><div class="answer-list"></div>';$(".question-text").textContent=item.q;const list=$(".answer-list");item.a.forEach((answer,i)=>{const b=document.createElement("button");b.className="answer-option";b.textContent=fa(i+1)+" . "+answer;b.addEventListener("click",()=>chooseAnswer(i,b));list.append(b)})}
function chooseAnswer(choice,button){if(locked)return;locked=true;const item=questions[index];$$(".answer-option").forEach((b,i)=>{b.disabled=true;if(i===item.correct)b.classList.add("correct")});if(choice===item.correct){correctCount++;button.classList.add("correct")}else button.classList.add("wrong");const explanation=document.createElement("p");explanation.className="result-detail";explanation.textContent=item.why;$(".answer-list").after(explanation);const next=document.createElement("button");next.className="button button-primary modal-start";next.textContent=index===questions.length-1?"دیدن نتیجه":"سؤال بعدی ←";next.addEventListener("click",()=>{index++;if(index<questions.length)showQuestion();else finishGame()});explanation.after(next)}
function finishGame(){const earned=correctCount*20;stats.score+=earned;stats.played++;stats.best=Math.max(stats.best,earned);saveStats();progress.style.width="100%";content.innerHTML='<div class="question-count">نتیجه این دور</div><h2>آفرین، بازی تمام شد!</h2><div class="result-score">'+fa(earned)+' امتیاز</div><p class="result-detail">از '+fa(questions.length)+' سؤال، به '+fa(correctCount)+' سؤال پاسخ درست دادی. '+(correctCount===5?"عملکرد عالی بود؛ همین‌طور ادامه بده.":"هر دور فرصتی برای بهتر شدن است؛ دوباره امتحان کن.")+'</p><button class="button button-primary modal-start" id="again">بازی دوباره ↻</button>';$("#again").addEventListener("click",()=>{index=0;correctCount=0;showQuestion()})}
function closeGame(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");document.body.style.overflow=""}
$$("[data-game]").forEach(b=>b.addEventListener("click",()=>b.dataset.game==="quiz"?openGame():toast("این بازی هنوز در دست توسعه است؛ به‌زودی اضافه می‌شود.")));
$("#closeModal").addEventListener("click",closeGame);modal.addEventListener("click",e=>{if(e.target===modal)closeGame()});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&modal.classList.contains("open"))closeGame()});$("#profileButton").addEventListener("click",()=>toast("نمایه بازیکن در مرحله بعدی توسعه تکمیل می‌شود."));
})();