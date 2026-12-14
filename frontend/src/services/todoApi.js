import axios from "axios";

// Create one reusable Axios client for all requests from React to Django.
const api = axios.create({
  // Use a configured API URL when available; otherwise use the local Django
  // server. Vite exposes frontend environment variables through import.meta.env.
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api",
  // Tell Django that request bodies (such as new or edited todos) are JSON.
  headers: { "Content-Type": "application/json" },
});

// These helper functions keep HTTP details in one place. React components call
// them and receive Axios responses containing the JSON returned by Django.
export const todoApi = {
  // GET /todos/ retrieves the list. Axios turns params into query text, e.g.
  // { completed: true } becomes /todos/?completed=true for the Completed page.
  list: (params = {}) => api.get("/todos/", { params }),
  // POST /todos/ sends the new todo data in the JSON request body.
  create: (data) => api.post("/todos/", data),
  // PATCH /todos/{id}/ updates only the fields included in data, such as
  // { completed: true } when the user checks a task in the React UI.
  update: (id, data) => api.patch(`/todos/${id}/`, data),
  // DELETE /todos/{id}/ asks Django to remove the todo with this ID.
  remove: (id) => api.delete(`/todos/${id}/`),
  // GET /todos/stats/ retrieves counts shown in the overview statistic cards.
  stats: () => api.get("/todos/stats/"),
};

export default api;
