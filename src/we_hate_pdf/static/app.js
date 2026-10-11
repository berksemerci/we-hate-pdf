const configs = {
  merge: {
    step: "01 / BİRLEŞTİR",
    title: "PDF’lerini birleştir",
    description: "Dosyaları istediğin sıraya getir; tek ve temiz bir PDF oluştur.",
    button: "PDF’LERİ BİRLEŞTİR",
    endpoint: "/api/merge",
    multiple: true,
    minFiles: 2,
    maxFiles: 30,
    queueTitle: "Birleştirme sırası",
    queueHelp: "Kartları sürükle veya okları kullan; çıktı bu sırayla oluşur.",
  },
  split: {
    step: "02 / AKILLI BÖL",
    title: "PDF’i istediğin gibi böl",
    description: "Her sayfayı ayır, eşit parçalar oluştur veya kendi kesim noktalarını belirle.",
    button: "PDF’İ BÖL",
    endpoint: "/api/split",
    multiple: false,
    queueTitle: "Kaynak belge",
    queueHelp: "Bölmek istediğin tek PDF dosyası.",
  },
  organize: {
    step: "03 / SAYFA DÜZENLE",
    title: "Yeni sayfa akışını oluştur",
    description: "Sayfaları çıkar, çoğalt, değiştir veya başka PDF’lerden yenilerini ekle.",
    button: "YENİ PDF’İ OLUŞTUR",
    endpoint: "/api/organize",
    multiple: true,
    maxFiles: 10,
    queueTitle: "Kaynak belgeler",
    queueHelp: "Sayfa havuzunda kullanacağın PDF dosyaları.",
  },
  compress: {
    step: "04 / PDF SIKIŞTIR",
    title: "PDF boyutunu küçült",
    description: "Görüntüleri akıllıca yeniden örnekle, tekrar eden verileri temizle ve daha hafif bir PDF oluştur.",
    button: "PDF’İ SIKIŞTIR",
    endpoint: "/api/compress",
    multiple: false,
    queueTitle: "Sıkıştırılacak belge",
    queueHelp: "Metin ve sayfa yapısı korunurken görseller optimize edilir.",
  },
  word: {
    step: "05 / WORD’E AKTAR",
    title: "PDF’i Word’e aktar",
    description: "Okunabilir metni sayfa sınırlarını koruyarak düzenlenebilir DOCX’e çıkar.",
    button: "WORD’E DÖNÜŞTÜR",
    endpoint: "/api/convert/word",
    multiple: false,
    queueTitle: "Kaynak belge",
    queueHelp: "Word’e dönüştürülecek PDF dosyası.",
  },
  excel: {
    step: "06 / EXCEL’E AKTAR",
    title: "PDF tablolarını Excel’e aktar",
    description: "Algılanan tabloları ayrı çalışma sayfalarıyla düzenlenebilir XLSX’e çıkar.",
    button: "EXCEL’E DÖNÜŞTÜR",
    endpoint: "/api/convert/excel",
    multiple: false,
    queueTitle: "Kaynak belge",
    queueHelp: "Tabloları çıkarılacak PDF dosyası.",
  },
};

const sourceColors = ["#ff513e", "#3478d4", "#2b8a62", "#9b5de5", "#d88318", "#cf3f78", "#59715a", "#6858cf", "#168b9c", "#8a5a38"];

const form = document.querySelector("#upload-form");
const fileInput = document.querySelector("#file-input");
const dropzone = document.querySelector("#dropzone");
const fileList = document.querySelector("#file-list");
const queueSection = document.querySelector("#queue-section");
const splitOptions = document.querySelector("#split-options");
const organizeOptions = document.querySelector("#organize-options");
const conversionOptions = document.querySelector("#conversion-options");
const compressionOptions = document.querySelector("#compression-options");
const sourceLibrary = document.querySelector("#source-library");
const pageSequence = document.querySelector("#page-sequence");
const splitPreview = document.querySelector("#split-preview-text");
const selectionSummary = document.querySelector("#selection-summary");
const replaceNotice = document.querySelector("#replace-notice");
const submit = document.querySelector("#submit-button");
const buttonLabel = document.querySelector("#button-label");
const message = document.querySelector("#message");
const toolButtons = [...document.querySelectorAll(".tool")];

