// subnet.js — Core subnet calculation logic
// All functions are pure: input → output, no DOM touches.

/**
 * Convert a dotted-decimal IP string to a 32-bit unsigned integer.
 * e.g. "192.168.1.0" → 3232235776
 */
function ipToInt(ip) {
  return ip.split(".").reduce((acc, octet) => ((acc << 8) | Number(octet)) >>> 0, 0);
}

/**
 * Convert a 32-bit unsigned integer to dotted-decimal string.
 * e.g. 3232235776 → "192.168.1.0"
 */
function intToIp(n) {
  return [
    (n >>> 24) & 255,
    (n >>> 16) & 255,
    (n >>> 8)  & 255,
     n         & 255,
  ].join(".");
}

/**
 * Convert a 32-bit number to a 32-character binary string (zero-padded).
 * e.g. 3232235776 → "11000000101010000000000100000000"
 */
function toBinary(n) {
  return (n >>> 0).toString(2).padStart(32, "0");
}

/**
 * Validate an IPv4 string.
 * Returns true if valid, false otherwise.
 */
function isValidIP(ip) {
  const octets = ip.trim().split(".");
  if (octets.length !== 4) return false;
  return octets.every((o) => {
    const n = Number(o);
    return /^\d+$/.test(o) && n >= 0 && n <= 255;
  });
}

/**
 * Determine the traditional IP class (A/B/C/D/E).
 */
function getIPClass(ipInt) {
  const first = (ipInt >>> 24) & 255;
  if (first < 128)       return "A";
  if (first < 192)       return "B";
  if (first < 224)       return "C";
  if (first < 240)       return "D (Multicast)";
  return "E (Reserved)";
}

/**
 * Main calculation — given IP string and CIDR prefix, return all subnet info.
 *
 * @param {string} ipStr   e.g. "192.168.1.0"
 * @param {number} prefix  e.g. 24
 * @returns {object} All computed subnet fields, or { error } on bad input.
 */
function calculateSubnet(ipStr, prefix) {
  // --- Validate ---
  if (!isValidIP(ipStr)) return { error: "Invalid IP address. Use dotted-decimal (e.g. 192.168.1.0)." };
  prefix = Number(prefix);
  if (isNaN(prefix) || prefix < 1 || prefix > 30)
    return { error: "Prefix must be between 1 and 30." };

  const ip        = ipToInt(ipStr);
  const hostBits  = 32 - prefix;

  // Subnet mask: push (prefix) 1-bits to the top, rest 0
  const mask      = prefix === 0 ? 0 : (0xffffffff << hostBits) >>> 0;

  // Wildcard mask = inverse of subnet mask
  const wildcard  = (~mask) >>> 0;

  // Network = IP AND mask
  const network   = (ip & mask) >>> 0;

  // Broadcast = network OR wildcard
  const broadcast = (network | wildcard) >>> 0;

  // Usable host range (skip network & broadcast)
  const firstHost = (network + 1) >>> 0;
  const lastHost  = (broadcast - 1) >>> 0;

  const totalAddresses = Math.pow(2, hostBits);
  const usableHosts    = totalAddresses - 2;

  return {
    // Dotted-decimal results
    ip:           intToIp(ip),
    network:      intToIp(network),
    mask:         intToIp(mask),
    wildcard:     intToIp(wildcard),
    broadcast:    intToIp(broadcast),
    firstHost:    intToIp(firstHost),
    lastHost:     intToIp(lastHost),
    ipClass:      getIPClass(ip),

    // Numbers
    prefix,
    hostBits,
    totalAddresses,
    usableHosts,

    // Binary strings (32 chars, no dots)
    ipBin:        toBinary(ip),
    maskBin:      toBinary(mask),
    networkBin:   toBinary(network),
    broadcastBin: toBinary(broadcast),
  };
}
