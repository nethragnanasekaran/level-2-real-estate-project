const listings = [
  {
    id: 1,
    title: "Palm Crest Residences",
    city: "Gurgaon",
    neighborhood: "Golf Course Road",
    type: "Apartment",
    mode: ["buy", "invest"],
    price: 32500000,
    beds: 3,
    baths: 3,
    area: 2180,
    amenityScore: 92,
    walkScore: 88,
    transitScore: 84,
    schoolScore: 91,
    growth: 12.5,
    lat: 28.4482,
    lng: 77.0998,
    color: "#0f766e",
    photo: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80",
    amenities: ["Metro 650m", "Hospital 1.2km", "Mall 900m", "School 1.1km"],
  },
  {
    id: 2,
    title: "Sea Link Heights",
    city: "Mumbai",
    neighborhood: "Bandra West",
    type: "Penthouse",
    mode: ["buy"],
    price: 73500000,
    beds: 4,
    baths: 4,
    area: 2840,
    amenityScore: 96,
    walkScore: 94,
    transitScore: 82,
    schoolScore: 89,
    growth: 9.2,
    lat: 19.0596,
    lng: 72.8295,
    color: "#c98a16",
    photo: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80",
    amenities: ["Promenade 500m", "Cafe district", "Gym 300m", "School 1km"],
  },
  {
    id: 3,
    title: "Whitefield Courtyard",
    city: "Bengaluru",
    neighborhood: "Whitefield",
    type: "Villa",
    mode: ["buy", "rent", "invest"],
    price: 28600000,
    beds: 4,
    baths: 4,
    area: 3100,
    amenityScore: 84,
    walkScore: 72,
    transitScore: 78,
    schoolScore: 86,
    growth: 14.8,
    lat: 12.9698,
    lng: 77.75,
    color: "#3f7cac",
    photo: "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?auto=format&fit=crop&w=900&q=80",
    amenities: ["Tech park 2km", "Metro 1.4km", "School 800m", "Clinic 900m"],
  },
  {
    id: 4,
    title: "Saket Green Plot",
    city: "Delhi",
    neighborhood: "Saket",
    type: "Plot",
    mode: ["buy", "invest"],
    price: 21200000,
    beds: 0,
    baths: 0,
    area: 1800,
    amenityScore: 76,
    walkScore: 81,
    transitScore: 88,
    schoolScore: 78,
    growth: 8.4,
    lat: 28.5244,
    lng: 77.2066,
    color: "#9b4d3f",
    photo: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80",
    amenities: ["Metro 550m", "Market 700m", "Park 350m", "Hospital 1.6km"],
  },
  {
    id: 5,
    title: "Hitec Park Towers",
    city: "Hyderabad",
    neighborhood: "HITEC City",
    type: "Apartment",
    mode: ["buy", "rent", "invest"],
    price: 18400000,
    beds: 3,
    baths: 2,
    area: 1760,
    amenityScore: 89,
    walkScore: 79,
    transitScore: 86,
    schoolScore: 83,
    growth: 15.4,
    lat: 17.4435,
    lng: 78.3772,
    color: "#6b7f3f",
    photo: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=80",
    amenities: ["Metro 700m", "Office hub", "Hospital 1km", "Mall 1.3km"],
  },
  {
    id: 6,
    title: "Koregaon Urban Nest",
    city: "Pune",
    neighborhood: "Koregaon Park",
    type: "Apartment",
    mode: ["rent", "invest"],
    price: 12800000,
    beds: 2,
    baths: 2,
    area: 1260,
    amenityScore: 81,
    walkScore: 90,
    transitScore: 74,
    schoolScore: 77,
    growth: 10.1,
    lat: 18.5362,
    lng: 73.8938,
    color: "#8357a2",
    photo: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=900&q=80",
    amenities: ["Restaurants 250m", "Park 500m", "School 1.4km", "Clinic 600m"],
  },
];