let currentTool = "merge";
let nextFileId = 1;
let draggedFileId = null;
let draggedPageIndex = null;
const state = {
  files: [],
  metadata: new Map(),
  outputPages: [],
  splitMode: "every",
  conversionMode: "fidelity",
  compressionLevel: "balanced",
  replaceIndex: null,
};

toolButtons.forEach((button, index) => {
  button.addEventListener("click", () => selectTool(button.dataset.tool));
  button.addEventListener("keydown", (event) => {
    let targetIndex = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") targetIndex = (index + 1) % toolButtons.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") targetIndex = (index - 1 + toolButtons.length) % toolButtons.length;
    if (event.key === "Home") targetIndex = 0;
    if (event.key === "End") targetIndex = toolButtons.length - 1;
    if (targetIndex === null) return;
    event.preventDefault();
    toolButtons[targetIndex].focus();
  });
});

document.querySelectorAll("[data-split-mode]").forEach((button) => {
  button.addEventListener("click", () => setSplitMode(button.dataset.splitMode));
});

document.querySelectorAll("[data-conversion-mode]").forEach((button) => {
  button.addEventListener("click", () => setConversionMode(button.dataset.conversionMode));
});

document.querySelectorAll("[data-compression-level]").forEach((button) => {
  button.addEventListener("click", () => setCompressionLevel(button.dataset.compressionLevel));
});

["#chunk-size", "#split-after", "#custom-groups"].forEach((selector) => {
  document.querySelector(selector).addEventListener("input", () => {
    updateSplitPreview();
    updateSubmitState();
  });
});

document.querySelector("#clear-files").addEventListener("click", clearFiles);
document.querySelector("#clear-pages").addEventListener("click", () => {
  state.outputPages = [];
  cancelReplace();
  renderSequence();
  updateSubmitState();
});
document.querySelector("#reverse-pages").addEventListener("click", () => {
  state.outputPages.reverse();
  cancelReplace();
  renderSequence();
});
document.querySelector("#cancel-replace").addEventListener("click", cancelReplace);

function selectTool(tool) {
  currentTool = tool;
  const config = configs[tool];
  toolButtons.forEach((button) => {
    const active = button.dataset.tool === tool;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
    button.tabIndex = active ? 0 : -1;
  });
  form.setAttribute("aria-labelledby", `tool-${tool}`);
  document.querySelector("#step-label").textContent = config.step;
  document.querySelector("#panel-title").textContent = config.title;
  document.querySelector("#panel-description").textContent = config.description;
  document.querySelector("#queue-title").textContent = config.queueTitle;
  document.querySelector("#queue-help").textContent = config.queueHelp;
  buttonLabel.textContent = config.button;
  fileInput.multiple = config.multiple;
  splitOptions.hidden = tool !== "split";
  organizeOptions.hidden = tool !== "organize";
  conversionOptions.hidden = tool !== "word";
  compressionOptions.hidden = tool !== "compress";
  clearFiles();
  hideMessage();
}

fileInput.addEventListener("change", () => {
  addFiles([...fileInput.files]);
  fileInput.value = "";
});

["dragenter", "dragover"].forEach((eventName) => {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.add("dragging");
  });
});

["dragleave", "drop"].forEach((eventName) => {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.remove("dragging");
  });
});

dropzone.addEventListener("drop", (event) => addFiles([...event.dataTransfer.files]));

