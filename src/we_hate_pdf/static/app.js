const configs = {
  merge: {
    title: "PDF’lerini birleştir",
    description: "Dosyalar, seçtiğin sırayla tek bir PDF’e dönüşür.",
    button: "PDF’LERİ BİRLEŞTİR",
    endpoint: "/api/merge",
    multiple: true,
    minFiles: 2,
  },
  split: {
    title: "PDF’i parçalara böl",
    description: "Her sayfa grubunu ayrı bir PDF olarak ZIP içinde indir.",
    button: "PDF’İ BÖL",
    endpoint: "/api/split",
    field: "groups",
    label: "Sayfa grupları",
    placeholder: "1-3; 4-6; 7",
    help: "Grupları noktalı virgülle ayır. Örnek: 1-3; 4,6; 5",
  },
  organize: {
    title: "Sayfaları düzenle",
    description: "İstediğin sayfaları seç, sırala veya aynı sayfayı çoğalt.",
    button: "YENİ PDF’İ OLUŞTUR",
    endpoint: "/api/organize",
    multiple: true,
    field: "pages",
    label: "Yeni sayfa sırası",
    placeholder: "1:1-3; 2:tümü; 1:7,5,5",
    help: "Dosya:sayfa biçimini kullan. Örnek: 1:1-3; 2:tümü; 1:4-5",
  },
  word: {
    title: "PDF’i Word’e aktar",
    description: "PDF’deki okunabilir metni sayfa düzenli bir DOCX dosyasına çıkar.",
    button: "WORD’E DÖNÜŞTÜR",
    endpoint: "/api/convert/word",
  },
  excel: {
    title: "PDF’i Excel’e aktar",
    description: "Algılanan tabloları ayrı çalışma sayfalarıyla XLSX’e çıkar.",
    button: "EXCEL’E DÖNÜŞTÜR",
    endpoint: "/api/convert/excel",
  },
};

const form = document.querySelector("#upload-form");
const fileInput = document.querySelector("#file-input");
const dropzone = document.querySelector("#dropzone");
const fileList = document.querySelector("#file-list");
const options = document.querySelector("#options");
const rangeInput = document.querySelector("#range-input");
const rangeLabel = document.querySelector("#range-label");
const rangeHelp = document.querySelector("#range-help");
const submit = document.querySelector("#submit-button");
const message = document.querySelector("#message");
let currentTool = "merge";

document.querySelectorAll(".tool").forEach((button) => {
  button.addEventListener("click", () => selectTool(button.dataset.tool));
});

function selectTool(tool) {
  currentTool = tool;
  const config = configs[tool];
  document.querySelectorAll(".tool").forEach((button) => {
    const active = button.dataset.tool === tool;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });
  document.querySelector("#panel-title").textContent = config.title;
  document.querySelector("#panel-description").textContent = config.description;
  document.querySelector("#button-label").textContent = config.button;
  fileInput.multiple = Boolean(config.multiple);
  options.hidden = !config.field;
  rangeInput.required = Boolean(config.field);
  rangeInput.value = "";
  if (config.field) {
    rangeLabel.textContent = config.label;
    rangeInput.placeholder = config.placeholder;
    rangeHelp.textContent = config.help;
  }
  fileInput.value = "";
  renderFiles();
  hideMessage();
}

fileInput.addEventListener("change", renderFiles);
["dragenter", "dragover"].forEach((event) => dropzone.addEventListener(event, (e) => {
  e.preventDefault();
  dropzone.classList.add("dragging");
}));
["dragleave", "drop"].forEach((event) => dropzone.addEventListener(event, (e) => {
  e.preventDefault();
  dropzone.classList.remove("dragging");
}));
dropzone.addEventListener("drop", (event) => {
  const pdfs = [...event.dataTransfer.files].filter((file) => file.name.toLowerCase().endsWith(".pdf"));
  if (!configs[currentTool].multiple && pdfs.length > 1) pdfs.splice(1);
  const transfer = new DataTransfer();
  pdfs.forEach((file) => transfer.items.add(file));
  fileInput.files = transfer.files;
  renderFiles();
});

function renderFiles() {
  const files = [...fileInput.files];
  fileList.replaceChildren(...files.map((file) => {
    const item = document.createElement("div");
    item.className = "file-item";
    const name = document.createElement("span");
    name.textContent = file.name;
    const size = document.createElement("small");
    size.textContent = formatBytes(file.size);
    item.append(name, size);
    return item;
  }));
  submit.disabled = files.length < (configs[currentTool].minFiles || 1);
}

function formatBytes(bytes) {
  return bytes < 1048576 ? `${Math.ceil(bytes / 1024)} KB` : `${(bytes / 1048576).toFixed(1)} MB`;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const config = configs[currentTool];
  const data = new FormData();
  [...fileInput.files].forEach((file) => data.append(config.multiple ? "files" : "file", file));
  if (config.field) data.append(config.field, rangeInput.value);
  hideMessage();
  submit.disabled = true;
  document.querySelector("#button-label").textContent = "İŞLENİYOR…";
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
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showMessage("Hazır! İndirme otomatik olarak başladı.", true);
  } catch (error) {
    showMessage(error.message);
  } finally {
    submit.disabled = fileInput.files.length < (config.minFiles || 1);
    document.querySelector("#button-label").textContent = config.button;
  }
});

function showMessage(text, success = false) {
  message.textContent = text;
  message.classList.toggle("success", success);
  message.hidden = false;
}
function hideMessage() { message.hidden = true; message.classList.remove("success"); }
