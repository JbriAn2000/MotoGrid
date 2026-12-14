const MOTORCYCLES = [
  { id:"xtz125", brand:"Yamaha", model:"XTZ 125", type:"Dual Sport", engine:"125cc", price:82000, daily:980, roi:"14.3%", progress:68, featured:true, image:"https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=85", description:"A lightweight dual-sport engineered for both urban streets and off-road escapes. Virtual reward model optimized for consistent demo performance." },
  { id:"crf150l", brand:"Honda", model:"CRF150L", type:"Dual Sport", engine:"149cc", price:98000, daily:1180, roi:"14.5%", progress:74, featured:true, image:"https://images.unsplash.com/photo-1558981359-219d6364c9c8?auto=format&fit=crop&w=900&q=85", description:"Trail-ready agility with an approachable engine and premium riding feel. A balanced virtual asset for the growing demo garage." },
  { id:"crf300l", brand:"Honda", model:"CRF300L", type:"Dual Sport", engine:"286cc", price:178000, daily:1890, roi:"12.7%", progress:82, image:"https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=85", description:"A versatile machine combining trail capability with long-range comfort and responsive road manners." },
  { id:"wr155r", brand:"Yamaha", model:"WR155R", type:"Dual Sport", engine:"155cc", price:112000, daily:1320, roi:"14.1%", progress:76, image:"https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=900&q=85", description:"Purpose-built for technical terrain, with a lively engine and high-mounted riding position." },
  { id:"klx150", brand:"Kawasaki", model:"KLX150", type:"Dual Sport", engine:"144cc", price:105000, daily:1260, roi:"14.4%", progress:71, image:"https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=900&q=85", description:"Compact, dependable and ready for dirt roads. A strong virtual rider favorite with consistent demo yields." },
  { id:"r15", brand:"Yamaha", model:"R15", type:"Sport", engine:"155cc", price:125000, daily:1450, roi:"13.9%", progress:79, image:"https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=900&q=85", description:"Track-inspired styling, sharp aerodynamics and a rev-happy engine for spirited virtual performance." },
  { id:"click160", brand:"Honda", model:"Click 160", type:"Scooter", engine:"157cc", price:92000, daily:1050, roi:"13.7%", progress:66, image:"https://images.unsplash.com/photo-1599819811279-d5ad9cccf838?auto=format&fit=crop&w=900&q=85", description:"Premium urban mobility with efficient performance and modern convenience for everyday city rides." },
  { id:"mt15", brand:"Yamaha", model:"MT-15", type:"Sport", engine:"155cc", price:135000, daily:1580, roi:"14.0%", progress:73, image:"https://images.unsplash.com/photo-1580310614729-ccd69652491d?auto=format&fit=crop&w=900&q=85", description:"A hyper-naked road machine with aggressive proportions and an energetic engine character." }
];

const DEFAULT_ACTIVATED = ["xtz125","crf150l","crf300l","wr155r","klx150"];
const peso = value => "₱" + Number(value).toLocaleString("en-PH", {minimumFractionDigits:2, maximumFractionDigits:2});

let state = loadState();
let earningsChart;
let modalBikeId = null;
let authMode = "login";
let databaseCatalog = [];

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem("motoGridDemo"));
    if (saved && Array.isArray(saved.activated) && Array.isArray(saved.activities)) return saved;
  } catch (_) {}
  return {
    activated: [...DEFAULT_ACTIVATED],
    activities: [
      { type:"reward", title:"Daily riding reward", detail:"XTZ 125 · Virtual earnings", date:"Today, 09:42 AM", status:"Completed", amount:980 },
      { type:"activation", title:"Motorcycle activated", detail:"KLX150 added to garage", date:"Yesterday, 4:18 PM", status:"Completed", amount:-105000 },
      { type:"reward", title:"Daily riding reward", detail:"Garage-wide virtual reward", date:"Yesterday, 09:30 AM", status:"Completed", amount:2450 },
      { type:"activation", title:"Motorcycle activated", detail:"WR155R added to garage", date:"Dec 12, 2026", status:"Completed", amount:-112000 },
      { type:"reward", title:"Daily riding reward", detail:"Honda CRF150L · Virtual earnings", date:"Dec 12, 2026", status:"Completed", amount:1180 }
    ]
  };
}

