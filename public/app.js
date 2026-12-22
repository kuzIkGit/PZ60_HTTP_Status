"use strict";
const endpoint = document.querySelector("#endpoint");
const getButton = document.querySelector("#send-get");
const postButton = document.querySelector("#send-post");
const itemName = document.querySelector("#item-name");
const badge = document.querySelector("#badge");
const statusText = document.querySelector("#status-text");
const responseBody = document.querySelector("#response-body");
const requestInfo = document.querySelector("#request-info");

function showResult(status, payload, ok, extra = "") {
  badge.textContent = String(status);
  badge.className = "badge " + (ok ? "ok" : "error");
  statusText.textContent = ok ? "Запрос выполнен" : "Ошибка HTTP";
  responseBody.textContent =
    typeof payload === "string" ? payload : JSON.stringify(payload, null, 2);
  requestInfo.textContent = extra;
}

async function request(path, options = {}) {
  getButton.disabled = postButton.disabled = true;
  statusText.textContent = "Загрузка…";
  badge.textContent = "…";
  badge.className = "badge";
  responseBody.textContent = "";
  const info = (options.method || "GET") + " " + path;
  requestInfo.textContent = info;
  try {
    const response = await fetch(path, options);
    const payload = response.status === 204 ? "Ответ без тела" : await response.json();
    showResult(response.status, payload, response.ok, info +
      (response.redirected ? " → " + response.url + " (перенаправление)" : " · без перенаправления"));
  } catch (error) {
    showResult("—", error.message, false, info);
    statusText.textContent = error instanceof SyntaxError ? "Некорректный JSON" : "Ошибка сети";
  } finally {
    getButton.disabled = postButton.disabled = false;
  }
}
getButton.addEventListener("click", () => request(endpoint.value));
postButton.addEventListener("click", () => request("/api/items", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name: itemName.value })
}));
