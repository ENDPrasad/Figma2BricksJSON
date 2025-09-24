# Figma to Bricks JSON Plugin

This plugin converts a selected Figma frame into a JSON format compatible with **Bricks Builder** for WordPress.

---

## How to Use

1. Install this plugin in Figma:
   - Go to **Plugins → Development → Link Existing Plugin**
   - Select the folder containing this plugin's files (`manifest.json`, `code.js`, `ui.html`)

2. Select a frame in your Figma file.

3. Run the plugin:
   - Go to **Plugins → Development → Figma to Bricks JSON → Generate from Selection**

4. In the plugin UI, you can:
   - **Copy JSON**: Copies the generated JSON to clipboard.
   - **Download JSON**: Saves the JSON as a `.json` file.

---

## Notes

- The plugin maps your frame structure and styles to Bricks-compatible JSON.
- Supports colors, borders, display, direction, padding, and basic typography.
- Use this JSON in WordPress with Bricks Builder to generate your site layout.
