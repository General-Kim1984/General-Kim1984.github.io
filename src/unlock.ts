// A remembered key is per device and per publication. The passphrase stays in memory.
async function vault(
  id: string,
  action: "read" | "save" | "forget",
  key?: CryptoKey,
) {
  return new Promise<CryptoKey | undefined>((resolve, reject) => {
    const open = indexedDB.open("journal-reader", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("keys");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("keys", "readwrite");
      const store = tx.objectStore("keys");
      const req =
        action === "read"
          ? store.get(id)
          : action === "save"
            ? store.put(key, id)
            : store.delete(id);
      tx.oncomplete = () => {
        db.close();
        resolve(action === "read" ? req.result : undefined);
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}
async function setup(gate: HTMLElement) {
  const version = gate.dataset.seal!,
    id = gate.dataset.post!,
    slotId = id + ":" + version;
  const form = gate.querySelector("form")!,
    status = form.querySelector("p")!,
    button = form.querySelector("button")!;
  const input = form.querySelector<HTMLInputElement>("#pass")!;
  const forget = gate.querySelector<HTMLButtonElement>("#relock")!;
  const enc = new TextEncoder();
  const salt = Uint8Array.from(version.match(/../g)!, (s) => parseInt(s, 16));
  async function derive() {
    const base = await crypto.subtle.importKey(
      "raw",
      enc.encode(input.value),
      "PBKDF2",
      false,
      ["deriveKey"],
    );
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
      base,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"],
    );
  }
  async function decrypt(key: CryptoKey, slot: number) {
    const res = await fetch(
      "/sealed/" + id + "/" + version + "-" + slot + ".bin",
    );
    if (!res.ok) throw Error("network");
    const data = new Uint8Array(await res.arrayBuffer());
    return crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: data.slice(0, 12),
        additionalData: enc.encode(id + ":" + slot),
      },
      key,
      data.subarray(12),
    );
  }
  async function reveal(key: CryptoKey) {
    const doc = JSON.parse(new TextDecoder().decode(await decrypt(key, 0)));
    const article = document.querySelector("article")!;
    article.querySelector("h1")!.textContent = doc.title;
    const prose = article.querySelector<HTMLElement>(".prose")!;
    // Authenticated HTML is sanitized at publication. No Markdown or scripts from the URL.
    prose.innerHTML = doc.html;
    const length = article.querySelector<HTMLElement>("#length")!;
    length.textContent =
      doc.words +
      " 字 · 约 " +
      Math.max(1, Math.ceil(doc.words / 380)) +
      " 分钟";
    length.hidden = false;
    const toc = document.querySelector("#toc")!;
    prose.querySelectorAll("h1,h2,h3").forEach((heading, i) => {
      heading.id = "section-" + i;
      const a = document.createElement("a");
      a.href = "#" + heading.id;
      a.textContent = heading.textContent;
      if (heading.tagName === "H3") a.className = "sub";
      toc.insertBefore(a, toc.lastElementChild);
    });
    article.querySelector(".tags")!.textContent = doc.tags
      .map((t: string) => "#" + t)
      .join("　");
    if (doc.summary) {
      const intro = document.createElement("p");
      intro.textContent = doc.summary;
      length.after(intro);
    }
    if (doc.cover)
      article
        .querySelector("img.cover")!
        .setAttribute("data-photo", String(doc.cover));
    const urls = new Map<string, Promise<string>>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const img = entry.target as HTMLImageElement,
            slot = img.dataset.photo!;
          observer.unobserve(img);
          if (!urls.has(slot))
            urls.set(
              slot,
              decrypt(key, Number(slot)).then((bytes) =>
                URL.createObjectURL(new Blob([bytes], { type: "image/webp" })),
              ),
            );
          urls
            .get(slot)!
            .then((url) => {
              img.src = url;
            })
            .catch(() => {
              img.alt = "图片未能加载，请刷新重试";
            });
        }
      },
      { rootMargin: "1000px" },
    );
    article
      .querySelectorAll("img[data-photo]")
      .forEach((image) => observer.observe(image));
    input.value = "";
    form.hidden = true;
    forget.hidden = false;
    document.dispatchEvent(new Event("journal-unlocked"));
  }
  forget.onclick = async () => {
    try {
      await vault(slotId, "forget");
    } catch {
      alert("无法清除设备记录，请清除本站数据。");
    }
    location.reload();
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = "正在解锁…";
    try {
      const key = await derive();
      await reveal(key);
      if (form.querySelector<HTMLInputElement>("#remember")!.checked)
        await vault(slotId, "save", key).catch(() =>
          alert("已解锁，当前浏览器无法记住解锁状态。"),
        );
    } catch (e) {
      status.textContent =
        e instanceof DOMException && e.name === "OperationError"
          ? "密码不正确或文件已损坏"
          : "暂时无法解锁，请检查网络后重试。";
    } finally {
      button.disabled = false;
    }
  };
  button.disabled = true;
  try {
    const key = await vault(slotId, "read");
    if (key) await reveal(key);
  } catch {
  } finally {
    button.disabled = false;
  }
}
const gate = document.querySelector<HTMLElement>(".gate[data-seal]");
if (gate) setup(gate);
export {};
