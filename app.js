(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const STORAGE = {
    user: "ppa_user_v1",
    offers: "ppa_offers_v1",
    cookie: "ppa_cookie_v1",
    scope: "ppa_scope_v1",
    collector: "ppa_collector_status_v1"
  };

  const VALENCA = [-13.3706, -39.0731];

  const materials = [
    {id:"papel",name:"Papel e Papelão",code:"01",icon:"▤",desc:"Caixas, folhas, jornais e embalagens.",prep:"Mantenha seco, sem restos de alimento. Desmonte caixas e empilhe para facilitar o transporte.",chips:["Limpo","Amassado","Em saco"]},
    {id:"plasticos",name:"Plásticos",code:"02",icon:"♧",desc:"Garrafas PET, frascos e embalagens.",prep:"Esvazie, enxágue quando necessário e separe por tipo quando possível. Compacte apenas embalagens seguras.",chips:["Limpo","Amassado","Em saco"]},
    {id:"vidros",name:"Vidros",code:"03",icon:"◇",desc:"Garrafas e potes de vidro.",prep:"Esvazie e mantenha separados. Vidros quebrados devem ser acondicionados em embalagem rígida, identificada e segura.",chips:["Limpo","Em saco"]},
    {id:"metais",name:"Metais ferrosos e alumínio",code:"04",icon:"▱",desc:"Latas, peças e sucata metálica.",prep:"Separe alumínio de materiais ferrosos quando possível. Evite arestas expostas e informe peças grandes.",chips:["Limpo","Amassado","Desmontado"]},
    {id:"cobre",name:"Cobre",code:"05",icon:"⌁",desc:"Fios, cabos e bobinas.",prep:"Informe o estado do material, sem realizar desmontagens perigosas. Confirme a procedência.",chips:["Limpo","Desmontado"]},
    {id:"eletronicos",name:"Lixo eletrônico (e-waste)",code:"06",icon:"▣",desc:"Celulares, placas, fontes e periféricos.",prep:"Mantenha equipamentos inteiros e secos. Não abra nem perfure baterias danificadas.",chips:["Limpo","Desmontado"]},
    {id:"oleo",name:"Óleo de cozinha usado",code:"07",icon:"◉",desc:"Óleo usado, como item complementar.",prep:"Deixe esfriar e armazene em garrafa PET resistente, bem vedada e identificada.",chips:["Em garrafa vedada"]}
  ];

  const seedOffers = [
    {id:"demo-1",material:"papel",condition:"Limpo",weight:12,bairro:"Centro",note:"Caixas de papelão desmontadas.",status:"Disponível",owner:"Comércio local",role:"fornecedor",lat:-13.3717,lng:-39.0714},
    {id:"demo-2",material:"metais",condition:"Amassado",weight:4,bairro:"Graça",note:"Latas separadas.",status:"Disponível",owner:"Morador demonstrativo",role:"fornecedor",lat:-13.3655,lng:-39.0780},
    {id:"demo-3",material:"plasticos",condition:"Limpo",weight:8,bairro:"Tento",note:"Embalagens higienizadas.",status:"A caminho",owner:"Ponto parceiro",role:"fornecedor",lat:-13.3780,lng:-39.0685},
    {id:"demo-4",material:"cobre",condition:"Desmontado",weight:2,bairro:"Centro",note:"Exemplo demonstrativo.",status:"Disponível",owner:"Fornecedor demonstrativo",role:"fornecedor",lat:-13.3678,lng:-39.0660}
  ];

  let map;
  let markers = [];
  let toastTimer;

  const read = (key, fallback) => {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  };

  const write = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      showToast("Não foi possível salvar neste navegador.");
    }
  };

  const allOffers = () => [
    ...seedOffers,
    ...read(STORAGE.offers, [])
  ];

  const materialName = id =>
    materials.find(m => m.id === id)?.name || id;

  function showToast(message) {
    const toast = $("toast");

    if (!toast) {
      console.info("PPA:", message);
      return;
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2800);
  }

  function openModal(id) {
    const modal = $(id);
    if (!modal) return;

    modal.hidden = false;

    const focus = modal.querySelector("input,button,select");
    if (focus) focus.focus();
  }

  function closeModal(id) {
    const modal = $(id);
    if (modal) modal.hidden = true;
  }

  function showAuth(role) {
    if (role && $("userRole")) {
      $("userRole").value = role;
    }

    openModal("authModal");
  }

  function renderMaterials() {
    const grid = $("materialGrid");
    if (!grid) return;

    grid.innerHTML = materials.map(m => `
      <button class="material-card"
        data-material="${m.id}"
        aria-pressed="false">

        <span class="material-code">${m.code} / MATERIAL</span>
        <span class="material-icon" aria-hidden="true">${m.icon}</span>

        <span>
          <h3>${m.name}</h3>
          <p>${m.desc}</p>
        </span>
      </button>
    `).join("");

    grid.addEventListener("click", e => {
      const button = e.target.closest("[data-material]");
      if (!button) return;

      selectMaterial(button.dataset.material);
    });

    const mapSelect = $("mapMaterial");

    if (mapSelect &&
        !mapSelect.querySelector('option[value="papel"]')) {
      mapSelect.insertAdjacentHTML(
        "beforeend",
        materials.map(m =>
          `<option value="${m.id}">${m.name}</option>`
        ).join("")
      );
    }
  }

  function selectMaterial(id) {
    const material = materials.find(m => m.id === id);
    if (!material) return;

    document.querySelectorAll(".material-card").forEach(button => {
      const active = button.dataset.material === id;

      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    const preview = $("materialPreview");
    if (!preview) return;

    preview.innerHTML = `
      <span class="eyebrow">PRÉVIA DO MATERIAL</span>
      <div class="preview-code">${material.code}</div>
      <h3>${material.name}</h3>
      <p>${material.desc}</p>

      <div class="preview-chips">
        ${material.chips.map(c => `<span>${c}</span>`).join("")}
      </div>

      <div class="preview-tip">
        <strong>DICA DE PREPARO</strong><br>
        ${material.prep}
      </div>
    `;
  }

  function initCookies() {
    const saved = read(STORAGE.cookie, null);

    if (!saved) {
      $("cookieBanner").hidden = false;
    } else {
      $("analyticsToggle").checked = !!saved.analytics;
      $("personalToggle").checked = !!saved.personalization;
    }

    $("acceptCookies").addEventListener("click", () =>
      saveCookies(true, true)
    );

    $("rejectCookies").addEventListener("click", () =>
      saveCookies(false, false)
    );

    $("openCookieSettings").addEventListener("click", () =>
      openModal("cookieModal")
    );

    $("saveCookieSettings").addEventListener("click", () =>
      saveCookies(
        $("analyticsToggle").checked,
        $("personalToggle").checked
      )
    );
  }

  function saveCookies(analytics, personalization) {
    write(STORAGE.cookie, {
      essential: true,
      analytics,
      personalization,
      savedAt: new Date().toISOString()
    });

    $("cookieBanner").hidden = true;
    closeModal("cookieModal");
    showToast("Preferências de cookies salvas.");
  }

  function setUser(user) {
    write(STORAGE.user, user);
    closeModal("authModal");
    renderDashboard();
    showToast("Acesso demonstrativo iniciado.");
  }
