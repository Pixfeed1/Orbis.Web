import { createStore } from 'vuex';

export default createStore({
    state: {
      user: null,
      token: null,
      refreshToken: null, 
    },
    mutations: {
      setUser(state, user) {
        state.user = user;
      },
      setToken(state, { token, refreshToken }) {
        state.token = token;
        state.refreshToken = refreshToken;
        localStorage.setItem('authToken', token); 
        localStorage.setItem('refreshToken', refreshToken);
      },
      clearToken(state) {
        state.token = null;
        state.refreshToken = null; 
        localStorage.removeItem('authToken');
        localStorage.removeItem('refreshToken');
      },
      clearUser(state) {
        state.user = null;
      }
    },
    actions: {
      async initializeToken({ commit }) {
        const token = localStorage.getItem('authToken');
        const refreshToken = localStorage.getItem('refreshToken');
        if (token && refreshToken) {
          commit('setToken', { token, refreshToken });
        }
      },
      setUser({ commit }, user) {
        commit('setUser', user);
      },
      logout({ commit }) {
        commit('clearUser');
        localStorage.removeItem('user');
      },
    },
    getters: {
      getUser(state) {
        return state.user;
      },
      getToken(state) {
        return state.token;
      },      
      getRefreshToken(state) { 
        return state.refreshToken;
      },
    },
  });
  