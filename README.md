# Mitraphix Move Tool - Architect Edition (V15) 🚀

A production-grade Adobe Illustrator ExtendScript designed to move and copy objects strictly along their true geometric angle, featuring a native UI, pristine history management, and real-time wireframe previews.[cite: 3] 

![Mitraphix Move Tool Preview](screenshot.png)

## 📥 Download Latest Release
[![Download v15.0.0](https://img.shields.io/badge/Download-v15.0.0--Stable-blue?style=for-the-badge&logo=gitlab)](https://gitlab.com/mitraphix/mitraphix-move-tool/-/releases)

> 🚀 **[Click Here to Download the Latest Script from GitLab Releases](https://gitlab.com/mitraphix/mitraphix-move-tool/-/releases)**

Built by **[Mitraphix Design](https://gitlab.com/mitraphix)**, this tool is optimized for precision, speed, and seamless integration into your daily workflow.

---

## 🎬 Video Demonstration

[![Mitraphix Move Tool Video Demonstration](https://img.youtube.com/vi/qDeHtX-tOv8/hqdefault.jpg)](https://youtu.be/qDeHtX-tOv8)

Click the thumbnail above to watch the demonstration on YouTube.

---

## 🚀 Core Features

* **True Diagonal Movement:** Calculates the exact geometric angle of any shape.[cite: 3]
* **Expand-Proof (Longest Edge Detection):** Automatically drills through Groups and Compound Paths.[cite: 3] If a diagonal line has been "Expanded" into a rectangle, the script mathematically detects the longest segment to find the true trajectory, avoiding 90-degree errors.[cite: 3]
* **Time-Machine Undo:** Uses native `app.undo()` during live previews.[cite: 3] No matter how many arrow keys you press to preview a move, your Illustrator Undo/Redo stack will remain completely clean, logging only the final execution.[cite: 3]
* **Wireframe Footprint:** Instead of laggy script-drawn wireframes, it uses a native 0% opacity trick to show the source's selection edge while displaying a full-color ghost of the moving destination.[cite: 3]
* **Native Layout:** Built with a clean "Position" panel and bottom-anchored action buttons to perfectly match Adobe's native UI standards (including the bottom-anchored "Ok", "Copy", and "Cancel" buttons).[cite: 3]
* **Smart Previews:** When the Copies count is `1`, it shows a clean move preview (original hidden).[cite: 3] When Copies is `> 1`, the preview automatically shifts to show the original visible alongside duplicate ghosts.[cite: 3]
* **Smart UX Safeguards:** The Copies field is strictly clamped to a minimum of `1` (via input hooks or arrow keys).[cite: 3] If Copies is set to `> 1` but the user accidentally clicks the "Ok" button (or hits `Shift+Enter`), the script automatically redirects and executes a Copy operation, protecting user intent.[cite: 3]
* **Smooth Preview Performance:** Caches input values to avoid unnecessary preview updates, ensuring a responsive UI even with complex objects.[cite: 3]

---

## ⌨️ Keyboard Shortcuts & Controls

Click inside the Horizontal or Vertical input box, then use the following keys:[cite: 3]

* **Up / Down Arrows:** Move by exactly `1.0` unit.[cite: 3]
* **Alt + Up / Down:** Move by exactly `0.5` units.[cite: 3]
* **Shift + Up / Down:** Snap to the nearest multiple of `10` (Native Illustrator behavior).[cite: 3]
* **Enter (or Return):** Execute a **Copy** (Cross-platform safe).[cite: 3]
* **Shift + Enter (or Return):** Execute a **Move / Ok** (Cross-platform safe).[cite: 3]
* **Esc:** Cancel and close the tool safely.[cite: 3]

---

## 🛠️ Installation & Usage

1. Save the main script code as `MX_Move_Tool.jsx`.[cite: 3]
2. In Illustrator, select the object(s) you want to move.[cite: 3]
3. Launch the script:[cite: 3]
   * **🚀 Recommended:** Run it via the **Mitraphix Script Launcher** for instant, one-click access.[cite: 3]
   * **Alternative:** Go to **File > Scripts > Other Script...** and select the `.jsx` file.[cite: 3]
   *(Tip: To make it permanent, drop the `.jsx` file into your Illustrator `Presets > en_US > Scripts` folder, restart Illustrator, and it will appear directly in your File > Scripts menu.)*[cite: 3]

---

## 💻 Cross-Platform Optimization

This script is natively optimized for a seamless, identical experience across both **Windows** and **macOS**:[cite: 3]

* **Unified Keyboard Mapping:** Supports both Windows (`Enter`) and Mac (`Return`) key names for instantaneous `Enter` and `Shift + Enter` shortcuts.[cite: 3]
* **Auto-Layout UI Engine:** Built using ScriptUI's dynamic auto-layout engine with built-in size headroom, preventing font clipping or label truncation due to operating system font size differences.[cite: 3]
* **Platform-Agile Core:** Relies strictly on native Adobe Illustrator API calls (`app.undo()` and `app.redraw()`), ensuring robust operation without depending on OS-level filesystems or terminal environments.[cite: 3]

---

## 🏗️ Architecture Notes

* **Engine:** Adobe ExtendScript (ES3)[cite: 3]
* **Platform:** Mac & Windows Compatible[cite: 3]
* **Window Type:** Dialog (Modal)[cite: 3]
* **State Management:** Active preview states are natively rolled back upon `Window.onClose` to ensure user artwork is never accidentally corrupted or hidden if the script is interrupted.[cite: 3]

---

## 💼 About Mitraphix Design

Mitraphix Design is committed to delivering high-quality visual communication and professional workflow solutions. Move Tool was developed to bridge the gap between creative processes and technical geometric execution.

**Founder & Developer:** Suman Mitra  
**Brand:** Mitraphix Design  
**Official Repository:** [GitLab Profile](https://gitlab.com/mitraphix)

---

## ❤️ Support the Project

If **Mitraphix Move Tool** saves you time and speeds up your workflow, consider supporting its development! Your contributions help me keep the project open-source and bring new features.

[![PayPal Donate](https://img.shields.io/badge/PayPal-Donate-00457C?style=for-the-badge&logo=paypal&logoColor=white)](https://paypal.me/mitraphix)

---
Copyright (c) 2026 Mitraphix Design. All rights reserved.