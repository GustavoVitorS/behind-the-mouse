# Behind The Mouse

A Canvas 2D experiment by [Gustavo Vitor](https://github.com/GustavoVitorS). Each line orbits a moving point at its own speed. Trace a circle slowly, then reverse direction to watch the trails fold over one another.

[Live Demo](https://gustavovitors.github.io/behind-the-mouse/) · [Repository](https://github.com/GustavoVitorS/behind-the-mouse) · [Animation Gallery](https://github.com/GustavoVitorS/Animations-made-with-javascript)

## ✨ Current Version — V2

[![Cyan, violet and pink trails following a curved path](docs/v2.png)](https://gustavovitors.github.io/behind-the-mouse/)

V2 starts with the original 45 lines. Use the **Linhas** slider for a quick change or type an exact count from **1 to 150**. Try a single line to see the orbit, then increase the count to turn the same gesture into a ribbon.

## Controls

| Input | Effect |
| --- | --- |
| Mouse or trackpad | Move the center of the orbits |
| Hold the mouse button | Widen the orbits and increase their speed |
| Touch and drag | Pull the lines across the screen |
| Two or more fingers | Divide the selected number of lines among active touches |
| Color wheel or C | Cycle through five palettes |
| Pause button or Space | Pause or resume the animation |
| Chevron or H | Collapse or expand the controls |

Keyboard shortcuts work outside the input fields. When a button has focus, Space activates that button. The animation starts paused if the device requests reduced motion.

## 📱 Multi-touch

<img src="docs/mobile.png" width="280" alt="Two sets of glowing trails following separate touches in a portrait viewport">

Try setting the count to 60 and moving two fingers in opposite directions. Each finger guides 30 lines. Lift one finger and all 60 follow the remaining contact. Release both to return to automatic motion.

## Original Version — V1

![The original mouse-following particles](docs/v1.png)

The first version used 45 particles with different speeds and orbital radii. Their delayed response gave the animation its shape. V2 keeps that behavior and adds direct control over the number of lines.

| Feature | V1 | V2 |
| --- | --- | --- |
| Quantity | Fixed at 45 | Adjustable from 1 to 150 |
| Touch | One contact | Independent targets for simultaneous contacts |
| Trails | Frame-by-frame fading | Tapered paths and a low-resolution glow pass |
| Colors | Random colors at startup | Five switchable palettes |
| Timing | Fixed interval | Animation frames with fixed simulation steps |

## How It Works

Pointer Events track each contact by ID. Every line eases toward its assigned point and adds a rotating offset. A circular buffer stores the last 108 positions as fractions of the viewport so paths scale when the screen rotates. The renderer draws older segments thinner and dimmer. A shared glow layer runs at a quarter of the canvas width and height.

## Project Structure

- `index.html` defines the canvas and Portuguese controls.
- `style.css` handles responsive sizing, touch targets and safe areas.
- `script.js` handles movement, input, rendering and animation timing.
- `docs/` contains desktop and mobile captures.

## Running Locally

Open `index.html` directly in a browser or use a local server.

```bash
git clone https://github.com/GustavoVitorS/behind-the-mouse.git
cd behind-the-mouse
python3 -m http.server 8765 --bind 127.0.0.1
```

Visit [localhost:8765](http://localhost:8765/). No dependencies or build tools are required.