const state = {
  activeMode: "buy",
  selectedListingId: listings[0].id,
  savedListings: new Set(JSON.parse(localStorage.getItem("estateLensSaved") || "[]")),
  leads: JSON.parse(localStorage.getItem("estateLensLeads") || "[]"),
  google: {
    map: null,
    markers: [],
    heatmap: null,
    circles: [],
  },
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const formatRupees = (value) => {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(value % 10000000 ? 1 : 0)}Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(value % 100000 ? 1 : 0)}L`;
  return `₹${value.toLocaleString("en-IN")}`;
};

const formatPpsf = (listing) => `₹${Math.round(listing.price / listing.area).toLocaleString("en-IN")}`;

function getFilteredListings() {
  const location = $("#locationInput").value.trim().toLowerCase();
  const minPrice = Number($("#minPrice").value);
  const maxPrice = Number($("#maxPrice").value);
  const beds = Number($("#beds").value);
  const propertyType = $("#propertyType").value;
  const minAmenity = Number($("#amenityScore").value);

  let result = listings.filter((listing) => {
    const matchesLocation = !location || `${listing.city} ${listing.neighborhood} ${listing.title}`.toLowerCase().includes(location);
    const matchesMode = listing.mode.includes(state.activeMode);
    const matchesPrice = listing.price >= minPrice && listing.price <= maxPrice;
    const matchesBeds = listing.beds >= beds || listing.type === "Plot";
    const matchesType = propertyType === "all" || listing.type === propertyType;
    const matchesAmenity = listing.amenityScore >= minAmenity;
    return matchesLocation && matchesMode && matchesPrice && matchesBeds && matchesType && matchesAmenity;
  });

  const sort = $("#sortListings").value;
  const sorters = {
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
    ppsfAsc: (a, b) => a.price / a.area - b.price / b.area,
    amenitiesDesc: (a, b) => b.amenityScore - a.amenityScore,
    recommended: (a, b) => b.amenityScore + b.growth - (a.amenityScore + a.growth),
  };
  return result.sort(sorters[sort]);
}

function renderStats(filtered) {
  const avg = Math.round(listings.reduce((sum, listing) => sum + listing.price / listing.area, 0) / listings.length);
  $("#totalListings").textContent = listings.length;
  $("#avgPpsf").textContent = `₹${avg.toLocaleString("en-IN")}`;
  $("#matchCount").textContent = filtered.length;
  $("#amenityScoreValue").textContent = `${$("#amenityScore").value}+`;
}

function renderListings(filtered) {
  const grid = $("#listingGrid");
  const template = $("#listingTemplate");
  grid.innerHTML = "";

  if (!filtered.length) {
    grid.innerHTML = `<p class="empty-state">No listings match the current filters. Try lowering price or amenity score.</p>`;
    return;
  }

  filtered.forEach((listing) => {
    const node = template.content.firstElementChild.cloneNode(true);
    node.dataset.id = listing.id;
    node.classList.toggle("selected", listing.id === state.selectedListingId);
    node.querySelector(".listing-media").style.background = `linear-gradient(180deg, rgba(0,0,0,0.05), rgba(0,0,0,0.34)), url("${listing.photo}") center / cover`;
    node.querySelector("h3").textContent = listing.title;
    node.querySelector(".tag").textContent = listing.type;
    node.querySelector(".listing-location").textContent = `${listing.neighborhood}, ${listing.city} · ${listing.amenities.join(" · ")}`;
    node.querySelector(".listing-stats").innerHTML = `
      <span>${listing.beds || "Plot"} beds</span>
      <span>${listing.area.toLocaleString("en-IN")} sq ft</span>
      <span>${formatPpsf(listing)}/sq ft</span>
    `;
    node.querySelector(".listing-price").textContent = formatRupees(listing.price);
    const saveButton = node.querySelector(".save-button");
    saveButton.classList.toggle("saved", state.savedListings.has(listing.id));
    saveButton.textContent = state.savedListings.has(listing.id) ? "★" : "☆";
    saveButton.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleSaveListing(listing.id);
    });
    node.querySelector(".secondary-action").addEventListener("click", () => selectListing(listing.id, true));
    node.addEventListener("click", () => selectListing(listing.id, true));
    grid.appendChild(node);
  });
}

function renderNeighborhoodPanel() {
  const selected = listings.find((listing) => listing.id === state.selectedListingId) || listings[0];
  const rows = [
    ["Amenity score", selected.amenityScore, `${selected.amenities.length} priority services nearby`],
    ["Transit access", selected.transitScore, "Metro, arterial roads, and last-mile options"],
    ["School overlay", selected.schoolScore, "Catchment and family convenience rating"],
    ["Growth signal", Math.round(selected.growth * 5), `${selected.growth}% estimated annual area momentum`],
  ];

  $("#neighborhoodPanel").innerHTML = rows
    .map(
      ([label, score, description]) => `
        <div class="insight-row">
          <strong>${label}: ${score}/100</strong>
          <span>${description}</span>
          <div class="score-bar"><i style="width:${Math.min(score, 100)}%"></i></div>
        </div>
      `,
    )
    .join("");
}

function calculateEmi() {
  const listing = listings.find((item) => item.id === state.selectedListingId);
  if (!listing) return;
  const downPayment = Number($("#downPayment").value || 0);
  const rate = Number($("#interestRate").value || 8.5) / 100 / 12;
  const principal = Math.max(listing.price - downPayment, 0);
  const months = 240;
  const emi = principal * rate * ((1 + rate) ** months) / (((1 + rate) ** months) - 1);
  $("#emiResult").textContent = `${formatRupees(Math.round(emi))}/month estimated for ${listing.title}`;
}

function selectListing(id, scrollToMap = false) {
  state.selectedListingId = id;
  renderNeighborhoodPanel();
  calculateEmi();
  update();
  if (state.google.map) focusGoogleListing(id);
  if (scrollToMap) $("#map-panel").scrollIntoView({ behavior: "smooth", block: "center" });
}

function toggleSaveListing(id) {
  if (state.savedListings.has(id)) state.savedListings.delete(id);
  else state.savedListings.add(id);
  localStorage.setItem("estateLensSaved", JSON.stringify([...state.savedListings]));
  update();
}

function drawFallbackMap(filtered) {
  const canvas = $("#fallbackMap");
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  const width = rect.width;
  const height = rect.height;
  ctx.clearRect(0, 0, width, height);

  const dark = document.body.classList.contains("dark");
  ctx.fillStyle = dark ? "#223330" : "#dae7df";
  ctx.fillRect(0, 0, width, height);

  drawRoads(ctx, width, height, dark);

  if ($("#heatToggle").checked) drawHeat(ctx, filtered, width, height);
  if ($("#schoolsToggle").checked) drawOverlay(ctx, width, height, "rgba(201, 138, 22, 0.18)", "School catchment");
  if ($("#transitToggle").checked) drawTransit(ctx, width, height);
  if ($("#amenityToggle").checked) drawAmenities(ctx, filtered, width, height);

  filtered.forEach((listing) => drawListingPin(ctx, listing, width, height));
}

function pseudoPosition(listing, width, height) {
  const index = listings.findIndex((item) => item.id === listing.id);
  const columns = [
    [0.28, 0.28],
    [0.64, 0.22],
    [0.48, 0.55],
    [0.22, 0.68],
    [0.74, 0.61],
    [0.56, 0.78],
  ];
  const [x, y] = columns[index % columns.length];
  return { x: x * width, y: y * height };
}

function drawRoads(ctx, width, height, dark) {
  ctx.lineCap = "round";
  ctx.strokeStyle = dark ? "rgba(255,255,255,0.12)" : "rgba(77,91,84,0.24)";
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(-20, height * 0.33);
  ctx.bezierCurveTo(width * 0.28, height * 0.19, width * 0.58, height * 0.42, width + 20, height * 0.24);
  ctx.stroke();

  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(width * 0.12, -10);
  ctx.bezierCurveTo(width * 0.2, height * 0.3, width * 0.36, height * 0.65, width * 0.18, height + 20);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(width * 0.88, -10);
  ctx.bezierCurveTo(width * 0.78, height * 0.24, width * 0.82, height * 0.65, width * 0.64, height + 20);
  ctx.stroke();

  ctx.strokeStyle = dark ? "rgba(255,255,255,0.08)" : "rgba(77,91,84,0.16)";
  ctx.lineWidth = 4;
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-20, height * (0.12 + i * 0.11));
    ctx.lineTo(width + 20, height * (0.2 + i * 0.08));
    ctx.stroke();
  }
}

function drawHeat(ctx, filtered, width, height) {
  filtered.forEach((listing) => {
    const { x, y } = pseudoPosition(listing, width, height);
    const radius = 120 + Math.min(listing.price / 450000, 110);
    const gradient = ctx.createRadialGradient(x, y, 10, x, y, radius);
    const ppsf = listing.price / listing.area;
    const hot = ppsf > 18000;
    gradient.addColorStop(0, hot ? "rgba(206,84,48,0.46)" : "rgba(15,118,110,0.42)");
    gradient.addColorStop(0.45, hot ? "rgba(201,138,22,0.28)" : "rgba(72,197,182,0.22)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawOverlay(ctx, width, height, color, label) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(width * 0.5, height * 0.5, width * 0.28, height * 0.2, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(20,31,28,0.72)";
  ctx.font = "700 13px Inter, sans-serif";
  ctx.fillText(label, width * 0.38, height * 0.48);
}

function drawTransit(ctx, width, height) {
  ctx.strokeStyle = "#0f766e";
  ctx.lineWidth = 6;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(width * 0.08, height * 0.82);
  ctx.lineTo(width * 0.36, height * 0.56);
  ctx.lineTo(width * 0.62, height * 0.46);
  ctx.lineTo(width * 0.92, height * 0.18);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawAmenities(ctx, filtered, width, height) {
  const icons = ["M", "S", "H", "P"];
  filtered.forEach((listing, index) => {
    const { x, y } = pseudoPosition(listing, width, height);
    icons.forEach((icon, offset) => {
      const angle = (offset / icons.length) * Math.PI * 2 + index * 0.28;
      const ax = x + Math.cos(angle) * 54;
      const ay = y + Math.sin(angle) * 42;
      ctx.fillStyle = "rgba(255,255,255,0.86)";
      ctx.strokeStyle = "rgba(15,118,110,0.46)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(ax - 13, ay - 13, 26, 26, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0f766e";
      ctx.font = "800 11px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(icon, ax, ay + 1);
    });
  });
  ctx.textAlign = "start";
  ctx.textBaseline = "alphabetic";
}

function drawListingPin(ctx, listing, width, height) {
  const { x, y } = pseudoPosition(listing, width, height);
  const selected = listing.id === state.selectedListingId;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.24)";
  ctx.shadowBlur = selected ? 18 : 8;
  ctx.fillStyle = selected ? "#18221f" : listing.color;
  ctx.beginPath();
  ctx.arc(x, y, selected ? 17 : 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#fff";
  ctx.font = "800 11px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(formatRupees(listing.price).replace("₹", ""), x, y + 1);
  ctx.restore();
}

function canvasClick(event) {
  const filtered = getFilteredListings();
  const rect = $("#fallbackMap").getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const hit = filtered.find((listing) => {
    const position = pseudoPosition(listing, rect.width, rect.height);
    return Math.hypot(position.x - x, position.y - y) < 32;
  });
  if (hit) selectListing(hit.id);
}

function updateGoogleMap(filtered) {
  if (!state.google.map || !window.google) return;
  const { google } = window;
  state.google.markers.forEach((marker) => marker.setMap(null));
  state.google.circles.forEach((circle) => circle.setMap(null));
  state.google.markers = [];
  state.google.circles = [];

  filtered.forEach((listing) => {
    const marker = new google.maps.Marker({
      map: state.google.map,
      position: { lat: listing.lat, lng: listing.lng },
      title: listing.title,
      label: formatRupees(listing.price).replace("₹", ""),
    });
    marker.addListener("click", () => selectListing(listing.id));
    state.google.markers.push(marker);

    if ($("#amenityToggle").checked) {
      state.google.circles.push(
        new google.maps.Circle({
          map: state.google.map,
          center: { lat: listing.lat, lng: listing.lng },
          radius: 900,
          strokeColor: listing.color,
          strokeOpacity: 0.32,
          strokeWeight: 1,
          fillColor: listing.color,
          fillOpacity: 0.08,
        }),
      );
    }
  });

  if (google.maps.visualization) {
    if (state.google.heatmap) state.google.heatmap.setMap(null);
    const heatData = filtered.map((listing) => ({
      location: new google.maps.LatLng(listing.lat, listing.lng),
      weight: listing.price / listing.area,
    }));
    state.google.heatmap = new google.maps.visualization.HeatmapLayer({
      data: heatData,
      radius: 38,
      opacity: $("#heatToggle").checked ? 0.62 : 0,
    });
    state.google.heatmap.setMap(state.google.map);
  }
}

function focusGoogleListing(id) {
  const listing = listings.find((item) => item.id === id);
  if (listing && state.google.map) state.google.map.panTo({ lat: listing.lat, lng: listing.lng });
}

function loadGoogleMaps() {
  const key = $("#googleApiKey").value.trim();
  if (!key) {
    $("#mapStatus").textContent = "Enter a Google Maps JavaScript API key first.";
    return;
  }
  if (window.google?.maps) {
    initializeGoogleMap();
    return;
  }
  const script = document.createElement("script");
  script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&libraries=visualization,places&callback=initializeGoogleMap`;
  script.async = true;
  script.onerror = () => {
    $("#mapStatus").textContent = "Google Maps could not load. Check the key, billing, and Maps JavaScript API access.";
  };
  document.head.appendChild(script);
}

