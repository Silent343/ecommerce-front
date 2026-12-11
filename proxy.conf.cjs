const target = process.env.LUMA_GATEWAY_URL || 'http://127.0.0.1:8080';

module.exports = {
  '/api/**': { target },
};
