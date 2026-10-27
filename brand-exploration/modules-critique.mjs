// Verdict copy for modules-refine.html. Kept separate so the board generator stays about artwork.
const tag = (k, t) => `<span class="tag ${k}">${t}</span>`;

export default `
<div class="crit">
<div><h5>Strongest overall: A (Tuned symbol, Cut lettering, Refined palette)</h5>
<p>It keeps everything that made Round 3 Modules appealing and fixes the one clear weakness, the quiet wordmark. The lettering now has the same mass and the same flat-cut edges as the symbol, so the two read as one family. The Round 3 symbol with the same lettering (D) is a close second, and the gap between A and D is small. That is the honest finding about the symbol: <b>the lettering did most of the improving</b>.</p></div>
<div><h5>Is the refined symbol actually better than Round 3?</h5>
<p>Slightly, and not on every measure. Petrol now carries 30% of the ink instead of 21%, the gap is tighter and the pill's round end no longer looks short of the square. Against that: the ink's centre of mass sits a little lower (3.6% against 3.0% of height), and the original's equal quarter and square give it a tidier tile logic that the stepped version trades away. If you prefer the original grid, choose D and lose very little.</p></div>
</div>

<h4>Changes that earned their place</h4>
<table class="vtable"><tr><th>Change</th><th>Verdict</th><th>Why</th></tr>
<tr><td>Cut lettering: circle-built, flat-cut feet</td><td>${tag("keep", "Keep")}</td><td>Matches the mark's flat edges and heavy mass. Reads cleanly at 12 px. Needs a type designer to optimise the <b>e</b> terminal and the <b>r</b> arm before production.</td></tr>
<tr><td>Larger petrol quarter, smaller square (54 / 40)</td><td>${tag("keep", "Modest")}</td><td>Makes petrol the anchor by area and by hierarchy. A refinement, not a transformation.</td></tr>
<tr><td>Gap 8% to 6% of width</td><td>${tag("keep", "Keep")}</td><td>Tighter unit. Still resolves as three shapes at 16 px.</td></tr>
<tr><td>Pill overshoots by 1.2 units</td><td>${tag("keep", "Keep")}</td><td>A round end touching a line looks short beside a flat edge. Subtle, correct, invisible when right.</td></tr>
<tr><td>Mark rises 20% above x-height in the horizontal lockup, standing on the baseline</td><td>${tag("keep", "Keep")}</td><td>At exactly x-height (tried first) the mark looked small beside the heavy word. Centred and oversized, as in Round 3, it hangs below the baseline.</td></tr>
<tr><td>Refined palette: aqua #62C1C9, coral #FF7B54</td><td>${tag("keep", "Keep")}</td><td>Aqua holds on white (2.1:1 against 1.9:1 for the Round 3 value) and still contrasts with petrol (4.1:1). Coral moves slightly toward orange. A small change; do not oversell it.</td></tr>
<tr><td>Centre-of-mass placement in the app icon</td><td>${tag("keep", "Keep")}</td><td>The bounding box sits visually low because the pill is the heaviest shape. Nudging up by 60% of the offset fixes it.</td></tr>
</table>

<h4>Changes that did not</h4>
<table class="vtable"><tr><th>Change</th><th>Verdict</th><th>Why</th></tr>
<tr><td>Soft corners on the quarter and the pill's flat end (B)</td><td>${tag("drop", "Reject")}</td><td>Rounded tips turn the quarter disc into a leaf or shield and remove the crisp cut that makes the symbol read as a quarter. It also lands closer to generic app-icon softness. This was the tasteful way to borrow Die-cut warmth that I tested; it weakens the mark, so Die-cut stays a separate reference.</td></tr>
<tr><td>Soft lettering (fat round caps)</td><td>${tag("drop", "Reject")}</td><td>Friendly but heavy, and it overwhelms the symbol. It is the least ownable of the four. Its friendliness is borrowed from the sticker idea but without the sticker, so it only reads as another rounded sans.</td></tr>
<tr><td>Ink-trapped Precision lettering</td><td>${tag("drop", "Reject")}</td><td>At display size the traps print as notches, visible in the Round 3 control. At small size they vanish. Dropped entirely.</td></tr>
<tr><td>Grotesk lettering (C)</td><td>${tag("mix", "Fallback only")}</td><td>Safe, readable, calm. Also the least distinctive of the three, and the least tied to the mark's flat-cut geometry.</td></tr>
<tr><td>Separate small-size symbol (wider gap)</td><td>${tag("drop", "Not needed")}</td><td>At 16 px the standard gap already resolves. The wider gap is slightly cleaner in the pixel view, not enough to justify a second master of the symbol.</td></tr>
<tr><td>Roles swapped, petrol on the pill (C)</td><td>${tag("mix", "Interesting, not preferred")}</td><td>Puts petrol at the base with a stable, grounded feel, but separates the symbol from the Round 3 character you liked and demotes the quarter that gives the mark its shape.</td></tr>
<tr><td>Rounding Die-cut's outline or sticker edge into Modules</td><td>${tag("drop", "Not attempted")}</td><td>Would cost the professionalism you asked me to keep. Die-cut stays a separate personality reference.</td></tr>
</table>

<h4>Real concerns to review before approving anything</h4>
<div class="crit">
<div><h5>The petrol app icon loses petrol</h5><p>On the petrol tile the quarter has to go white, so the loudest shapes are white and coral, and petrol is only the tile. It is still distinctive, but the "petrol anchor" idea is stronger on the light icon. On near-black and teal wallpapers the petrol tile nearly disappears; it needs the light icon or a hairline there.</p></div>
<div><h5>Coral is the accent to police</h5><p>Coral is the nearest accent to the app's amber (warning) and red (destructive) tokens in hue (14° against 32° and 3°), though far lighter. The rule shown in the colour section keeps it out of every badge, price and list. Aqua (185°) is well clear of the success green (153°).</p></div>
<div><h5>Contrast of the light shapes</h5><p>Aqua is 2.1:1 and coral 2.6:1 against white; on the #F1F2F3 Owner ground, 1.9:1 and 2.3:1. That is acceptable for a logotype but means they cannot be used as informational UI colour. The petrol-led tonal palette is the most legible option with no hue risk, but it is the least memorable.</p></div>
<div><h5>Working artwork, not final artwork</h5><p>The wordmarks are live centre-line strokes with letter spacing set by eye, not outlined or optically kerned by a type designer. The symbol's soft-corner variant uses stroked paths. Both would be rebuilt as clean outlines for production.</p></div>
<div><h5>Abstract marks need repetition</h5><p>Round 3's warning still applies: modular-shape logos are a familiar style, and this one will only become distinctive through consistent use. The tonal and petrol-only versions work, so the identity does not rely on colour.</p></div>
</div>

<h4>Colour recommendation</h4>
<p class="note">Lead with <b>Refined Modules</b> for the logo, splash and marketing, and use <b>Petrol-led tonal</b> or petrol-only wherever UI must stay quiet. <b>Petrol + coral</b> is the sensible alternative if you want a single warm accent and no aqua. Application design tokens are untouched.</p>
<p class="note"><b>Not finalised.</b> A, D and the colour choice are for you to decide.</p>
`;