function addFiles(incomingFiles) {
  const pdfs = incomingFiles.filter((file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
  if (!pdfs.length) {
    showMessage("Lütfen PDF biçiminde bir dosya seç.");
    return;
  }
  const config = configs[currentTool];
  const existingKeys = config.multiple
    ? new Set(state.files.map(({ file }) => `${file.name}:${file.size}:${file.lastModified}`))
    : new Set();
  const uniquePdfs = pdfs.filter((file) => !existingKeys.has(`${file.name}:${file.size}:${file.lastModified}`));
  if (!config.multiple) clearFiles(false);
  const available = config.maxFiles ? Math.max(0, config.maxFiles - state.files.length) : uniquePdfs.length;
  const selected = (config.multiple ? uniquePdfs.slice(0, available) : uniquePdfs.slice(0, 1));
  const wasEmpty = state.files.length === 0;
  const entries = selected.map((file) => ({ id: nextFileId++, file }));
  state.files.push(...entries);
  if (config.maxFiles && uniquePdfs.length > available) {
    showMessage(`Bu araçta tek seferde en fazla ${config.maxFiles} PDF kullanılabilir.`);
  } else {
    hideMessage();
  }
  renderAll();
  if (currentTool === "split" || currentTool === "organize") {
    entries.forEach((entry, index) => loadPageCount(entry, wasEmpty && index === 0));
  }
}

async function loadPageCount(entry, seedOutput = false) {
  state.metadata.set(entry.id, { status: "loading" });
  renderAll();
  const data = new FormData();
  data.append("file", entry.file);
  try {
    const response = await fetch("/api/page-count", { method: "POST", body: data });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.detail || "Sayfa sayısı okunamadı.");
    if (!state.files.some((item) => item.id === entry.id)) return;
    state.metadata.set(entry.id, { status: "ready", pages: body.pages });
    if (currentTool === "organize" && seedOutput && state.outputPages.length === 0) {
      state.outputPages = Array.from({ length: body.pages }, (_, index) => ({ fileId: entry.id, page: index + 1 }));
    }
  } catch (error) {
    if (!state.files.some((item) => item.id === entry.id)) return;
    state.metadata.set(entry.id, { status: "error", error: error.message });
    showMessage(`${entry.file.name}: ${error.message}`);
  }
  renderAll();
}

function clearFiles(render = true) {
  state.files = [];
  state.metadata.clear();
  state.outputPages = [];
  state.replaceIndex = null;
  fileInput.value = "";
  if (render) {
    renderAll();
    hideMessage();
  }
}

function removeFile(id) {
  state.files = state.files.filter((entry) => entry.id !== id);
  state.metadata.delete(id);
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
  const sourceIndex = state.files.findIndex((entry) => entry.id === sourceId);
  const targetIndex = state.files.findIndex((entry) => entry.id === targetId);
  if (sourceIndex < 0 || targetIndex < 0) return;
  const [entry] = state.files.splice(sourceIndex, 1);
  state.files.splice(targetIndex, 0, entry);
  renderAll();
}

function renderAll() {
  renderFiles();
  renderSourceLibrary();
  renderSequence();
  updateSplitPreview();
  updateSummary();
  updateSubmitState();
}

function renderFiles() {
  queueSection.hidden = state.files.length === 0;
  fileList.replaceChildren();
  state.files.forEach((entry, index) => {
    const metadata = state.metadata.get(entry.id);
    const card = document.createElement("div");
    card.className = "file-card";
    card.draggable = Boolean(configs[currentTool].multiple && state.files.length > 1);
    card.dataset.fileId = entry.id;

    const handle = document.createElement("span");
    handle.className = "drag-handle";
    handle.textContent = card.draggable ? "⠿" : "·";
    handle.setAttribute("aria-hidden", "true");

    const number = document.createElement("span");
    number.className = "file-number";
    number.textContent = String(index + 1).padStart(2, "0");

    const info = document.createElement("span");
    info.className = "file-info";
    const name = document.createElement("strong");
    name.textContent = entry.file.name;
    const size = document.createElement("small");
    size.textContent = formatBytes(entry.file.size);
    info.append(name, size);

    const badge = document.createElement("span");
    badge.className = "page-badge";
    if (metadata?.status === "ready") badge.textContent = `${metadata.pages} SAYFA`;
    else if (metadata?.status === "loading") badge.textContent = "OKUNUYOR…";
    else if (metadata?.status === "error") badge.textContent = "OKUNAMADI";
    else badge.textContent = currentTool === "merge" ? "PDF" : "HAZIR";

    const actions = document.createElement("span");
    actions.className = "file-actions";
    actions.append(
      iconButton("↑", "Yukarı taşı", () => moveFile(entry.id, -1), index === 0 || !configs[currentTool].multiple),
      iconButton("↓", "Aşağı taşı", () => moveFile(entry.id, 1), index === state.files.length - 1 || !configs[currentTool].multiple),
      iconButton("×", "Listeden çıkar", () => removeFile(entry.id)),
    );
    card.append(handle, number, info, badge, actions);

    card.addEventListener("dragstart", (event) => {
      draggedFileId = entry.id;
      card.classList.add("dragging-card");
      event.dataTransfer.effectAllowed = "move";
    });
    card.addEventListener("dragend", () => {
      draggedFileId = null;
      document.querySelectorAll(".file-card").forEach((item) => item.classList.remove("dragging-card", "drag-over"));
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
      reorderFile(draggedFileId, entry.id);
    });
    fileList.append(card);
  });
}

function iconButton(text, label, handler, disabled = false) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "icon-button";
  button.textContent = text;
  button.title = label;
  button.setAttribute("aria-label", label);
  button.disabled = disabled;
  button.addEventListener("click", handler);
  return button;
}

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

