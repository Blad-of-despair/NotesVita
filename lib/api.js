const API_BASE_URL = "/api";

async function callApi(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(data?.error || "Something went wrong");
    error.status = response.status;
    throw error;
  }
  return data;
}

function withQuery(endpoint, filters = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null) params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `${endpoint}?${query}` : endpoint;
}

export const notesApi = {
  getNotes: (filters = {}) => callApi(withQuery("/notes", filters)),
  getNoteById: (id) => callApi(`/notes/${id}`),
  createNote: (noteData) => callApi("/notes", { method: "POST", body: JSON.stringify(noteData) }),
  updateNote: (id, noteData) => callApi(`/notes/${id}`, { method: "PUT", body: JSON.stringify(noteData) }),
  deleteNote: (id) => callApi(`/notes/${id}`, { method: "DELETE" }),
};

export const foldersApi = {
  getFolders: () => callApi("/folders"),
  getFolder: (id) => callApi(`/folders/${id}`),
  createFolder: (folderData) => callApi("/folders", { method: "POST", body: JSON.stringify(folderData) }),
  updateFolder: (id, folderData) => callApi(`/folders/${id}`, { method: "PUT", body: JSON.stringify(folderData) }),
  deleteFolder: (id) => callApi(`/folders/${id}`, { method: "DELETE" }),
};

export const authApi = {
  login: (credentials) => callApi("/auth/login", { method: "POST", body: JSON.stringify(credentials) }),
  register: (userData) => callApi("/auth/register", { method: "POST", body: JSON.stringify(userData) }),
  me: () => callApi("/auth/me"),
  logout: () => callApi("/auth/logout", { method: "POST" }),
};
