const NodeCache = require('node-cache');
// Cache instances with a standard TTL of 60 minutes (3600 seconds)
const appCache = new NodeCache({ stdTTL: 3600, checkperiod: 600 });

/**
 * Cache Wrapper utility for generic get/set operations
 */
const getCache = (key) => appCache.get(key);

const setCache = (key, value, ttl = 3600) => appCache.set(key, value, ttl);

module.exports = {
    getCache,
    setCache
};