function setConversionMode(mode) {
  state.conversionMode = mode;
  document.querySelectorAll("[data-conversion-mode]").forEach((button) => {
    const active = button.dataset.conversionMode === mode;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function setCompressionLevel(level) {
  state.compressionLevel = level;
  document.querySelectorAll("[data-compression-level]").forEach((button) => {
    const active = button.dataset.compressionLevel === level;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function getSplitGroups(validate = false) {
  const entry = state.files[0];
  const pageCount = entry ? state.metadata.get(entry.id)?.pages : null;
  if (!pageCount) {
    if (validate) throw new Error("Önce sayfa sayısının okunmasını bekle.");
    return null;
  }
  if (state.splitMode === "every") {
    return Array.from({ length: pageCount }, (_, index) => String(index + 1)).join("; ");
  }
  if (state.splitMode === "chunk") {
    const size = Number.parseInt(document.querySelector("#chunk-size").value, 10);
    if (!Number.isInteger(size) || size < 1) throw new Error("Sayfa adedi 1 veya daha büyük olmalı.");
    const groups = [];
    for (let start = 1; start <= pageCount; start += size) {
      const end = Math.min(pageCount, start + size - 1);
      groups.push(start === end ? String(start) : `${start}-${end}`);
    }
    return groups.join("; ");
  }
  if (state.splitMode === "after") {
    const raw = document.querySelector("#split-after").value.trim();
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
  const custom = document.querySelector("#custom-groups").value.trim();
  if (!custom) throw new Error("En az bir özel sayfa grubu yaz.");
  return custom;
}

function updateSplitPreview() {
  if (currentTool !== "split") return;
  const entry = state.files[0];
  const metadata = entry ? state.metadata.get(entry.id) : null;
  if (!entry) {
    splitPreview.textContent = "Bir PDF seçtiğinde plan burada görünecek.";
    return;
  }
  if (metadata?.status === "loading") {
    splitPreview.textContent = "Belgenin sayfa sayısı okunuyor…";
    return;
  }
  if (metadata?.status === "error") {
    splitPreview.textContent = "Belge okunamadığı için çıktı planı oluşturulamadı.";
    return;
  }
  try {
    const groups = getSplitGroups();
    if (!groups) return;
    const pieces = groups.split(";").map((part) => part.trim()).filter(Boolean);
    splitPreview.textContent = `${metadata.pages} sayfalık belge → ${pieces.length} ayrı PDF · ${pieces.join("  |  ")}`;
  } catch (error) {
    splitPreview.textContent = error.message;
  }
}

function renderSourceLibrary() {
  if (currentTool !== "organize") return;
  sourceLibrary.replaceChildren();
  if (!state.files.length) {
    const empty = document.createElement("div");
    empty.className = "source-loading";
    empty.textContent = "Kaynak sayfaları görmek için en az bir PDF ekle.";
    sourceLibrary.append(empty);
    return;
  }
  state.files.forEach((entry, fileIndex) => {
    const metadata = state.metadata.get(entry.id);
    const documentCard = document.createElement("article");
    documentCard.className = "source-document";
    documentCard.style.setProperty("--source-color", sourceColors[fileIndex % sourceColors.length]);

    const head = document.createElement("header");
    head.className = "source-document-head";
    const dot = document.createElement("span");
    dot.className = "source-color";
    const name = document.createElement("strong");
    name.textContent = `${fileIndex + 1}. ${entry.file.name}`;
    const detail = document.createElement("small");
    detail.textContent = metadata?.status === "ready" ? `${metadata.pages} sayfa` : metadata?.status === "error" ? "okunamadı" : "okunuyor…";
    head.append(dot, name, detail);
    if (metadata?.status === "ready") {
      const addAll = document.createElement("button");
      addAll.type = "button";
      addAll.className = "add-all";
      addAll.textContent = "TÜMÜNÜ EKLE +";
      addAll.addEventListener("click", () => {
        const pages = Array.from({ length: metadata.pages }, (_, page) => ({ fileId: entry.id, page: page + 1 }));
        if (state.replaceIndex !== null && pages.length) {
          state.outputPages.splice(state.replaceIndex, 1, pages[0]);
          cancelReplace();
          state.outputPages.push(...pages.slice(1));
        } else {
          state.outputPages.push(...pages);
        }
        renderSequence();
        updateSubmitState();
      });
      head.append(addAll);
    }
    documentCard.append(head);

    if (metadata?.status === "ready") {
      const pages = document.createElement("div");
      pages.className = "source-pages";
      for (let page = 1; page <= metadata.pages; page += 1) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "source-page";
        button.textContent = page;
        button.title = `${entry.file.name} — sayfa ${page}`;
        button.addEventListener("click", () => addSourcePage(entry.id, page));
        pages.append(button);
      }
      documentCard.append(pages);
    } else {
      const loading = document.createElement("div");
      loading.className = "source-loading";
      loading.textContent = metadata?.status === "error" ? metadata.error : "Sayfalar hazırlanıyor…";
      documentCard.append(loading);
    }
    sourceLibrary.append(documentCard);
  });
}

function addSourcePage(fileId, page) {
  const sourcePage = { fileId, page };
  if (state.replaceIndex !== null) {
    state.outputPages.splice(state.replaceIndex, 1, sourcePage);
    cancelReplace();
  } else {
    state.outputPages.push(sourcePage);
  }
  renderSequence();
  updateSubmitState();
}

function renderSequence() {
  if (currentTool !== "organize") return;
  pageSequence.replaceChildren();
  pageSequence.classList.toggle("empty", state.outputPages.length === 0);
  replaceNotice.hidden = state.replaceIndex === null;
  if (!state.outputPages.length) {
    const empty = document.createElement("p");
    empty.className = "empty-sequence";
    empty.textContent = "Çıktı akışı boş. Yukarıdaki kaynaklardan sayfa ekle; eklediğin sayfalar burada görünür.";
    pageSequence.append(empty);
    return;
  }
  state.outputPages.forEach((sourcePage, index) => {
    const fileIndex = state.files.findIndex((entry) => entry.id === sourcePage.fileId);
    const entry = state.files[fileIndex];
    if (!entry) return;
    const card = document.createElement("article");
    card.className = "page-card";
    if (state.replaceIndex === index) card.classList.add("selected-replace");
    card.draggable = true;
    card.style.setProperty("--source-color", sourceColors[fileIndex % sourceColors.length]);

    const position = document.createElement("span");
    position.className = "page-position";
    position.textContent = String(index + 1).padStart(2, "0");
    const number = document.createElement("strong");
    number.className = "page-number";
    number.textContent = sourcePage.page;
    const source = document.createElement("span");
    source.className = "page-source";
    source.textContent = `${fileIndex + 1}. PDF · S.${sourcePage.page}`;
    source.title = entry.file.name;

    const actions = document.createElement("span");
    actions.className = "page-actions";
    actions.append(
      pageActionButton("⧉", "Sayfayı çoğalt", "duplicate", () => {
        state.outputPages.splice(index + 1, 0, { ...sourcePage });
        renderSequence();
        updateSubmitState();
      }),
      pageActionButton("⇄", "Başka sayfayla değiştir", "replace", () => {
        state.replaceIndex = index;
        renderSequence();
        sourceLibrary.scrollIntoView({ behavior: "smooth", block: "center" });
      }),
      pageActionButton("×", "Sayfayı çıkar", "remove", () => {
        state.outputPages.splice(index, 1);
        cancelReplace();
        renderSequence();
        updateSubmitState();
      }),
    );
    card.append(position, number, source, actions);

    card.addEventListener("dragstart", (event) => {
      draggedPageIndex = index;
      card.classList.add("dragging-page");
      event.dataTransfer.effectAllowed = "move";
    });
    card.addEventListener("dragend", () => {
      draggedPageIndex = null;
      document.querySelectorAll(".page-card").forEach((item) => item.classList.remove("dragging-page", "drag-over"));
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
      reorderPage(draggedPageIndex, index);
    });
    pageSequence.append(card);
  });
}

function pageActionButton(text, label, action, handler) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.title = label;
  button.setAttribute("aria-label", label);
  button.dataset.pageAction = action;
  button.addEventListener("click", handler);
  return button;
}

function reorderPage(sourceIndex, targetIndex) {
  if (sourceIndex === targetIndex) return;
  const [page] = state.outputPages.splice(sourceIndex, 1);
  state.outputPages.splice(targetIndex, 0, page);
  cancelReplace();
  renderSequence();
}

function cancelReplace() {
  state.replaceIndex = null;
  replaceNotice.hidden = true;
}

function updateSummary() {
  if (!state.files.length) {
    selectionSummary.textContent = "Henüz dosya yok";
    return;
  }
  const totalSize = state.files.reduce((sum, entry) => sum + entry.file.size, 0);
  const knownPages = state.files.reduce((sum, entry) => sum + (state.metadata.get(entry.id)?.pages || 0), 0);
  const pageText = knownPages ? ` · ${knownPages} sayfa` : "";
  selectionSummary.textContent = `${state.files.length} dosya · ${formatBytes(totalSize)}${pageText}`;
}

function updateSubmitState() {
  const config = configs[currentTool];
  let enabled = state.files.length >= (config.minFiles || 1);
  if (currentTool === "split") {
    enabled = enabled && state.metadata.get(state.files[0]?.id)?.status === "ready";
    try { if (enabled) getSplitGroups(); } catch { enabled = false; }
  }
  if (currentTool === "organize") {
    enabled = enabled && state.outputPages.length > 0 && state.files.every((entry) => state.metadata.get(entry.id)?.status === "ready");
  }
  submit.disabled = !enabled;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const config = configs[currentTool];
  if (submit.disabled) return;
  const data = new FormData();
  try {
    if (currentTool === "merge" || currentTool === "organize") {
      state.files.forEach((entry) => data.append("files", entry.file));
    } else {
      data.append("file", state.files[0].file);
    }
    if (currentTool === "split") data.append("groups", getSplitGroups(true));
    if (currentTool === "word") {
      data.append("mode", state.conversionMode);
    }
    if (currentTool === "compress") data.append("level", state.compressionLevel);
    if (currentTool === "organize") {
      const composition = state.outputPages.map((page) => {
        const fileIndex = state.files.findIndex((entry) => entry.id === page.fileId);
        if (fileIndex < 0) throw new Error("Çıktı akışındaki bir kaynak dosya artık mevcut değil.");
        return `${fileIndex + 1}:${page.page}`;
      }).join("; ");
      data.append("pages", composition);
    }
  } catch (error) {
    showMessage(error.message);
    return;
  }

  hideMessage();
  submit.disabled = true;
  buttonLabel.textContent = "İŞLENİYOR…";
  form.setAttribute("aria-busy", "true");
  try {
    const response = await fetch(config.endpoint, { method: "POST", body: data });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.detail || "Dosya işlenemedi.");
    }
    const blob = await response.blob();
    const disposition = response.headers.get("content-disposition") || "";
    const filename = disposition.match(/filename="?([^";]+)"?/)?.[1] || "sonuc";
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (currentTool === "compress") {
      const saved = Number(response.headers.get("x-saved-percent") || 0);
      const detail = saved > 0 ? `Dosya boyutu %${saved} küçüldü.` : "Belge zaten optimize edilmişti; boyut artışı önlendi.";
      showMessage(`${detail} İndirme otomatik olarak başladı.`, true);
    } else {
      showMessage("Dosyan hazır. İndirme otomatik olarak başladı.", true);
    }
  } catch (error) {
    showMessage(error.message);
  } finally {
    buttonLabel.textContent = config.button;
    form.removeAttribute("aria-busy");
    updateSubmitState();
  }
});

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${Math.ceil(bytes / 1024)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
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

renderAll();
