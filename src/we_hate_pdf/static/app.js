"use strict";

/* ───────────── Tool definitions ───────────── */
const configs = {
  merge: {
    group: "Düzenle",
    title: "PDF’leri birleştir",
    description: "Dosyaları istediğin sıraya getir; tek ve temiz bir PDF oluştur.",
    button: "PDF’leri birleştir",
    endpoint: "/api/merge",
    multiple: true,
    minFiles: 2,
    maxFiles: 30,
    queueTitle: "Birleştirme sırası",
    queueHelp: "Kartları sürükle veya okları kullan; çıktı bu sırayla oluşur.",
    dropTitle: "Birleştirilecek PDF’leri buraya bırak",
  },
  split: {
    group: "Düzenle",
    title: "PDF’i böl",
    description: "Her sayfayı ayır, eşit parçalar oluştur veya kendi kesim noktalarını belirle.",
    button: "PDF’i böl",
    endpoint: "/api/split",
    multiple: false,
    queueTitle: "Kaynak belge",
    queueHelp: "Bölünecek PDF dosyası.",
    dropTitle: "Bölünecek PDF’i buraya bırak",
  },
  organize: {
    group: "Düzenle",
    title: "Sayfaları düzenle",
    description: "Sayfaları sil, çoğalt, yeniden sırala veya başka PDF’lerden araya sayfa ekle.",
    button: "Yeni PDF’i oluştur",
    endpoint: "/api/organize",
    multiple: true,
    maxFiles: 10,
    queueTitle: "Kaynak belgeler",
    queueHelp: "Sayfa havuzunda kullanılacak PDF dosyaları.",
    dropTitle: "Düzenlenecek PDF’leri buraya bırak",
  },
  compress: {
    group: "Düzenle",
    title: "PDF’i sıkıştır",
    description: "Görselleri akıllıca yeniden örnekle, tekrar eden verileri temizle; metin ve yapı korunur.",
    button: "PDF’i sıkıştır",
    endpoint: "/api/compress",
    multiple: false,
    queueTitle: "Sıkıştırılacak belge",
    queueHelp: "Metin ve sayfa yapısı korunurken görseller optimize edilir.",
    dropTitle: "Sıkıştırılacak PDF’i buraya bırak",
  },
  word: {
    group: "Dönüştür",
    title: "PDF’i Word’e dönüştür",
    description: "PDF içeriğini düzenlenebilir veya görünümü korunmuş bir DOCX belgesine aktar.",
    button: "Word’e dönüştür",
    endpoint: "/api/convert/word",
    multiple: false,
    queueTitle: "Kaynak belge",
    queueHelp: "Word’e dönüştürülecek PDF dosyası.",
    dropTitle: "Dönüştürülecek PDF’i buraya bırak",
  },
  excel: {
    group: "Dönüştür",
    title: "PDF’i Excel’e dönüştür",
    description: "Algılanan tabloları ayrı çalışma sayfalarıyla düzenlenebilir bir XLSX dosyasına çıkar.",
    button: "Excel’e dönüştür",
    endpoint: "/api/convert/excel",
    multiple: false,
    queueTitle: "Kaynak belge",
    queueHelp: "Tabloları çıkarılacak PDF dosyası.",
    dropTitle: "Dönüştürülecek PDF’i buraya bırak",
  },
};

const sourceColors = ["#ff513e", "#3b82f6", "#16a34a", "#a855f7", "#f59e0b", "#ec4899", "#0ea5e9", "#84cc16", "#6366f1", "#14b8a6"];
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/* ───────────── Elements ───────────── */
const $ = (selector) => document.querySelector(selector);
const form = $("#upload-form");
const fileInput = $("#file-input");
const dropzone = $("#dropzone");
const fileList = $("#file-list");
const queueSection = $("#queue-section");
const splitOptions = $("#split-options");
const organizeOptions = $("#organize-options");
const conversionOptions = $("#conversion-options");
const compressionOptions = $("#compression-options");
const sourceLibrary = $("#source-library");
const pageSequence = $("#page-sequence");
const splitPreview = $("#split-preview-text");
const splitChips = $("#split-chips");
const selectionSummary = $("#selection-summary");
const replaceNotice = $("#replace-notice");
const submit = $("#submit-button");
const buttonLabel = $("#button-label");
const message = $("#message");
const resultBox = $("#result");
const dropOverlay = $("#drop-overlay");
const toolButtons = [...document.querySelectorAll(".tool")];

