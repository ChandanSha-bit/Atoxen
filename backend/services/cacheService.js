const NodeCache = require('node-cache');

// Cache with 10-minute TTL
const cache = new NodeCache({ stdTTL: 600, checkperiod: 120 });

/**
 * Generate a cache key from OCR text (first 200 chars, normalized)
 */
function makeCacheKey(text) {
  return 'scan_' + text.toLowerCase().replace(/\s+/g, '').slice(0, 200);
}

function get(key)        { return cache.get(key); }
function set(key, value) { return cache.set(key, value); }
function del(key)        { return cache.del(key); }
function flush()         { return cache.flushAll(); }
function stats()         { return cache.getStats(); }

module.exports = { makeCacheKey, get, set, del, flush, stats };
