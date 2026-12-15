# Direction

Show the products, the engineering and the people. The field and the terminal are optional layers.

- **The exhibition.** The homepage is read by ordinary scrolling: introduction, selected work, applications and products, research, what I can build, people, experience, lab and contact. Flagship projects get individual editorial treatments; major systems get technical case studies under `work/`. Nothing requires the terminal, the field or any interaction.
- **The terrain.** A 3D landscape, rendered on the GPU as coloured ASCII, fills the viewport. Scrolling flies the camera forward and shifts the palette (dusk, aurora, neon, night); the pointer tilts the view. Without WebGL2 an animated text contour map takes its place.
- **Syntara.** A replay of one real run (8a737927, Corner Bakery site, against the deterministic test model, and labelled so), drawn like 1996 hardware: low-res, vertex-snapped, dithered, on a CRT, under the real night sky. Scrolling is the run's clock; each stop is that phase's log lines, verbatim. The five architecture chapters follow in the same terminal panels. Reached by link or `cd ~/work/syntara/architecture`.
- **The terminal.** Docked at the bottom of every screen. The filesystem mirrors the page: `cd work/claimetapp` scrolls there, scrolling changes the working directory, `next` and `prev` travel, path labels and lab entries are clickable commands. Hidden things reward a closer look (`ls -a`).
- **Look.** Near-black, warm off-white, one orange signal colour. Instrument Serif for display, Inter Tight for text, Geist Mono for the machine voice. Fonts are self-hosted; nothing loads from another domain.
- **Restraint.** No boot sequence, no fake system output, no skill bars. Motion follows `prefers-reduced-motion`. Every word works without JavaScript.
