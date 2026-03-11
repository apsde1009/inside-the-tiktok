 Inside the TikTok 📱🔍

> **Studio: Design & Computation | Wintersemester 2025/26**  
> **Team Members:**Zhaoyi Wang

## 📖 Abstract
**Inside the TikTok** is a critical design installation that deconstructs and physicalizes the invisible recommendation mechanisms of short-video platforms. By replacing the frictionless touchscreen with mechanical arcade buttons and visualizing the data trajectory in an infinite spatial map, the project opens the "black box" of the algorithm ($Score = f(U, C, E)$). It aims to reveal how stealthy UI design induces passive consumption and to make users acutely aware of the digital footprints they leave behind.

## 🎯 Research Focus
* **Stealth UI & Friction:** How do interface designs (e.g., edge-placed buttons, infinite scroll, exit friction) shape unconscious user behavior and maximize data extraction?
* **Algorithmic Transparency:** How can we physically manifest the weighting system of recommendation engines (where *Finish Rate > Likes*) to enhance users' digital literacy?

## 🛠️ System Architecture & Tools
This project consists of a hardware controller and a web-based visualization software:
*   **Hardware:** Arduino Uno + Mechanical Arcade Buttons (Simulating UI friction and breaking the "reflexive" touch).
*   **Software Backend:** Node.js, Socket.io, SerialPort (Real-time communication & Data processing).
*   **Software Frontend:** HTML5, CSS3, Vanilla JS, SVG (Pseudo-3D visualization without heavy 3D engines).
*   **Output (Optional):** ESC/POS Thermal Printer (Generating physical "Data Receipts" for users to take away).

## 🚀 Installation & Setup

### Prerequisites
*[Node.js](https://nodejs.org/) installed.
*   Arduino connected to the computer via USB.

### Step-by-Step Guide
1. **Clone the repository:**
   ```bash
   git clone https://github.com/YourUsername/Inside-the-TikTok.git
   cd Inside-the-TikTok