/* ───────────── State ───────────── */
let currentTool = "merge";
let nextFileId = 1;
let draggedFileId = null;
let draggedPageIndex = null;
let busy = false;
let lastSaved = null;
const state = {
  files: [],
  metadata: new Map(), // id -> { status, pages, docId, error }
  outputPages: [],
  splitMode: "every",
  conversionMode: "fidelity",
  compressionLevel: "balanced",
  replaceIndex: null,
};

/* ───────────── Helpers ───────────── */
function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "i");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", `#i-${name}`);
  svg.append(use);
  return svg;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function desktopApi() {
  return window.pywebview && window.pywebview.api ? window.pywebview.api : null;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${Math.ceil(bytes / 1024)} KB`;
  return `${(bytes / 1048576).toFixed(1).replace(".", ",")} MB`;
}

function fileKey(file) {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

function thumbnail(fileId, page, width = 180) {
  const wrapper = el("span", "thumb");
  const docId = state.metadata.get(fileId)?.docId;
  if (!docId) return wrapper;
  const image = new Image();
  image.alt = "";
  image.decoding = "async";
  image.loading = "lazy";
  image.draggable = false;
  image.addEventListener("load", () => {
    image.classList.add("loaded");
    wrapper.classList.add("ready");
  });
  image.addEventListener("error", () => wrapper.classList.add("failed"));
  // Two fixed render sizes keep the server-side thumbnail cache effective.
  const pixels = width <= 100 ? 208 : 368;
  image.src = `/api/documents/${encodeURIComponent(docId)}/pages/${page}/thumbnail?width=${pixels}`;
  wrapper.append(image);
  return wrapper;
}

/* ───────────── Tool switching ───────────── */
toolButtons.forEach((button, index) => {
  button.addEventListener("click", () => selectTool(button.dataset.tool));
  button.addEventListener("keydown", (event) => {
    let target = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") target = (index + 1) % toolButtons.length;
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") target = (index - 1 + toolButtons.length) % toolButtons.length;
    if (event.key === "Home") target = 0;
    if (event.key === "End") target = toolButtons.length - 1;
    if (target === null) return;
    event.preventDefault();
    toolButtons[target].focus();
    selectTool(toolButtons[target].dataset.tool);
  });
});

function selectTool(tool) {
  if (busy || !configs[tool]) return;
  const previous = currentTool;
  currentTool = tool;
  const config = configs[tool];
  toolButtons.forEach((button) => {
    const active = button.dataset.tool === tool;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
    button.tabIndex = active ? 0 : -1;
  });
  form.setAttribute("aria-labelledby", `tool-${tool}`);
  $("#step-label").textContent = config.group;
  $("#panel-title").textContent = config.title;
  $("#panel-description").textContent = config.description;
  $("#queue-title").textContent = config.queueTitle;
  $("#queue-help").textContent = config.queueHelp;
  $("#drop-title").textContent = config.dropTitle;
  buttonLabel.textContent = config.button;
  fileInput.multiple = config.multiple;
  splitOptions.hidden = tool !== "split";
  organizeOptions.hidden = tool !== "organize";
  conversionOptions.hidden = tool !== "word";
  compressionOptions.hidden = tool !== "compress";
  hideResult();
  hideMessage();

  // Keep compatible files when switching tools instead of throwing them away.
  if (previous !== tool && state.files.length) {
    if (!config.multiple && state.files.length > 1) {
      state.files.slice(1).forEach((entry) => forgetFile(entry.id));
      state.files = state.files.slice(0, 1);
    }
    if (config.maxFiles && state.files.length > config.maxFiles) {
      state.files.slice(config.maxFiles).forEach((entry) => forgetFile(entry.id));
      state.files = state.files.slice(0, config.maxFiles);
    }
    state.outputPages = [];
    state.replaceIndex = null;
    if (tool === "organize") seedOrganize();
  }
  renderAll();
}

/* ───────────── File intake ───────────── */
fileInput.addEventListener("change", () => {
  addFiles([...fileInput.files]);
  fileInput.value = "";
});
$("#add-more").addEventListener("click", () => fileInput.click());

let dragDepth = 0;
const hasFiles = (event) => [...(event.dataTransfer?.types || [])].includes("Files");
window.addEventListener("dragenter", (event) => {
  if (!hasFiles(event)) return;
  event.preventDefault();
  dragDepth += 1;
  dropOverlay.hidden = false;
});
window.addEventListener("dragover", (event) => {
  if (!hasFiles(event)) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "copy";
});
window.addEventListener("dragleave", (event) => {
  if (!hasFiles(event)) return;
  dragDepth = Math.max(0, dragDepth - 1);
  if (!dragDepth) dropOverlay.hidden = true;
});
window.addEventListener("drop", (event) => {
  if (!hasFiles(event)) return;
  event.preventDefault();
  dragDepth = 0;
  dropOverlay.hidden = true;
  if (!busy) addFiles([...event.dataTransfer.files]);
});

function addFiles(incoming) {
  const pdfs = incoming.filter((file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
  if (!pdfs.length) {
    showMessage("Yalnızca PDF dosyaları eklenebilir.");
    return;
  }
  const config = configs[currentTool];
  const known = config.multiple ? new Set(state.files.map(({ file }) => fileKey(file))) : new Set();
  const unique = pdfs.filter((file) => !known.has(fileKey(file)));
  if (!config.multiple) clearFiles(false);
  const room = config.maxFiles ? Math.max(0, config.maxFiles - state.files.length) : unique.length;
  const selected = config.multiple ? unique.slice(0, room) : unique.slice(0, 1);
  const entries = selected.map((file) => ({ id: nextFileId++, file }));
  state.files.push(...entries);
  hideResult();
  if (config.maxFiles && unique.length > room) showMessage(`Bu araçta en fazla ${config.maxFiles} PDF kullanılabilir.`);
  else if (!config.multiple && pdfs.length > 1) showMessage("Bu araç tek dosyayla çalışır; ilk PDF seçildi.");
  else hideMessage();
  entries.forEach((entry) => loadDocument(entry));
  renderAll();
}

async function loadDocument(entry) {
  state.metadata.set(entry.id, { status: "loading" });
  const data = new FormData();
  data.append("file", entry.file);
  try {
    const response = await fetch("/api/documents", { method: "POST", body: data });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.detail || "Belge okunamadı.");
    if (!state.files.some((item) => item.id === entry.id)) {
      fetch(`/api/documents/${body.id}`, { method: "DELETE" }).catch(() => {});
      return;
    }
    state.metadata.set(entry.id, { status: "ready", pages: body.pages, docId: body.id });
    if (currentTool === "organize") seedOrganize();
  } catch (error) {
    if (!state.files.some((item) => item.id === entry.id)) return;
    state.metadata.set(entry.id, { status: "error", error: error.message });
    showMessage(`${entry.file.name}: ${error.message}`);
  }
  renderAll();
}

function seedOrganize() {
  // Start the new document with every page of the first ready source.
  if (state.outputPages.length) return;
  const first = state.files[0];
  const meta = first && state.metadata.get(first.id);
  if (meta?.status !== "ready") return;
  state.outputPages = Array.from({ length: meta.pages }, (_, index) => ({ fileId: first.id, page: index + 1 }));
}

function forgetFile(id) {
  const docId = state.metadata.get(id)?.docId;
  if (docId) fetch(`/api/documents/${docId}`, { method: "DELETE" }).catch(() => {});
  state.metadata.delete(id);
}

function clearFiles(render = true) {
  state.files.forEach((entry) => forgetFile(entry.id));
  state.files = [];
  state.outputPages = [];
  state.replaceIndex = null;
  fileInput.value = "";
  if (render) {
    hideResult();
    hideMessage();
    renderAll();
  }
}

function removeFile(id) {
  forgetFile(id);
  state.files = state.files.filter((entry) => entry.id !== id);
  state.outputPages = state.outputPages.filter((page) => page.fileId !== id);
  cancelReplace();
  renderAll();
}

function moveFile(id, offset) {
  const index = state.files.findIndex((entry) => entry.id === id);
  const target = index + offset;
  if (index < 0 || target < 0 || target >= state.files.length) return;
  const [entry] = state.files.splice(index, 1);
  state.files.splice(target, 0, entry);
  renderAll();
}

function reorderFile(sourceId, targetId) {
  if (sourceId === targetId) return;
  const from = state.files.findIndex((entry) => entry.id === sourceId);
  const to = state.files.findIndex((entry) => entry.id === targetId);
  if (from < 0 || to < 0) return;
  const [entry] = state.files.splice(from, 1);
  state.files.splice(to, 0, entry);
  renderAll();
}

$("#clear-files").addEventListener("click", () => clearFiles());

/* ───────────── Rendering ───────────── */
function renderAll() {
  form.classList.toggle("has-files", state.files.length > 0);
  renderFiles();
  renderSourceLibrary();
  renderSequence();
  updateSplitPreview();
  updateSummary();
  updateSubmitState();
}

function renderFiles() {
  queueSection.hidden = state.files.length === 0;
  const multiple = configs[currentTool].multiple;
  const sortable = multiple && state.files.length > 1;
  fileList.replaceChildren();
  state.files.forEach((entry, index) => {
    const meta = state.metadata.get(entry.id);
    const card = el("div", "file-card");
    card.draggable = sortable;
    card.dataset.fileId = entry.id;

    const grip = el("span", "grip");
    grip.append(icon("grip"));

    const preview = meta?.status === "ready" ? thumbnail(entry.id, 1, 44) : el("span", "thumb");
    if (meta?.status === "error") preview.classList.add("failed");

    const info = el("span", "file-info");
    const name = el("strong");
    if (multiple) name.append(el("span", "file-order", `${index + 1}.`));
    name.append(entry.file.name);
    name.title = entry.file.name;
    const detail = el("small");
    if (meta?.status === "ready") detail.textContent = `${meta.pages} sayfa · ${formatBytes(entry.file.size)}`;
    else if (meta?.status === "error") {
      detail.textContent = meta.error;
      detail.classList.add("error");
    } else detail.textContent = `${formatBytes(entry.file.size)} · okunuyor…`;
    info.append(name, detail);

    const actions = el("span", "file-actions");
    if (multiple) {
      actions.append(
        iconButton("up", "Yukarı taşı", () => moveFile(entry.id, -1), index === 0),
        iconButton("down", "Aşağı taşı", () => moveFile(entry.id, 1), index === state.files.length - 1),
      );
    }
    actions.append(iconButton("x", "Listeden çıkar", () => removeFile(entry.id), false, "danger"));
    card.append(grip, preview, info, el("span"), actions);

    card.addEventListener("dragstart", (event) => {
      draggedFileId = entry.id;
      card.classList.add("dragging-card");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", String(entry.id));
    });
    card.addEventListener("dragend", () => {
      draggedFileId = null;
      fileList.querySelectorAll(".file-card").forEach((item) => item.classList.remove("dragging-card", "drag-over"));
    });
    card.addEventListener("dragover", (event) => {
      if (draggedFileId === null) return;
      event.preventDefault();
      card.classList.add("drag-over");
    });
    card.addEventListener("dragleave", () => card.classList.remove("drag-over"));
    card.addEventListener("drop", (event) => {
      if (draggedFileId === null) return;
      event.preventDefault();
      event.stopPropagation();
      reorderFile(draggedFileId, entry.id);
    });
    fileList.append(card);
  });
}

function iconButton(name, label, handler, disabled = false, extraClass = "") {
  const button = el("button", `icon-button ${extraClass}`.trim());
  button.type = "button";
  button.title = label;
  button.setAttribute("aria-label", label);
  button.disabled = disabled;
  button.append(icon(name));
  button.addEventListener("click", handler);
  return button;
}

/* ───────────── Split ───────────── */
document.querySelectorAll("[data-split-mode]").forEach((button) => {
  button.addEventListener("click", () => setSplitMode(button.dataset.splitMode));
});
["#chunk-size", "#split-after", "#custom-groups"].forEach((selector) => {
  $(selector).addEventListener("input", () => {
    updateSplitPreview();
    updateSubmitState();
  });
});

function setSplitMode(mode) {
  state.splitMode = mode;
  document.querySelectorAll("[data-split-mode]").forEach((button) => {
    const active = button.dataset.splitMode === mode;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  document.querySelectorAll("[data-mode-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.modePanel !== mode;
  });
  updateSplitPreview();
  updateSubmitState();
}

function getSplitGroups(validate = false) {
  const entry = state.files[0];
  const pageCount = entry ? state.metadata.get(entry.id)?.pages : null;
  if (!pageCount) {
    if (validate) throw new Error("Önce belgenin okunmasını bekle.");
    return null;
  }
  if (state.splitMode === "every") {
    return Array.from({ length: pageCount }, (_, index) => String(index + 1)).join("; ");
  }
  if (state.splitMode === "chunk") {
    const size = Number.parseInt($("#chunk-size").value, 10);
    if (!Number.isInteger(size) || size < 1) throw new Error("Sayfa adedi 1 veya daha büyük olmalı.");
    const groups = [];
    for (let start = 1; start <= pageCount; start += size) {
      const end = Math.min(pageCount, start + size - 1);
      groups.push(start === end ? String(start) : `${start}-${end}`);
    }
    return groups.join("; ");
  }
  if (state.splitMode === "after") {
    const raw = $("#split-after").value.trim();
    if (!raw) throw new Error("En az bir kesim noktası yaz.");
    if (!/^\s*\d+\s*(,\s*\d+\s*)*$/.test(raw)) throw new Error("Kesim noktalarını 3, 7, 12 biçiminde yaz.");
    const points = [...new Set(raw.split(",").map(Number))].sort((a, b) => a - b);
    if (points.some((point) => point < 1 || point >= pageCount)) {
      throw new Error(`Kesim noktaları 1 ile ${Math.max(1, pageCount - 1)} arasında olmalı.`);
    }
    const groups = [];
    let start = 1;
    points.forEach((point) => {
      groups.push(start === point ? String(start) : `${start}-${point}`);
      start = point + 1;
    });
    groups.push(start === pageCount ? String(start) : `${start}-${pageCount}`);
    return groups.join("; ");
  }
  const custom = $("#custom-groups").value.trim();
  if (!custom) throw new Error("En az bir sayfa grubu yaz.");
  return custom;
}

function updateSplitPreview() {
  if (currentTool !== "split") return;
  splitChips.replaceChildren();
  const entry = state.files[0];
  const meta = entry ? state.metadata.get(entry.id) : null;
  if (!entry) {
    splitPreview.textContent = "Bir PDF seçtiğinde plan burada görünecek.";
    return;
  }
  if (meta?.status === "loading") {
    splitPreview.textContent = "Belge okunuyor…";
    return;
  }
  if (meta?.status === "error") {
    splitPreview.textContent = "Belge okunamadığı için plan oluşturulamadı.";
    return;
  }
  try {
    const groups = getSplitGroups();
    if (!groups) return;
    const pieces = groups.split(";").map((part) => part.trim()).filter(Boolean);
    splitPreview.textContent = `${meta.pages} sayfalık belge → ${pieces.length} ayrı PDF`;
    pieces.slice(0, 60).forEach((piece, index) => splitChips.append(el("span", "plan-chip", `${index + 1}: ${piece}`)));
    if (pieces.length > 60) splitChips.append(el("span", "plan-chip", `+${pieces.length - 60}`));
  } catch (error) {
    splitPreview.textContent = error.message;
  }
}

/* ───────────── Organize ───────────── */
function renderSourceLibrary() {
  if (currentTool !== "organize") return;
  sourceLibrary.replaceChildren();
  if (!state.files.length) {
    sourceLibrary.append(el("div", "empty-state", "Kaynak sayfaları görmek için en az bir PDF ekle."));
    return;
  }
  state.files.forEach((entry, fileIndex) => {
    const meta = state.metadata.get(entry.id);
    const color = sourceColors[fileIndex % sourceColors.length];
    const doc = el("article", "source-doc");
    doc.style.setProperty("--source-color", color);

    const head = el("header", "source-doc-head");
    const name = el("strong", "", `${fileIndex + 1}. ${entry.file.name}`);
    name.title = entry.file.name;
    const detail = el("small", "", meta?.status === "ready" ? `${meta.pages} sayfa` : meta?.status === "error" ? "okunamadı" : "okunuyor…");
    head.append(el("span", "source-dot"), name, detail);
    if (meta?.status === "ready") {
      const addAll = el("button", "ghost-button");
      addAll.type = "button";
      addAll.append(icon("plus"), "Tümünü ekle");
      addAll.addEventListener("click", () => {
        const pages = Array.from({ length: meta.pages }, (_, page) => ({ fileId: entry.id, page: page + 1 }));
        if (state.replaceIndex !== null) {
          state.outputPages.splice(state.replaceIndex, 1, ...pages);
          cancelReplace();
        } else {
          state.outputPages.push(...pages);
        }
        renderSequence();
        updateSubmitState();
      });
      head.append(addAll);
    }
    doc.append(head);

    if (meta?.status === "ready") {
      const grid = el("div", "page-grid");
      for (let page = 1; page <= meta.pages; page += 1) {
        const tile = el("button", "page-tile source-page");
        tile.type = "button";
        tile.title = `${entry.file.name} — sayfa ${page} (eklemek için tıkla)`;
        const badge = el("span", "add-badge");
        badge.append(icon(state.replaceIndex !== null ? "swap" : "plus"));
        tile.append(thumbnail(entry.id, page, 92), el("small", "", `Sayfa ${page}`), badge);
        tile.addEventListener("click", () => {
          addSourcePage(entry.id, page);
          tile.classList.remove("flash");
          void tile.offsetWidth;
          tile.classList.add("flash");
        });
        grid.append(tile);
      }
      doc.append(grid);
    } else {
      doc.append(el("div", "empty-state", meta?.status === "error" ? meta.error : "Sayfalar hazırlanıyor…"));
    }
    sourceLibrary.append(doc);
  });
}

function addSourcePage(fileId, page) {
  const sourcePage = { fileId, page };
  if (state.replaceIndex !== null) {
    state.outputPages.splice(state.replaceIndex, 1, sourcePage);
    cancelReplace();
    renderSourceLibrary();
  } else {
    state.outputPages.push(sourcePage);
  }
  renderSequence();
  updateSubmitState();
}

function renderSequence() {
  if (currentTool !== "organize") return;
  pageSequence.replaceChildren();
  replaceNotice.hidden = state.replaceIndex === null;
  $("#sequence-count").textContent = state.outputPages.length ? `${state.outputPages.length} sayfa` : "";
  if (!state.outputPages.length) {
    pageSequence.append(el("p", "empty-state", "Yeni PDF boş. Yukarıdaki kaynaklardan sayfa ekle."));
    return;
  }
  state.outputPages.forEach((sourcePage, index) => {
    const fileIndex = state.files.findIndex((entry) => entry.id === sourcePage.fileId);
    const entry = state.files[fileIndex];
    if (!entry) return;
    const card = el("article", "page-tile page-card");
    if (state.replaceIndex === index) card.classList.add("selected-replace");
    card.draggable = true;
    card.style.setProperty("--source-color", sourceColors[fileIndex % sourceColors.length]);
    card.title = `${entry.file.name} — sayfa ${sourcePage.page}`;

    const preview = thumbnail(entry.id, sourcePage.page, 92);
    const actions = el("span", "page-actions");
    actions.append(
      pageAction("copy", "Çoğalt", () => {
        state.outputPages.splice(index + 1, 0, { ...sourcePage });
        renderSequence();
        updateSubmitState();
      }),
      pageAction("swap", "Başka sayfayla değiştir", () => {
        state.replaceIndex = state.replaceIndex === index ? null : index;
        renderSourceLibrary();
        renderSequence();
        if (state.replaceIndex !== null) sourceLibrary.scrollIntoView({ behavior: "smooth", block: "start" });
      }),
      pageAction("x", "Çıkar", () => {
        state.outputPages.splice(index, 1);
        cancelReplace();
        renderSequence();
        updateSubmitState();
      }),
    );
    card.append(preview, el("span", "pos", String(index + 1)), actions, el("small", "", `${fileIndex + 1}. PDF · s.${sourcePage.page}`));

    card.addEventListener("dragstart", (event) => {
      draggedPageIndex = index;
      card.classList.add("dragging-page");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", String(index));
    });
    card.addEventListener("dragend", () => {
      draggedPageIndex = null;
      pageSequence.querySelectorAll(".page-card").forEach((item) => item.classList.remove("dragging-page", "drag-over"));
    });
    card.addEventListener("dragover", (event) => {
      if (draggedPageIndex === null) return;
      event.preventDefault();
      card.classList.add("drag-over");
    });
    card.addEventListener("dragleave", () => card.classList.remove("drag-over"));
    card.addEventListener("drop", (event) => {
      if (draggedPageIndex === null) return;
      event.preventDefault();
      event.stopPropagation();
      reorderPage(draggedPageIndex, index);
    });
    pageSequence.append(card);
  });
}

function pageAction(name, label, handler) {
  const button = el("button");
  button.type = "button";
  button.title = label;
  button.setAttribute("aria-label", label);
  button.append(icon(name));
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    handler();
  });
  return button;
}

function reorderPage(from, to) {
  if (from === to) return;
  const [page] = state.outputPages.splice(from, 1);
  state.outputPages.splice(to, 0, page);
  cancelReplace();
  renderSequence();
}

function cancelReplace() {
  const wasReplacing = state.replaceIndex !== null;
  state.replaceIndex = null;
  replaceNotice.hidden = true;
  if (wasReplacing) renderSourceLibrary();
}

$("#clear-pages").addEventListener("click", () => {
  state.outputPages = [];
  cancelReplace();
  renderSequence();
  updateSubmitState();
});
$("#reverse-pages").addEventListener("click", () => {
  state.outputPages.reverse();
  cancelReplace();
  renderSequence();
});
$("#cancel-replace").addEventListener("click", () => {
  cancelReplace();
  renderSequence();
});

/* ───────────── Option cards ───────────── */
function bindChoice(attribute, key) {
  document.querySelectorAll(`[data-${attribute}]`).forEach((button) => {
    button.addEventListener("click", () => {
      state[key] = button.dataset[attribute.replace(/-([a-z])/g, (_, c) => c.toUpperCase())];
      document.querySelectorAll(`[data-${attribute}]`).forEach((other) => {
        const active = other === button;
        other.classList.toggle("active", active);
        other.setAttribute("aria-pressed", String(active));
      });
    });
  });
}
bindChoice("conversion-mode", "conversionMode");
bindChoice("compression-level", "compressionLevel");

/* ───────────── Summary & submit ───────────── */
function updateSummary() {
  if (!state.files.length) {
    selectionSummary.textContent = "Henüz dosya yok";
    return;
  }
  const totalSize = state.files.reduce((sum, entry) => sum + entry.file.size, 0);
  const pages = state.files.reduce((sum, entry) => sum + (state.metadata.get(entry.id)?.pages || 0), 0);
  selectionSummary.textContent = `${state.files.length} dosya · ${formatBytes(totalSize)}${pages ? ` · ${pages} sayfa` : ""}`;
}

function updateSubmitState() {
  const config = configs[currentTool];
  const allReady = state.files.every((entry) => state.metadata.get(entry.id)?.status === "ready");
  let enabled = !busy && state.files.length >= (config.minFiles || 1) && allReady;
  if (enabled && currentTool === "split") {
    try { getSplitGroups(); } catch { enabled = false; }
  }
  if (enabled && currentTool === "organize") enabled = state.outputPages.length > 0;
  submit.disabled = !enabled;
}

function buildRequest() {
  const data = new FormData();
  if (currentTool === "merge" || currentTool === "organize") {
    state.files.forEach((entry) => data.append("files", entry.file));
  } else {
    data.append("file", state.files[0].file);
  }
  if (currentTool === "split") data.append("groups", getSplitGroups(true));
  if (currentTool === "word") data.append("mode", state.conversionMode);
  if (currentTool === "compress") data.append("level", state.compressionLevel);
  if (currentTool === "organize") {
    const composition = state.outputPages.map((page) => {
      const index = state.files.findIndex((entry) => entry.id === page.fileId);
      if (index < 0) throw new Error("Akıştaki bir kaynak dosya artık mevcut değil.");
      return `${index + 1}:${page.page}`;
    });
    data.append("pages", composition.join("; "));
  }
  return data;
}

function filenameFrom(response) {
  const disposition = response.headers.get("content-disposition") || "";
  const encoded = disposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  if (encoded) {
    try { return decodeURIComponent(encoded); } catch { /* fall through */ }
  }
  return disposition.match(/filename="?([^";]+)"?/)?.[1] || "sonuc";
}

function setBusy(value) {
  busy = value;
  form.classList.toggle("busy", value);
  form.setAttribute("aria-busy", String(value));
  buttonLabel.textContent = value ? "İşleniyor…" : configs[currentTool].button;
  toolButtons.forEach((button) => { button.disabled = value && !button.classList.contains("active"); });
  updateSubmitState();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submit.disabled || busy) return;
  let data;
  try {
    data = buildRequest();
  } catch (error) {
    showMessage(error.message);
    return;
  }
  hideMessage();
  hideResult();
  setBusy(true);
  try {
    const response = await fetch(configs[currentTool].endpoint, { method: "POST", body: data });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.detail || "Dosya işlenemedi.");
    }
    const filename = filenameFrom(response);
    const resultId = response.headers.get("x-result-id");
    let detail = "";
    if (currentTool === "compress") {
      const saved = Number(response.headers.get("x-saved-percent") || 0);
      const before = Number(response.headers.get("x-original-size") || 0);
      const after = Number(response.headers.get("x-output-size") || 0);
      detail = saved > 0
        ? `%${saved} küçüldü · ${formatBytes(before)} → ${formatBytes(after)}`
        : "Belge zaten optimize edilmiş; boyut artışı önlendi.";
    }
    const api = desktopApi();
    if (api && resultId) {
      await response.arrayBuffer(); // drain; the desktop shell keeps its own copy
      showResult({ filename, detail, resultId });
      await saveDesktopResult(resultId, filename, detail);
    } else {
      const blob = await response.blob();
      downloadBlob(blob, filename);
      showResult({ filename, detail: [detail, "İndirme başladı."].filter(Boolean).join(" · ") });
    }
  } catch (error) {
    showMessage(error.message);
  } finally {
    setBusy(false);
  }
});

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = el("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

async function saveDesktopResult(resultId, filename, detail) {
  const api = desktopApi();
  if (!api) return;
  const outcome = await api.save_result(resultId);
  if (outcome?.saved) {
    lastSaved = outcome.path;
    showResult({ filename: outcome.name, detail: [detail, outcome.path].filter(Boolean).join(" · "), saved: true });
  } else if (outcome?.error) {
    showMessage(outcome.error);
    showResult({ filename, detail: "Kaydedilmedi.", resultId });
  } else {
    showResult({ filename, detail: "Kaydetme iptal edildi. Hazır dosya bekliyor.", resultId });
  }
}

/* ───────────── Result & messages ───────────── */
function showResult({ filename, detail = "", resultId = null, saved = false }) {
  $("#result-title").textContent = saved ? `${filename} kaydedildi` : `${filename} hazır`;
  $("#result-detail").textContent = detail;
  $("#result-detail").title = detail;
  const save = $("#result-save");
  save.hidden = !resultId;
  save.onclick = resultId ? () => saveDesktopResult(resultId, filename, "") : null;
  $("#result-reveal").hidden = !saved;
  $("#result-open").hidden = !saved;
  resultBox.hidden = false;
  resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

$("#result-reveal").addEventListener("click", () => lastSaved && desktopApi()?.reveal(lastSaved));
$("#result-open").addEventListener("click", () => lastSaved && desktopApi()?.open(lastSaved));

function hideResult() {
  resultBox.hidden = true;
}

function showMessage(text, success = false) {
  message.textContent = text;
  message.classList.toggle("success", success);
  message.hidden = false;
}

function hideMessage() {
  message.hidden = true;
  message.classList.remove("success");
}

/* ───────────── Theme ───────────── */
function applyTheme(choice) {
  if (choice === "light" || choice === "dark") document.documentElement.dataset.theme = choice;
  else delete document.documentElement.dataset.theme;
  document.querySelectorAll("[data-theme-choice]").forEach((button) => {
    button.setAttribute("aria-checked", String(button.dataset.themeChoice === (choice || "system")));
  });
}
document.querySelectorAll("[data-theme-choice]").forEach((button) => {
  button.addEventListener("click", () => {
    const choice = button.dataset.themeChoice;
    try {
      if (choice === "system") localStorage.removeItem("whp-theme");
      else localStorage.setItem("whp-theme", choice);
    } catch { /* storage unavailable */ }
    applyTheme(choice);
  });
});
try { applyTheme(localStorage.getItem("whp-theme") || "system"); } catch { applyTheme("system"); }

/* ───────────── Keyboard shortcuts ───────────── */
const modLabel = isMac ? "⌘" : "Ctrl";
["#mod-key", "#mod-key-2"].forEach((selector) => { $(selector).textContent = modLabel; });

document.addEventListener("keydown", (event) => {
  const mod = isMac ? event.metaKey : event.ctrlKey;
  const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || "") && document.activeElement.type !== "file";
  if (mod && event.key.toLowerCase() === "o") {
    event.preventDefault();
    if (!busy) fileInput.click();
  } else if (mod && event.key === "Enter") {
    event.preventDefault();
    form.requestSubmit();
  } else if (mod && /^[1-6]$/.test(event.key)) {
    event.preventDefault();
    selectTool(toolButtons[Number(event.key) - 1].dataset.tool);
  } else if (event.key === "Escape" && state.replaceIndex !== null) {
    cancelReplace();
    renderSequence();
  } else if (!typing && !mod && !event.altKey && /^[1-6]$/.test(event.key) && document.activeElement?.closest?.(".tools")) {
    selectTool(toolButtons[Number(event.key) - 1].dataset.tool);
  }
});

/* ───────────── Boot ───────────── */
fetch("/api/health")
  .then((response) => response.json())
  .then((body) => { $("#app-version").textContent = `Sürüm ${body.version}`; })
  .catch(() => {});

// PDFs passed on the command line / "Open with…" are loaded automatically.
async function loadStartupFiles() {
  try {
    const list = await (await fetch("/api/startup-files")).json();
    if (!list.length) return;
    const files = await Promise.all(list.map(async ({ index, name }) => {
      const blob = await (await fetch(`/api/startup-files/${index}`)).blob();
      return new File([blob], name, { type: "application/pdf", lastModified: Date.now() });
    }));
    if (files.length === 1) selectTool("organize");
    addFiles(files);
  } catch { /* nothing to preload */ }
}

renderAll();
loadStartupFiles();