function saveState() {
  localStorage.setItem("motoGridDemo", JSON.stringify(state));
  updateGarageCount();
}

function init() {
  if (window.lucide) lucide.createIcons();
  renderMarketplace();
  renderGarage();
  renderActivities();
  updateGarageCount();
  animateCounters();
  initChart();
  bindEvents();
  syncCatalogFromDatabase();
}

async function syncCatalogFromDatabase() {
  try {
    const response = await fetch("api.php?action=catalog");
    if (!response.ok) return;
    const result = await response.json();
    if (!Array.isArray(result.items) || !result.items.length) return;
    databaseCatalog = result.items;
  } catch (_) {}
}

function bindEvents() {
  const welcome = document.getElementById("welcomeScreen");
  document.getElementById("enterSystem").addEventListener("click", () => {
    welcome.classList.add("leaving");
    setTimeout(() => welcome.remove(), 700);
  });
  document.getElementById("exploreGarage").addEventListener("click", () => {
    welcome.classList.add("leaving");
    setTimeout(() => { welcome.remove(); navigate("marketplace"); }, 700);
  });
  document.querySelectorAll("[data-nav]").forEach(el => el.addEventListener("click", () => navigate(el.dataset.nav)));
  document.getElementById("heroStarted").addEventListener("click", () => navigate("marketplace"));
  document.getElementById("menuButton").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
  document.getElementById("notifyButton").addEventListener("click", () => showToast("No new alerts — simulation mode active"));
  document.getElementById("bikeSearch").addEventListener("input", renderMarketplace);
  document.getElementById("bikeFilter").addEventListener("change", renderMarketplace);
  document.getElementById("chartRange").addEventListener("change", e => initChart(Number(e.target.value)));
  document.getElementById("modalClose").addEventListener("click", closeModal);
  document.getElementById("bikeModal").addEventListener("click", e => { if (e.target.id === "bikeModal") closeModal(); });
  document.getElementById("modalActivate").addEventListener("click", toggleModalActivation);
  document.getElementById("resetDemo").addEventListener("click", resetDemo);
  document.getElementById("themeReset").addEventListener("click", resetDemo);
  document.getElementById("exportActivity").addEventListener("click", exportCSV);
  document.getElementById("openAuth").addEventListener("click", () => document.getElementById("authModal").classList.add("open"));
  document.getElementById("authClose").addEventListener("click", () => document.getElementById("authModal").classList.remove("open"));
  document.getElementById("authModal").addEventListener("click", e => { if (e.target.id === "authModal") e.currentTarget.classList.remove("open"); });
  document.querySelectorAll("[data-auth-tab]").forEach(button => button.addEventListener("click", () => setAuthMode(button.dataset.authTab)));
  document.getElementById("authForm").addEventListener("submit", submitAuth);
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      closeModal();
      document.getElementById("authModal").classList.remove("open");
    }
  });
}

