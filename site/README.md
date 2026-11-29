# Vivian landing page

The home page is a static HTML page. Tailwind utility classes are compiled into the stylesheet so the deployed page does not need the Tailwind browser CDN.

To rebuild the stylesheet after changing the page or its custom styles, run from this folder:

    npm ci
    npm run build

GSAP, ScrollTrigger, and Lenis are pinned in the page's script URLs. The page works without motion when reduced motion is enabled. Profile statistics are labeled as examples; the hero preview responds to the tabs but does not connect to Discord.

The landing page uses Lenis with GSAP's ticker, character-by-character hero typography, layered parallax, pinned story scenes, a pinned horizontal command gallery on wide screens, reveal sequences, card tilt, magnetic CTAs, count-up metrics, drawn dividers, section color shifts, an interactive hero preview, and a staggered footer. It uses one green accent and a sans-serif type system. The Vivian avatar cutout uses transparency over the matching green interface background. On narrow screens the story becomes a readable sequence and the command gallery uses native horizontal scrolling.
