const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const store = {
  get(key, fallback){try{const value=localStorage.getItem("nexora:"+key);return value===null?fallback:JSON.parse(value)}catch{return fallback}},
  set(key,value){try{localStorage.setItem("nexora:"+key,JSON.stringify(value))}catch{}}
};
const defaults = {
  courses:[
    {title:"Pensamiento computacional",desc:"Aprende a dividir problemas y crear soluciones paso a paso.",tag:"Fundamentos"},
    {title:"Introducción a la programación",desc:"Conoce la lógica, las variables y los primeros pasos del código.",tag:"Tecnología"},
    {title:"Hábitos de estudio",desc:"Organiza tu tiempo y construye una rutina de aprendizaje.",tag:"Desarrollo personal"}
  ],
  resources:[
    {title:"Cómo aprender mejor",desc:"Guía inicial: establece una meta, divide el tema en partes y practica con frecuencia.",tag:"Guía"},
    {title:"Glosario de tecnología",desc:"Un espacio para reunir conceptos de informática y programación.",tag:"Referencia"},
    {title:"Ideas para proyectos",desc:"Anota problemas cotidianos que podrías resolver con tecnología.",tag:"Inspiración"}
  ],
  exercises:[
    {title:"Reto: divide un problema",desc:"Elige una tarea cotidiana y escribe tres pasos pequeños para completarla.",tag:"Pensamiento lógico"},
    {title:"Reto: crea una rutina",desc:"Organiza tres sesiones cortas de estudio para esta semana.",tag:"Organización"},
    {title:"Reto: idea digital",desc:"Piensa en una necesidad de tu comunidad y describe una solución digital.",tag:"Creatividad"}
  ]
};
let courses=store.get("courses",defaults.courses),resources=store.get("resources",defaults.resources);
let exercises=store.get("exercises",defaults.exercises),posts=store.get("posts",[]);
let completed=store.get("completed",[]);
function showPage(id){
  if(id==="tutor"){id="inicio";setTimeout(()=>$("#chat-panel")?.scrollIntoView({behavior:"smooth",block:"start"}),80);}
  const target=$("#"+id);if(!target||target.dataset.disabled==="true")return;
  $$(".page").forEach(page=>page.classList.toggle("active",page.id===id));
  $$("[data-page]").forEach(button=>button.classList.toggle("active",button.dataset.page===id));
  $("#nav").classList.remove("open");$(".sidebar").classList.remove("mobile-open");$("#menu").setAttribute("aria-expanded","false");
  window.scrollTo({top:0,behavior:"smooth"});
}
$$("[data-page]").forEach(button=>button.addEventListener("click",()=>showPage(button.dataset.page)));
$$("[data-target]").forEach(button=>button.addEventListener("click",()=>showPage(button.dataset.target)));
$("#admin").addEventListener("click",()=>showPage("panel"));
$("#menu").addEventListener("click",()=>{const sidebar=$(".sidebar");const open=sidebar.classList.toggle("mobile-open");$("#menu").setAttribute("aria-expanded",String(open))});
$(".brand").addEventListener("click",e=>{e.preventDefault();showPage("inicio")});
function renderCourses(){
  const root=$("#course-list");root.replaceChildren();
  if(!courses.length){root.innerHTML='<div class="empty-state">Todavía no hay cursos. Puedes añadirlos desde Administración → Contenido.</div>';return}
  courses.forEach(course=>{const card=document.createElement("article");card.className="card content-card";card.innerHTML='<span class="tag"></span><h3></h3><p></p>';$(".tag",card).textContent=course.tag||"Curso";$("h3",card).textContent=course.title;$("p",card).textContent=course.desc;root.append(card)});
}
function renderResources(){
  const root=$("#resource-list");root.replaceChildren();
  if(!resources.length){root.innerHTML='<div class="empty-state">Todavía no hay recursos añadidos.</div>';return}
  resources.forEach(resource=>{const card=document.createElement("article");card.className="card content-card";card.innerHTML='<span class="tag"></span><h3></h3><p></p>';$(".tag",card).textContent=resource.tag||"Recurso";$("h3",card).textContent=resource.title;$("p",card).textContent=resource.desc;
    if(/^https:\/\//i.test(resource.desc)){const link=document.createElement("a");link.href=resource.desc;link.target="_blank";link.rel="noopener noreferrer";link.className="card-link";link.textContent="Abrir recurso ↗";card.append(link)}root.append(card)});
}
function renderExercises(){
  const root=$("#exercise-list");root.replaceChildren();
  exercises.forEach((exercise,index)=>{const card=document.createElement("article");card.className="card content-card";const done=completed.includes(index);card.innerHTML='<span class="tag"></span><h3></h3><p></p><button class="secondary"></button>';$(".tag",card).textContent=exercise.tag||"Reto";$("h3",card).textContent=exercise.title;$("p",card).textContent=exercise.desc;const button=$("button",card);button.textContent=done?"✓ Completado":"Marcar como completado";button.addEventListener("click",()=>{completed=done?completed.filter(item=>item!==index):[...completed,index];store.set("completed",completed);renderExercises();renderProgress()});root.append(card)});
}
function renderPosts(){
  const root=$("#post-list");root.replaceChildren();$("#post-count").textContent=posts.length+" publicaciones";
  if(!posts.length){root.innerHTML='<div class="empty-state">Todavía no hay publicaciones. ¡Puedes iniciar la conversación!</div>';return}
  [...posts].reverse().forEach(post=>{const article=document.createElement("article");article.className="post";const name=document.createElement("strong");name.textContent=post.name;const body=document.createElement("p");body.textContent=post.text;const date=document.createElement("time");date.textContent=new Date(post.date).toLocaleString("es-CO",{dateStyle:"medium",timeStyle:"short"});article.append(name,body,date);root.append(article)});
}
function renderProgress(){
  $("#progress-count").textContent=completed.length;
  $("#progress-bar").style.width=Math.min(100,completed.length/Math.max(exercises.length,1)*100)+"%";
  const history=$("#progress-history");
  if(history){
    history.replaceChildren();
    const done=completed.map(index=>exercises[index]).filter(Boolean);
    if(!done.length){history.innerHTML='<div class="empty-state">Aún no has completado retos.</div>'}
    else done.forEach(item=>{const row=document.createElement("div");row.className="post";const title=document.createElement("strong");title.textContent="✓ "+item.title;row.append(title);history.append(row)});
  }
}
function setAccent(color){document.documentElement.style.setProperty("--accent",color);document.documentElement.style.setProperty("--accent-soft",color+"22");$("#theme").value=color}
const savedAccent=store.get("accent","#9b6cff");setAccent(savedAccent);
$("#theme").addEventListener("input",e=>setAccent(e.target.value));
$$("[data-color]").forEach(button=>button.addEventListener("click",()=>setAccent(button.dataset.color)));
$("#save-theme").addEventListener("click",()=>{store.set("accent",$("#theme").value);$("#theme-status").textContent="Apariencia guardada en este navegador."});
$("#save-identity").addEventListener("click",()=>{const title=$("#site-title").value.trim()||"NEXORA";document.title=title+" — Aprende sin límites";$("footer b").textContent=title;$("footer span:nth-child(2)").textContent=$("#site-tagline").value.trim();$("#identity-status").textContent="Identidad actualizada en esta vista."});
$$("[data-tab]").forEach(button=>button.addEventListener("click",()=>{$$("[data-tab]").forEach(tab=>tab.classList.toggle("active",tab===button));$$(".admin-panel").forEach(panel=>panel.classList.toggle("active",panel.id==="tab-"+button.dataset.tab))}));
$("#course-form").addEventListener("submit",e=>{e.preventDefault();courses.push({title:$("#course-title").value.trim(),desc:$("#course-desc").value.trim(),tag:"Nuevo curso"});store.set("courses",courses);renderCourses();e.target.reset();alert("Curso añadido a esta versión local.")});
$("#resource-form").addEventListener("submit",e=>{e.preventDefault();resources.push({title:$("#resource-title").value.trim(),desc:$("#resource-desc").value.trim(),tag:"Nuevo recurso"});store.set("resources",resources);renderResources();e.target.reset();alert("Recurso añadido a esta versión local.")});
function applyNotice(text){const notice=$("#notice");notice.textContent=text;notice.hidden=!text}
applyNotice(store.get("notice",""));
$("#notice-form").addEventListener("submit",e=>{e.preventDefault();const value=$("#notice-text").value.trim();store.set("notice",value);applyNotice(value);alert("Aviso guardado en este navegador.")});
$("#clear-notice").addEventListener("click",()=>{store.set("notice","");$("#notice-text").value="";applyNotice("")});
$("#allow-posts").checked=store.get("allowPosts",true);
$$("[data-module]").forEach(input=>{const visible=store.get("module:"+input.dataset.module,true);input.checked=visible;applyModule(input.dataset.module,visible);input.addEventListener("change",()=>applyModule(input.dataset.module,input.checked))});
function applyModule(id,visible){const nav=$('[data-page="'+id+'"]');const section=$("#"+id);if(nav)nav.hidden=!visible;if(section)section.dataset.disabled=String(!visible);$$('[data-target="'+id+'"]').forEach(button=>button.hidden=!visible)}
$("#save-permissions").addEventListener("click",()=>{$$("[data-module]").forEach(input=>store.set("module:"+input.dataset.module,input.checked));store.set("allowPosts",$("#allow-posts").checked);$("#post-form").hidden=!$("#allow-posts").checked;$("#permission-status").textContent="Controles guardados en este navegador."});
$("#post-form").addEventListener("submit",e=>{e.preventDefault();if(!store.get("allowPosts",true))return;const name=$("#post-name").value.trim(),text=$("#post-text").value.trim();if(!name||!text)return;posts.push({name,text,date:new Date().toISOString()});store.set("posts",posts);renderPosts();e.target.reset()});
if(!store.get("allowPosts",true))$("#post-form").hidden=true;
const AI_MEMORY_KEY="aiConversation";
const aiHistory=store.get(AI_MEMORY_KEY,[]);
function saveAiHistory(){
  store.set(AI_MEMORY_KEY,aiHistory.slice(-12));
}
function restoreAiHistory(){
  $("#messages").replaceChildren();
  if(!aiHistory.length){
    addChatBubble("assistant","¡Hola! Soy NEXORA AI. Puedo recordar el contexto de esta conversación en este navegador. ¿Qué te gustaría aprender hoy?");
    return;
  }
  aiHistory.forEach(item=>{
    const text=Array.isArray(item.parts)?item.parts.map(part=>typeof part.text==="string"?part.text:"").join("\\n"):"";
    if(text.trim())addChatBubble(item.role==="user"?"user":"assistant",text);
  });
}
function addChatBubble(role,text){
  const bubble=document.createElement("div");
  bubble.className="bubble "+(role==="user"?"user":"assistant");
  bubble.textContent=text;
  $("#messages").append(bubble);
  $("#messages").scrollTop=$("#messages").scrollHeight;
  return bubble;
}
function setAiBusy(busy){
  $("#send-chat").disabled=busy;
  $("#chat-input").disabled=busy;
  $("#send-chat").textContent=busy?"Pensando…":"Enviar ↗";
  $("#ai-status").textContent=busy?"Pensando":"En línea";
}
let aiMode="normal";
const modeDescriptions={
  normal:"Pregunta libremente y aprende a tu ritmo.",
  profesor:"Tu tutor organizará una clase con explicación, ejemplos y un pequeño resumen.",
  examen:"Practica con preguntas una por una; responde y recibirás corrección y puntuación orientativa."
};
$("[data-ai-jump]").forEach(button=>button.addEventListener("click",()=>{aiMode=button.dataset.aiJump;$("[data-ai-mode=\""+aiMode+"\"]")?.click();$("#chat-panel").scrollIntoView({behavior:"smooth",block:"start"});}));
$("[data-ai-mode]") && $("[data-ai-mode]").forEach(button=>button.addEventListener("click",()=>{
  aiMode=button.dataset.aiMode;
  $("[data-ai-mode]").forEach(item=>{
    const active=item.dataset.aiMode===aiMode;
    item.classList.toggle("active",active);
    item.setAttribute("aria-pressed",String(active));
  });
  $("#mode-description").textContent=modeDescriptions[aiMode];
}));
$("#new-chat").addEventListener("click",()=>{
  aiHistory.length=0;
  saveAiHistory();
  $("#messages").replaceChildren();
  addChatBubble("assistant","¡Empezamos de nuevo! Soy NEXORA AI. Cuéntame qué tema quieres aprender y lo exploramos paso a paso.");
  $("#chat-error").hidden=true;
  $("#chat-input").focus();
});
$("#chat-form").addEventListener("submit",async e=>{
  e.preventDefault();
  const input=$("#chat-input"),value=input.value.trim();
  if(!value||$("#send-chat").disabled)return;
  $("#chat-error").hidden=true;
  addChatBubble("user",value);
  aiHistory.push({role:"user",parts:[{text:value}]});
  saveAiHistory();
  input.value="";
  setAiBusy(true);
  const thinking=addChatBubble("assistant","Estoy preparando tu respuesta…");
  try{
    const response=await fetch("/.netlify/functions/chat",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({messages:aiHistory.slice(-12),mode:aiMode})
    });
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error||"No pude conectar con NEXORA AI. Inténtalo de nuevo.");
    if(!data.reply)throw new Error("La IA no devolvió una respuesta. Inténtalo otra vez.");
    thinking.textContent=data.reply;
    aiHistory.push({role:"model",parts:[{text:data.reply}]});
    while(aiHistory.length>12)aiHistory.shift();
    saveAiHistory();
    $("#ai-status").textContent="En línea";
  }catch(error){
    thinking.remove();
    aiHistory.pop();
    saveAiHistory();
    const message=error.message||"Ocurrió un error al conectar.";
    $("#chat-error").textContent=message;
    $("#chat-error").hidden=false;
    $("#ai-status").textContent="Conexión pendiente";
  }finally{
    setAiBusy(false);
    input.focus();
  }
});
$("#ai-status").textContent="Conexión pendiente";
restoreAiHistory();
renderCourses();renderResources();renderExercises();renderPosts();renderProgress();