function navigate(view) {
  document.querySelectorAll(".view").forEach(el => el.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(el => el.classList.toggle("active", el.dataset.nav === view));
  const target = document.getElementById(view + "View");
  if (target) target.classList.add("active");
  document.getElementById("sidebar").classList.remove("open");

  const labels = {dashboard:["OVERVIEW","Dashboard"], marketplace:["MARKETPLACE","Motorcycle market"], garage:["COLLECTION","My Garage"], activity:["LEDGER","Activity history"], profile:["ACCOUNT","Profile"]};
  document.getElementById("pageEyebrow").textContent = labels[view]?.[0] || "OVERVIEW";
  document.getElementById("pageTitle").textContent = labels[view]?.[1] || "Dashboard";
  window.scrollTo({top:0, behavior:"smooth"});
  if (view === "dashboard") setTimeout(() => earningsChart?.resize(), 50);
}

function renderMarketplace() {
  const grid = document.getElementById("marketGrid");
  const search = document.getElementById("bikeSearch").value.trim().toLowerCase();
  const filter = document.getElementById("bikeFilter").value;
  const filtered = MOTORCYCLES.filter(bike =>
    (filter === "all" || bike.type === filter) &&
    (`${bike.brand} ${bike.model} ${bike.type}`).toLowerCase().includes(search)
  );

  grid.innerHTML = filtered.map(bike => {
    const active = state.activated.includes(bike.id);
    return `<article class="bike-card">
      <div class="bike-image" style="background-image:url('${bike.image}')">
        ${bike.featured ? '<span class="featured-ribbon">FEATURED RIDE</span>' : ""}
      </div>
      <div class="bike-body">
        <span class="bike-brand">${bike.brand.toUpperCase()}</span>
        <div class="bike-name-row"><h3>${bike.model}</h3><span>${bike.type}</span></div>
        <div class="bike-stats">
          <div><span>ENGINE</span><strong>${bike.engine}</strong></div>
          <div><span>DAILY</span><strong>+₱${bike.daily.toLocaleString()}</strong></div>
          <div><span>ROI</span><strong>${bike.roi}</strong></div>
        </div>
        <div class="bike-footer">
          <div class="bike-price"><small>VIRTUAL PRICE</small><strong>${peso(bike.price)}</strong></div>
          <button class="primary-button ${active ? "active" : ""}" data-action="${active ? "details" : "activate"}" data-id="${bike.id}">
            ${active ? "View bike" : "Activate"}
          </button>
        </div>
      </div>
    </article>`;
  }).join("");

  grid.querySelectorAll("[data-action]").forEach(button => button.addEventListener("click", () => {
    if (button.dataset.action === "activate") activateBike(button.dataset.id);
    else openModal(button.dataset.id);
  }));
  grid.querySelectorAll(".bike-card").forEach(card => {
    const id = card.querySelector("[data-id]")?.dataset.id;
    card.querySelector(".bike-image").addEventListener("click", () => openModal(id));
  });
  if (window.lucide) lucide.createIcons();
}

function activateBike(id) {
  if (state.activated.includes(id)) return;
  const bike = MOTORCYCLES.find(item => item.id === id);
  state.activated.push(id);
  state.activities.unshift({
    type:"activation", title:"Motorcycle activated", detail:`${bike.brand} ${bike.model} added to garage`,
    date:"Today, " + new Date().toLocaleTimeString("en-PH",{hour:"2-digit",minute:"2-digit"}),
    status:"Completed", amount:-bike.price
  });
  saveState();
  const dbBike = databaseCatalog.find(item => item.model_name === bike.model);
  if (dbBike) {
    fetch("api.php?action=activate", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({model_name: bike.model})
    }).catch(() => {});
  }
  renderMarketplace();
  renderGarage();
  renderActivities();
  showToast(`${bike.brand} ${bike.model} activated in your demo garage`);
}

function toggleModalActivation() {
  const bike = MOTORCYCLES.find(item => item.id === modalBikeId);
  if (!bike) return;
  if (state.activated.includes(bike.id)) {
    navigate("garage");
    closeModal();
  } else {
    activateBike(bike.id);
    document.getElementById("modalActivate").textContent = "View in garage";
  }
}

