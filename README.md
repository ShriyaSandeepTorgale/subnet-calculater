# Subnet Calculator

A client-side IPv4 subnet calculator built with vanilla HTML, CSS, and JavaScript. Computes all subnet parameters from an IP address and CIDR prefix, with binary visualization and step-by-step arithmetic.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

---

## Overview

Most subnet calculators return answers without explanation. This tool shows the binary arithmetic behind every result — making it useful for students learning IP addressing and subnetting in DCN courses.

**Outputs computed:**
- Network address, subnet mask, broadcast address
- First and last usable host
- Wildcard mask, IP class, usable host count

**Educational outputs:**
- 32-bit binary bit map with network / host bit split visualized
- Binary rows for IP, mask, network, and broadcast side by side
- Step-by-step AND / NOT / OR operations with actual values
- Address range bar showing prefix proportion

---

## Getting Started

### Prerequisites

A modern web browser. Nothing else.

### Run with Live Server (VSCode)

```bash
git clone https://github.com/your-username/subnet-calculator.git
cd subnet-calculator
```

Open the folder in VSCode → install the **Live Server** extension → click **Go Live**.

Opens at `http://127.0.0.1:5500`

### Run without a server

Double-click `index.html`. The project is fully client-side.

---

## Project Structure

```
subnet-calculator/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── subnet.js       # calculation logic — no DOM dependency
│   └── app.js          # UI rendering and event handling
└── .vscode/
    ├── settings.json
    └── extensions.json
```

`subnet.js` contains only pure functions with zero DOM access. It can be imported and used in any JavaScript environment independently.

---

## How It Works

```
Input: 192.168.1.0/24

1. Parse and validate — 4 octets (0–255), prefix (1–30)
2. Convert to integer — bit-shift each octet into a 32-bit value
3. Build mask — left-shift 0xFFFFFFFF by (32 - prefix)
4. Network address — IP AND mask
5. Wildcard mask — NOT mask
6. Broadcast — network OR wildcard
7. Host count — 2^(32 - prefix) - 2

Result:
  Network   192.168.1.0
  Mask      255.255.255.0
  Broadcast 192.168.1.255
  Hosts     254
```

---

## API Reference

Functions exported from `subnet.js`:

| Function | Input | Output |
|---|---|---|
| `ipToInt(ip)` | `"192.168.1.0"` | `3232235776` |
| `intToIp(n)` | `3232235776` | `"192.168.1.0"` |
| `toBinary(n)` | `3232235776` | 32-char binary string |
| `isValidIP(ip)` | `"192.168.1.0"` | `true / false` |
| `getIPClass(n)` | `3232235776` | `"C"` |
| `calculateSubnet(ip, prefix)` | `"192.168.1.0", 24` | result object |

---

## Test Cases

| Input | Network | Broadcast | Hosts |
|---|---|---|---|
| 192.168.1.0/24 | 192.168.1.0 | 192.168.1.255 | 254 |
| 10.0.0.0/8 | 10.0.0.0 | 10.255.255.255 | 16,777,214 |
| 172.16.0.0/16 | 172.16.0.0 | 172.16.255.255 | 65,534 |
| 192.168.10.0/26 | 192.168.10.0 | 192.168.10.63 | 62 |
| 10.10.5.0/30 | 10.10.5.0 | 10.10.5.3 | 2 |

---

## Roadmap

- [ ] IPv6 support
- [ ] VLSM calculator
- [ ] Subnet splitting (divide network into N equal subnets)
- [ ] Clipboard copy for result fields
- [ ] PDF export

---

## License

MIT — see [LICENSE](LICENSE) for details.

---

## Author

**Shriya Torgale** — [@your-ShriyaSandeepTorgale](https://github.com/ShriyaSandeepTorgale)

DCN Mini Project · 2025–2026