window.initializeGoogleMap = function initializeGoogleMap() {
  const { google } = window;
  $("#googleMap").style.display = "block";
  $("#fallbackMap").style.display = "none";
  $("#mapStatus").textContent = "Live Google Maps enabled with listing pins, Places-ready amenities, and heatmap visualization.";
  state.google.map = new google.maps.Map($("#googleMap"), {
    center: { lat: 21.7679, lng: 78.8718 },
    zoom: 5,
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: true,
  });
  update();
};

function renderLeads() {
  const saved = $("#savedLeads");
  if (!state.leads.length) {
    saved.innerHTML = `<p class="empty-state">No saved leads yet.</p>`;
    return;
  }
  saved.innerHTML = state.leads
    .slice()
    .reverse()
    .map(
      (lead) => `
        <div class="lead-item">
          <strong>${lead.name}</strong>
          <span>${lead.contact}</span>
          <span>${lead.listingTitle} · ${lead.notes || "No notes"}</span>
        </div>
      `,
    )
    .join("");
}

function saveLead(event) {
  event.preventDefault();
  const listing = listings.find((item) => item.id === state.selectedListingId) || listings[0];
  state.leads.push({
    name: $("#leadName").value.trim(),
    contact: $("#leadContact").value.trim(),
    notes: $("#leadNotes").value.trim(),
    listingTitle: listing.title,
    createdAt: new Date().toISOString(),
  });
  localStorage.setItem("estateLensLeads", JSON.stringify(state.leads));
  event.currentTarget.reset();
  renderLeads();
}

