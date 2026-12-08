let _accessToken = null;

export const getAccessToken = () => _accessToken;

export const setAccessToken = (token) => {
  _accessToken = typeof token === "string" && token.length > 0 ? token : null;
};

export const clearAccessToken = () => {
  _accessToken = null;
};
