const editor = document.querySelector("#editor");
const productView = document.querySelector("#product-view");
const form = document.querySelector("#product-form");
const result = document.querySelector("#result");
const shareUrlInput = document.querySelector("#share-url");
const copyButton = document.querySelector("#copy-button");
const shareButton = document.querySelector("#share-button");

function encodeProduct(product) {
  const bytes = new TextEncoder().encode(JSON.stringify(product));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodeProduct(encoded) {
  const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
  const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function safeUrl(value, allowedProtocols = ["http:", "https:"]) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return allowedProtocols.includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function showProduct(product) {
  if (!product || typeof product.name !== "string" || !product.name.trim()) {
    throw new Error("This product link is incomplete.");
  }
  editor.hidden = true;
  productView.hidden = false;
  document.title = `${product.name} — MarketLink`;

  const card = document.createElement("article");
  card.className = "product-shell";
  const imageUrl = safeUrl(product.image);
  if (imageUrl) {
    const image = document.createElement("img");
    image.className = "product-image";
    image.src = imageUrl;
    image.alt = product.name;
    image.onerror = () => image.remove();
    card.append(image);
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "product-no-image";
    placeholder.textContent = product.name.trim().charAt(0).toUpperCase();
    card.append(placeholder);
  }

  const info = document.createElement("div");
  info.className = "product-info";
  const label = document.createElement("p");
  label.className = "eyebrow";
  label.textContent = "AVAILABLE NOW";
  const title = document.createElement("h1");
  title.textContent = product.name;
  info.append(label, title);
  if (product.price) {
    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = product.price;
    info.append(price);
  }
  if (product.description) {
    const description = document.createElement("p");
    description.className = "product-description";
    description.textContent = product.description;
    info.append(description);
  }
  const destination = safeUrl(product.destination);
  if (destination) {
    const buy = document.createElement("a");
    buy.className = "buy-button";
    buy.href = destination;
    buy.target = "_blank";
    buy.rel = "noopener noreferrer";
    buy.textContent = "Get this product";
    info.append(buy);
  }
  card.append(info);

  const actions = document.createElement("div");
  actions.className = "product-actions";
  const share = document.createElement("button");
  share.className = "text-button";
  share.type = "button";
  share.textContent = "Share this product ↗";
  share.addEventListener("click", () => shareLink(location.href));
  actions.append(share);
  productView.replaceChildren(card, actions);
}

async function shareLink(url) {
  if (window.NativeShare) {
    window.NativeShare.share(url);
    return;
  }
  if (navigator.share) {
    await navigator.share({ title: "Check out this product", url });
    return;
  }
  await navigator.clipboard.writeText(url);
  alert("Product link copied.");
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const fields = new FormData(form);
  const image = safeUrl(fields.get("image"), ["https:"]);
  const destination = safeUrl(fields.get("destination"));
  if (fields.get("image") && !image) {
    form.elements.image.setCustomValidity("Enter a valid https image URL.");
    form.elements.image.reportValidity();
    return;
  }
  form.elements.image.setCustomValidity("");
  if (fields.get("destination") && !destination) {
    form.elements.destination.setCustomValidity("Enter a valid http or https destination URL.");
    form.elements.destination.reportValidity();
    return;
  }
  form.elements.destination.setCustomValidity("");

  const product = {
    name: fields.get("name").trim(),
    price: fields.get("price").trim(),
    description: fields.get("description").trim(),
    image,
    destination,
  };
  const url = new URL(location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("p", encodeProduct(product));
  shareUrlInput.value = url.href;
  document.querySelector("#preview-link").href = url.href;
  result.hidden = false;
});

form.elements.image.addEventListener("input", event => event.target.setCustomValidity(""));
form.elements.destination.addEventListener("input", event => event.target.setCustomValidity(""));

copyButton.addEventListener("click", async () => {
  await navigator.clipboard.writeText(shareUrlInput.value);
  copyButton.textContent = "Copied!";
  window.setTimeout(() => { copyButton.textContent = "Copy link"; }, 1600);
});

shareButton.addEventListener("click", () => shareLink(shareUrlInput.value));

const encoded = new URLSearchParams(location.search).get("p");
if (encoded) {
  try {
    showProduct(decodeProduct(encoded));
  } catch {
    editor.hidden = true;
    productView.hidden = false;
    const message = document.createElement("div");
    message.className = "not-found";
    message.textContent = "This product link is invalid or incomplete.";
    productView.replaceChildren(message);
  }
}
