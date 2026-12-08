
const workspace = document.getElementById("workspace");
const content = document.getElementById("toolContent");

function showTool(name) {
  workspace.hidden = false;
  workspace.scrollIntoView({ behavior: "smooth" });

  const tools = {
    calculator: `
      <h2>🧮 ماشین حساب</h2>
      <input id="calcInput" placeholder="مثلاً 25+15*2">
      <button onclick="calculate()">محاسبه</button>
      <h3 id="calcResult">نتیجه: —</h3>
    `,
    converter: `
      <h2>📏 تبدیل واحد</h2>
      <input id="unitValue" type="number" placeholder="مقدار">
      <select id="unitType">
        <option value="km">کیلومتر به متر</option>
        <option value="m">متر به سانتی‌متر</option>
        <option value="kg">کیلوگرم به گرم</option>
        <option value="c">سانتی‌گراد به فارنهایت</option>
      </select>
      <button onclick="convertUnit()">تبدیل کن</button>
      <h3 id="unitResult">نتیجه: —</h3>
    `,
    text: `
      <h2>📜 کارگاه متن</h2>
      <textarea id="textInput" placeholder="متنت را اینجا بنویس..."></textarea>
      <p id="textStats">۰ کلمه | ۰ حرف</p>
      <button onclick="countText()">شمارش متن</button>
      <button onclick="copyText()">کپی متن</button>
      <button onclick="clearText()">پاک کردن</button>
    `,
    color: `
      <h2>🎨 انتخاب رنگ</h2>
      <input id="colorInput" type="color" value="#d18aff">
      <div id="colorPreview" style="background:#d18aff"></div>
      <h3 id="hexValue">#D18AFF</h3>
      <button onclick="copyColor()">کپی کد رنگ</button>
    `
  };

  content.innerHTML = tools[name];
  if (name === "text") {
    document.getElementById("textInput").addEventListener("input", countText);
  }
  if (name === "color") {
    document.getElementById("colorInput").addEventListener("input", updateColor);
  }
}

function closeTool() {
  workspace.hidden = true;
}

function calculate() {
  const value = document.getElementById("calcInput").value.trim();
  const result = document.getElementById("calcResult");

  if (!/^[0-9+\-*/().\s]+$/.test(value)) {
    result.textContent = "عبارت نامعتبر است.";
    return;
  }

  try {
    const tokens = value.match(/\d+(?:\.\d+)?|[()+\-*/]/g) || [];
    if (tokens.join("") !== value.replace(/\s/g, "")) throw Error();

    let pos = 0;
    function expression() {
      let n = term();
      while (tokens[pos] === "+" || tokens[pos] === "-") {
        const op = tokens[pos++];
        const b = term();
        n = op === "+" ? n + b : n - b;
      }
      return n;
    }
    function term() {
      let n = factor();
      while (tokens[pos] === "*" || tokens[pos] === "/") {
        const op = tokens[pos++];
        const b = factor();
        if (op === "/" && b === 0) throw Error();
        n = op === "*" ? n * b : n / b;
      }
      return n;
    }
    function factor() {
      if (tokens[pos] === "-") {
        pos++;
        return -factor();
      }
      if (tokens[pos] === "+") {
        pos++;
        return factor();
      }
      if (tokens[pos] === "(") {
        pos++;
        const n = expression();
        if (tokens[pos++] !== ")") throw Error();
        return n;
      }
      const token = tokens[pos++];
      if (!token || !/^\d/.test(token)) throw Error();
      return Number(token);
    }

    const answer = expression();
    if (pos !== tokens.length || !Number.isFinite(answer)) throw Error();
    result.textContent = "نتیجه: " + answer;
  } catch {
    result.textContent = "عبارت ریاضی را بررسی کن.";
  }
}

function convertUnit() {
  const value = Number(document.getElementById("unitValue").value);
  const type = document.getElementById("unitType").value;
  if (!Number.isFinite(value)) return;

  const conversions = {
    km: [value * 1000, "متر"],
    m: [value * 100, "سانتی‌متر"],
    kg: [value * 1000, "گرم"],
    c: [(value * 9 / 5) + 32, "فارنهایت"]
  };

  const [answer, unit] = conversions[type];
  document.getElementById("unitResult").textContent =
    "نتیجه: " + answer + " " + unit;
}

function countText() {
  const text = document.getElementById("textInput").value;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  document.getElementById("textStats").textContent =
    words + " کلمه | " + text.length + " حرف";
}

async function copyText() {
  await navigator.clipboard.writeText(document.getElementById("textInput").value);
  alert("متن کپی شد!");
}

function clearText() {
  document.getElementById("textInput").value = "";
  countText();
}

function updateColor() {
  const color = document.getElementById("colorInput").value;
  document.getElementById("colorPreview").style.background = color;
  document.getElementById("hexValue").textContent = color.toUpperCase();
}

async function copyColor() {
  await navigator.clipboard.writeText(document.getElementById("hexValue").textContent);
  alert("کد رنگ کپی شد!");
}

document.getElementById("themeBtn").addEventListener("click", () => {
  document.body.classList.toggle("light");
});

document.getElementById("search").addEventListener("input", event => {
  const query = event.target.value.trim().toLowerCase();
  document.querySelectorAll(".tool").forEach(tool => {
    tool.hidden = !tool.dataset.name.toLowerCase().includes(query);
  });
});