function update() {
  const filtered = getFilteredListings();
  if (!filtered.some((listing) => listing.id === state.selectedListingId) && filtered[0]) {
    state.selectedListingId = filtered[0].id;
  }
  renderStats(filtered);
  renderListings(filtered);
  renderNeighborhoodPanel();
  calculateEmi();
  drawFallbackMap(filtered);
  updateGoogleMap(filtered);
}

function bindEvents() {
  [
    "#locationInput",
    "#minPrice",
    "#maxPrice",
    "#beds",
    "#propertyType",
    "#amenityScore",
    "#sortListings",
    "#heatToggle",
    "#amenityToggle",
    "#schoolsToggle",
    "#transitToggle",
  ].forEach((selector) => $(selector).addEventListener("input", update));

  $("#resetFilters").addEventListener("click", () => {
    $("#locationInput").value = "";
    $("#minPrice").value = "0";
    $("#maxPrice").value = "999999999";
    $("#beds").value = "0";
    $("#propertyType").value = "all";
    $("#amenityScore").value = "70";
    $("#heatToggle").checked = true;
    $("#amenityToggle").checked = true;
    $("#schoolsToggle").checked = false;
    $("#transitToggle").checked = false;
    state.activeMode = "buy";
    $$(".chip").forEach((chip) => chip.classList.toggle("active", chip.dataset.mapMode === "buy"));
    update();
  });

  $$(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.activeMode = chip.dataset.mapMode;
      $$(".chip").forEach((item) => item.classList.toggle("active", item === chip));
      update();
    });
  });

  $("#fallbackMap").addEventListener("click", canvasClick);
  $("#loadGoogleMap").addEventListener("click", loadGoogleMaps);
  $("#downPayment").addEventListener("input", calculateEmi);
  $("#interestRate").addEventListener("input", calculateEmi);
  $("#leadForm").addEventListener("submit", saveLead);
  $("#themeToggle").addEventListener("click", () => {
    document.body.classList.toggle("dark");
    localStorage.setItem("estateLensTheme", document.body.classList.contains("dark") ? "dark" : "light");
    update();
  });
  window.addEventListener("resize", update);
}

if (localStorage.getItem("estateLensTheme") === "dark") {
  document.body.classList.add("dark");
}

bindEvents();
renderLeads();
update();
