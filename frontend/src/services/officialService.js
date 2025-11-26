// src/services/officialService.js
import api from "./api";

export const getAssignedApplications = () => {
  return api.get("/official/assigned");
};

export const updateApplicationStatus = (appId, status) => {
  return api.put(`/official/update-status/${appId}`, { status });
};

export const assignApplication = (appId, officialId) => {
  return api.post("/official/assign", { appId, officialId });
};

export const getAssignmentQueue = () => {
  return api.get("/official/queue");
};