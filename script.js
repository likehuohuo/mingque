/* ============================================================
   基础登录页交互逻辑
   - 表单校验（邮箱格式 / 密码长度）
   - 显示 / 隐藏密码
   - 提交时模拟登录（前端演示，无后端请求）
   - “记住我” 用 localStorage 记下邮箱
   ============================================================ */

const form = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const emailField = emailInput.closest(".field");
const passwordField = passwordInput.closest(".field");
const emailError = document.getElementById("email-error");
const passwordError = document.getElementById("password-error");
const togglePw = document.getElementById("toggle-pw");
const submitBtn = document.getElementById("submit-btn");
const btnLabel = submitBtn.querySelector(".btn-label");
const spinner = submitBtn.querySelector(".spinner");
const formMsg = document.getElementById("form-msg");
const rememberBox = document.getElementById("remember");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD = 6;

/* ---------- 工具函数 ---------- */

function setError(field, errorEl, message) {
  field.classList.toggle("has-error", Boolean(message));
  field.querySelector(".input-group").classList.toggle("invalid", Boolean(message));
  errorEl.textContent = message || "";
}

function clearMessage() {
  formMsg.textContent = "";
  formMsg.className = "form-msg";
}

function showMessage(text, type) {
  formMsg.textContent = text;
  formMsg.className = `form-msg ${type}`;
}

/* ---------- 校验 ---------- */

function validateEmail() {
  const value = emailInput.value.trim();
  if (!value) {
    setError(emailField, emailError, "请输入邮箱地址");
    return false;
  }
  if (!EMAIL_RE.test(value)) {
    setError(emailField, emailError, "邮箱格式不正确，例如 name@example.com");
    return false;
  }
  setError(emailField, emailError, "");
  return true;
}

function validatePassword() {
  const value = passwordInput.value;
  if (!value) {
    setError(passwordField, passwordError, "请输入密码");
    return false;
  }
  if (value.length < MIN_PASSWORD) {
    setError(passwordField, passwordError, `密码至少需要 ${MIN_PASSWORD} 个字符`);
    return false;
  }
  setError(passwordField, passwordError, "");
  return true;
}

/* 输入时实时清除错误（已出错的字段） */
emailInput.addEventListener("input", () => {
  if (emailField.classList.contains("has-error")) validateEmail();
  clearMessage();
});

passwordInput.addEventListener("input", () => {
  if (passwordField.classList.contains("has-error")) validatePassword();
  clearMessage();
});

/* 失焦时立即校验非空字段 */
emailInput.addEventListener("blur", () => {
  if (emailInput.value.trim()) validateEmail();
});

passwordInput.addEventListener("blur", () => {
  if (passwordInput.value) validatePassword();
});

/* ---------- 显示 / 隐藏密码 ---------- */

const eyeOpen = togglePw.querySelector(".eye-open");
const eyeClosed = togglePw.querySelector(".eye-closed");

togglePw.addEventListener("click", () => {
  const willShow = passwordInput.type === "password";
  passwordInput.type = willShow ? "text" : "password";
  eyeOpen.hidden = willShow;
  eyeClosed.hidden = !willShow;
  togglePw.setAttribute("aria-label", willShow ? "隐藏密码" : "显示密码");
  togglePw.setAttribute("aria-pressed", String(willShow));
  passwordInput.focus();
});

/* ---------- 记住我 ---------- */

const STORAGE_KEY = "demo-login-email";

function loadRememberedEmail() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      emailInput.value = saved;
      rememberBox.checked = true;
    }
  } catch {
    /* localStorage 不可用时静默忽略 */
  }
}

function saveRememberedEmail() {
  try {
    if (rememberBox.checked) {
      localStorage.setItem(STORAGE_KEY, emailInput.value.trim());
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    /* 忽略 */
  }
}

/* ---------- 提交 ---------- */

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();

  const emailOk = validateEmail();
  const passwordOk = validatePassword();

  if (!emailOk || !passwordOk) {
    showMessage("请检查以上表单内容", "error");
    (emailOk ? passwordInput : emailInput).focus();
    return;
  }

  /* 进入加载状态 */
  submitBtn.disabled = true;
  btnLabel.textContent = "登录中…";
  spinner.hidden = false;

  try {
    /* 模拟网络请求（真实项目请替换为 fetch 调用后端接口） */
    await new Promise((resolve) => setTimeout(resolve, 1200));

    /* 模拟失败：演示账号 demo@example.com / 密码错误 */
    if (passwordInput.value === "wrong-password") {
      throw new Error("邮箱或密码不正确，请重试");
    }

    saveRememberedEmail();
    showMessage("登录成功！正在跳转…", "success");
    btnLabel.textContent = "登录成功";

    /* 真实项目中这里通常跳转到首页 */
    // window.location.href = "/dashboard.html";
  } catch (err) {
    showMessage(err.message || "登录失败，请稍后重试", "error");
    btnLabel.textContent = "登录";
    submitBtn.disabled = false;
    spinner.hidden = true;
  }
});

/* ---------- 其他链接 ---------- */

document.getElementById("forgot-link").addEventListener("click", (event) => {
  event.preventDefault();
  showMessage("演示页面：请在此处接入找回密码流程", "error");
});

document.getElementById("signup-link").addEventListener("click", (event) => {
  event.preventDefault();
  showMessage("演示页面：请在此处接入注册页面", "error");
});

/* ---------- 初始化 ---------- */

loadRememberedEmail();