function renderGarage() {
  const grid = document.getElementById("garageGrid");
  const bikes = state.activated.map(id => MOTORCYCLES.find(bike => bike.id === id)).filter(Boolean);
  if (!bikes.length) {
    grid.innerHTML = `<div class="empty-garage"><div><i data-lucide="warehouse"></i><h3>Your garage is empty</h3><p>Activate a motorcycle to start earning demo rewards.</p><button class="primary-button" data-nav="marketplace">Explore bikes</button></div></div>`;
    grid.querySelector("[data-nav]").addEventListener("click", () => navigate("marketplace"));
  } else {
    grid.innerHTML = bikes.map((bike,index) => {
      const date = new Date(Date.now() - index * 86400000);
      return `<article class="garage-card">
        <div class="garage-card-top" style="background-image:url('${bike.image}')" data-id="${bike.id}">
          <span class="status-pill">ACTIVE</span>
        </div>
        <div class="garage-card-body">
          <span class="bike-brand">${bike.brand.toUpperCase()}</span>
          <h3>${bike.model}</h3>
          <div class="garage-values">
            <div><span>SIMULATED EARNINGS</span><strong>+₱${bike.daily.toLocaleString()}/day</strong></div>
            <div><span>ACTIVATED</span><strong>${date.toLocaleDateString("en-PH",{month:"short",day:"numeric",year:"numeric"})}</strong></div>
          </div>
          <div class="progress-label"><span>Monthly demo cycle</span><strong>${bike.progress}%</strong></div>
          <div class="progress-track"><i style="width:${bike.progress}%"></i></div>
        </div>
      </article>`;
    }).join("");
    grid.querySelectorAll(".garage-card-top").forEach(el => el.addEventListener("click", () => openModal(el.dataset.id)));
  }
  if (window.lucide) lucide.createIcons();
  updateGarageCount();
}

function openModal(id) {
  const bike = MOTORCYCLES.find(item => item.id === id);
  if (!bike) return;
  modalBikeId = id;
  document.getElementById("modalImage").style.backgroundImage = `url('${bike.image}')`;
  document.getElementById("modalBrand").textContent = bike.brand.toUpperCase();
  document.getElementById("modalTitle").textContent = bike.model;
  document.getElementById("modalSpecs").innerHTML = `
    <div><span>Engine</span><strong>${bike.engine}</strong></div>
    <div><span>Type</span><strong>${bike.type}</strong></div>
    <div><span>Virtual price</span><strong>${peso(bike.price)}</strong></div>
    <div><span>Daily reward</span><strong>+₱${bike.daily.toLocaleString()}</strong></div>`;
  document.getElementById("modalDescription").textContent = bike.description;
  const active = state.activated.includes(id);
  document.getElementById("modalActivate").textContent = active ? "View in garage" : "Activate in garage";
  document.getElementById("bikeModal").classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  document.getElementById("bikeModal").classList.remove("open");
  document.body.style.overflow = "";
}

function renderActivities() {
  document.getElementById("recentActivity").innerHTML = state.activities.slice(0,4).map(item => `
    <div class="activity-row">
      <div class="activity-icon"><i data-lucide="${item.type === "reward" ? "circle-dollar-sign" : "bike"}"></i></div>
      <div class="activity-info"><strong>${item.title}</strong><small>${item.detail}</small></div>
      <span class="activity-amount ${item.amount < 0 ? "negative" : ""}">${item.amount > 0 ? "+" : ""}${peso(item.amount)}</span>
    </div>`).join("");

  document.getElementById("activityTable").innerHTML = state.activities.map(item => `
    <tr>
      <td><span class="table-type"><i data-lucide="${item.type === "reward" ? "circle-dollar-sign" : "bike"}"></i>${item.type === "reward" ? "Reward" : "Activation"}</span></td>
      <td>${item.detail}</td>
      <td>${item.date}</td>
      <td><span class="table-status">${item.status}</span></td>
      <td><span class="table-amount ${item.amount < 0 ? "negative" : ""}">${item.amount > 0 ? "+" : ""}${peso(item.amount)}</span></td>
    </tr>`).join("");
  if (window.lucide) lucide.createIcons();
}

function updateGarageCount() {
  const count = state.activated.length;
  document.getElementById("garageNavCount").textContent = count;
  document.getElementById("activeCount").textContent = count;
  document.getElementById("garageStatus").textContent = `${Math.max(0, MOTORCYCLES.length - count)} ready to deploy`;
}

