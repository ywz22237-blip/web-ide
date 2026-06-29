import client from "./client.js";

export const getFiles = () => client.get("/files").then((r) => r.data);
export const getFile = (id) => client.get(`/files/${id}`).then((r) => r.data);
export const createFile = (data) => client.post("/files", data).then((r) => r.data);
export const saveFile = (id, content) =>
  client.put(`/files/${id}`, { content }).then((r) => r.data);
export const deleteFile = (id) => client.delete(`/files/${id}`).then((r) => r.data);

export const getMessages = () => client.get("/messages").then((r) => r.data);
export const searchMessages = (q) =>
  client.get("/messages/search", { params: { q } }).then((r) => r.data);
