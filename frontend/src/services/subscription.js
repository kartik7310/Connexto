import { apiEndpoints, baseUrl } from "../utils/constants";
import axios from "axios";

const pending = new Map();

export default {
  async createOrder(planId) {
    const { data } = await axios.post(baseUrl + apiEndpoints.createOrder, { planId }, { withCredentials: true });
    return data;
  },

  confirm(sessionId) {
    if (!pending.has(sessionId)) {
      const request = axios.post(baseUrl + "/payment/confirm", { sessionId }, {
        withCredentials: true, timeout: 30000,
      }).then(response => response.data).finally(() => pending.delete(sessionId));
      pending.set(sessionId, request);
    }
    return pending.get(sessionId);
  },
};
