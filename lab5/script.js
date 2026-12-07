class UserData {
    constructor(username, email, password) {
        this.username = username;
        this.email = email;
        this.password = password;
        this.date = new Date().toLocaleString();
    }

    printToConsole() {
        console.log("Данные нового пользователя");
        console.log(`Имя: ${this.username}`);
        console.log(`Почта: ${this.email}`);
        console.log(`Пароль: ${this.password}`);
        console.log(`Время регистрации ${this.date}`);
    }
}

const regForm = document.getElementById("form");
const submitButton = document.getElementById("submit-btn");
const API = "http://localhost:3000";
const REFRESH_MS = 5 * 60 * 1000;


if(regForm) {
    regForm.addEventListener("submit", function(event) {
    event.preventDefault();
    const username = document.getElementById("username").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const newUser = new UserData(username, email, password);

    newUser.printToConsole();

    window.location.href = "main_screen.html";
});
}


const authForm = document.getElementById("auth-form");

if (authForm) {
    authForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const username = document.getElementById("username").value;
        const password = document.getElementById("password").value;

        const user = new UserData(username, "", password);

        user.printToConsole();

        window.location.href = "main_screen.html";
    });
}



const rules = {
  username: v => v.trim().length >= 3 || "Минимум 3 символа",
  email:    v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Введите почту вида example@gmail.com",
  password: v => v.length >= 6 || "Минимум 6 символов"
};

function validateField(input) {
  const rule = rules[input.id];
  if (!rule) return true;
  const result = rule(input.value);
  const ok = result === true;
  const hint = document.getElementById(`${input.id}-hint`);
  if (hint) hint.textContent = ok ? "" : result;
  input.parentElement.classList.toggle("input--invalid", !ok);
  input.parentElement.classList.toggle("input--valid", ok);
  return ok;
}

function validateForm(form) {
  const inputs = [...form.querySelectorAll("input")];
  return inputs.map(validateField).every(Boolean);
}

document.querySelectorAll("form input").forEach(input => {
  input.addEventListener("input", () => validateField(input));
  input.addEventListener("blur",  () => validateField(input));
});

async function postJson(path, payload) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error(`Ошибка сервера: ${res.status}`);
  return res.json();
}

function bindForm(form, path, buildPayload) {
  if (!form) return;
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!validateForm(form)) return;
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    try {
      await postJson(path, buildPayload());
      window.location.href = "main_screen.html";
    } catch (err) {
      showFormError(form, "Не удалось отправить данные. Попробуйте позже.");
    } finally {
      btn.disabled = false;
    }
  });
}

bindForm(document.getElementById("form"), "/register", () => new UserData(
  username.value, email.value, password.value));
bindForm(document.getElementById("auth-form"), "/login", () => ({
  username: username.value, password: password.value }));


async function loadFriends() {
  const body = document.getElementById("friends-body");
  const status = document.getElementById("friends-status");
  if (!body) return;
  status.textContent = "Загрузка…";
  try {
    const res = await fetch(`${API}/friends`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { data } = await res.json();
    body.replaceChildren(...data.map(renderFriendRow));
    status.textContent = `Обновлено: ${new Date().toLocaleTimeString()}`;
  } catch (err) {
    status.textContent = "Не удалось загрузить список друзей. Проверьте, что сервер запущен.";
  }
}

function renderFriendRow(friend) {
  const tr = document.createElement("tr");

  const nameTd = document.createElement("td");
  nameTd.className = "name-col";
  const img = document.createElement("img");
  img.src = friend.avatar;
  img.alt = `Аватар ${friend.name}`;
  img.className = "avatar";
  const nameSpan = document.createElement("span");
  nameSpan.className = "post-author-name";
  nameSpan.textContent = friend.name;
  nameTd.append(img, nameSpan);

  const statusTd = document.createElement("td");
  statusTd.className = "status-col";
  statusTd.textContent = friend.online ? "В сети" : "Не в сети";

  const cityTd = document.createElement("td");
  cityTd.className = "city-col";
  cityTd.textContent = friend.city;

  const actionTd = document.createElement("td");
  actionTd.className = "action-col";
  const link = document.createElement("a");
  link.href = "messages.html";
  link.textContent = "Написать";
  actionTd.append(link);

  tr.append(nameTd, statusTd, cityTd, actionTd);
  return tr;
}

if (document.getElementById("friends-body")) {
    loadFriends();
    setInterval(loadFriends, REFRESH_MS);
}