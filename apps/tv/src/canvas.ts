import type { Lightning } from "@lightningjs/sdk";

export function bootstrapCanvas(app: Lightning.Application) {
  /// get canvas element
  app.stage.getCanvas().id = "canvas";
  /// render fallthrough for platforms with no `HTMLCanvasElement` support
  app.stage.getCanvas().innerHTML = `
<h1>Sound Booth FX</h1>

<p>Welcome to Sound Booth FX!</p>

<p>This is a collaborative Digital Audio Workstation (DAW) that allows multiple musicians join a session and edit/add tracks in realtime. Their work can be seen coming together on the TV, while they work on their tracks on their phones, giving them access to tools, such as editing, effects and rearrangement.</p>

<p>This site renders to a HTML canvas element. If you are seeing this text, your browser does not support canvas. Try a Chrome-based browser or device, instead!</p>
`;
  /// attach canvas to index.html `<body>` tag
  void document.body.appendChild(app.stage.getCanvas());
}