function animateCounters() {
  document.querySelectorAll(".counter").forEach(el => {
    const target = Number(el.dataset.target);
    const duration = 900;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = peso(target * eased);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

function initChart(range = 7) {
  const canvas = document.getElementById("earningsChart");
  if (!canvas || !window.Chart) return;
  const labels7 = ["MON","TUE","WED","THU","FRI","SAT","SUN"];
  const data7 = [1850,2230,1980,2720,2380,2910,2450];
  const labels = range === 7 ? labels7 : Array.from({length:range},(_,i) => i % 5 === 0 ? `DAY ${i+1}` : "");
  const data = range === 7 ? data7 : Array.from({length:range},(_,i) => Math.round(1800 + i * 18 + Math.sin(i*.8)*420));
  if (earningsChart) earningsChart.destroy();
  earningsChart = new Chart(canvas, {
    type:"line",
    data:{labels,datasets:[{
      data, borderColor:"#a8ff35", backgroundColor:"rgba(168,255,53,.07)",
      borderWidth:2, pointRadius:range === 7 ? 3 : 0, pointHoverRadius:5,
      pointBackgroundColor:"#a8ff35", fill:true, tension:.38
    }]},
    options:{
      responsive:true, maintainAspectRatio:false,
      interaction:{intersect:false, mode:"index"},
      plugins:{legend:{display:false}, tooltip:{backgroundColor:"#171b18",titleColor:"#929b95",bodyColor:"#a8ff35",borderColor:"rgba(168,255,53,.2)",borderWidth:1,padding:10,displayColors:false,callbacks:{label:c=>"₱"+c.parsed.y.toLocaleString()+" demo"}}},
      scales:{
        x:{border:{display:false},grid:{display:false},ticks:{color:"#69716c",font:{size:8}}},
        y:{border:{display:false},grid:{color:"rgba(255,255,255,.045)"},ticks:{color:"#69716c",font:{size:8},callback:v=>"₱"+(v/1000)+"k"}}
      }
    }
  });
}

function resetDemo() {
  if (!confirm("Reset all demo progress and restore the starter garage?")) return;
  localStorage.removeItem("motoGridDemo");
  state = {
    activated:[...DEFAULT_ACTIVATED],
    activities:[
      {type:"reward",title:"Daily riding reward",detail:"XTZ 125 · Virtual earnings",date:"Today, 09:42 AM",status:"Completed",amount:980},
      {type:"activation",title:"Starter garage restored",detail:"5 motorcycles returned",date:"Today, now",status:"Completed",amount:0}
    ]
  };
  saveState();
  renderMarketplace();
  renderGarage();
  renderActivities();
  animateCounters();
  showToast("Demo progress has been reset");
}

function exportCSV() {
  const header = ["Type","Description","Date","Status","Amount"];
  const rows = state.activities.map(item => [item.type,item.detail,item.date,item.status,item.amount]);
  const csv = [header,...rows].map(row => row.map(value => `"${String(value).replaceAll('"','""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], {type:"text/csv"});
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "moto-grid-demo-activity.csv";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Demo activity exported");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  document.getElementById("toastText").textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function setAuthMode(mode) {
  authMode = mode;
  document.querySelectorAll("[data-auth-tab]").forEach(button => button.classList.toggle("active", button.dataset.authTab === mode));
  document.getElementById("usernameField").classList.toggle("hidden", mode !== "register");
  document.getElementById("emailField").classList.toggle("hidden", mode !== "register");
  document.getElementById("identityField").classList.toggle("hidden", mode === "register");
  document.querySelector('[name="username"]').required = mode === "register";
  document.querySelector('[name="email"]').required = mode === "register";
  document.querySelector('[name="identity"]').required = mode === "login";
  document.getElementById("authSubmit").textContent = mode === "register" ? "Create demo account" : "Login demo account";
}

async function submitAuth(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const action = authMode;
  const payload = Object.fromEntries(data.entries());
  try {
    const response = await fetch(`api.php?action=${action}`, {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Authentication unavailable");
    document.querySelectorAll(".profile-chip strong").forEach(el => el.textContent = result.user.username);
    document.querySelector(".profile-main h2").textContent = result.user.username;
    document.getElementById("authModal").classList.remove("open");
    form.reset();
    showToast(authMode === "register" ? "Demo account created" : "Demo login successful");
  } catch (error) {
    showToast(error.message);
  }
}

document.addEventListener("DOMContentLoaded", init);
