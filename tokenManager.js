
const STORAGE_KEY = "gitlab_token";

function saveToken(token) {
  localStorage.setItem(STORAGE_KEY, token);
}

function getToken() {
  return localStorage.getItem(STORAGE_KEY) || "";
}

function clearToken() {
  localStorage.removeItem(STORAGE_KEY);
}
