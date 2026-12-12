const pages=[...document.querySelectorAll(".page")];
function showPage(id){pages.forEach(p=>p.classList.toggle("active",p.id===id));document.querySelectorAll("[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===id));document.getElementById("nav").classList.remove("open");window.scrollTo({top:0,behavior:"smooth"});}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.querySelectorAll("[data-target]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.target)));
document.getElementById("admin").addEventListener("click",()=>showPage("panel"));
document.getElementById("menu").addEventListener("click",()=>document.getElementById("nav").classList.toggle("open"));
const picker=document.getElementById("theme");
function setTheme(color){document.documentElement.style.setProperty("--accent",color);picker.value=color;}
const saved=localStorage.getItem("nexora-theme");if(saved)setTheme(saved);
document.getElementById("save-theme").addEventListener("click",()=>{localStorage.setItem("nexora-theme",picker.value);setTheme(picker.value);document.getElementById("theme-status").textContent="Tema guardado en este navegador.";});
picker.addEventListener("input",e=>setTheme(e.target.value));
document.getElementById("chat-form").addEventListener("submit",e=>{e.preventDefault();const input=document.getElementById("chat-input");const value=input.value.trim();if(!value)return;const messages=document.getElementById("messages");const line=document.createElement("p");line.textContent="Tú: "+value;messages.appendChild(line);const reply=document.createElement("p");reply.textContent="Esta es una vista de demostración. La conexión con un modelo de IA real se implementará en una próxima etapa.";messages.appendChild(reply);input.value="";});