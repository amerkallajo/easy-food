# Easy Food

A takeaway concept for Brazil Street in Damascus. The proposal starts with five breakfast sandwiches at 6 am. Lunch follows at noon, or at 1 pm if breakfast runs longer. Hours, menu, sauces, packaging and kitchen layouts can all change during testing.

[Explore in English](https://amerkallajo.github.io/easy-food/?lang=en) · [تصفّح بالعربية](https://amerkallajo.github.io/easy-food/?lang=ar) · [Open the 3D kitchen](https://amerkallajo.github.io/easy-food/easy-food-kitchen-package/model/viewer/viewer.html?lang=en&view=flow)

[![Easy Food identity board with green and lime packaging, storefront, uniforms and menu applications](assets/img/brandboard-1000.webp)](https://amerkallajo.github.io/easy-food/?lang=en#identity)

## Explore the design

| What to try | What changes |
| --- | --- |
| [Breakfast menu](https://amerkallajo.github.io/easy-food/?lang=en#breakfast) | View five fillings and open each sandwich photo. |
| [Opening plan](plan.html) | Review the proposed launch, sample service day, menu, sauce options, costs and preparation checklist in Arabic. |
| [Project guide](guide.html?lang=en) | Browse eight illustrated studies of the location, brand, operations, budget and equipment. |
| [Kitchen plans](layouts.html?lang=en) | Compare both floor plans and access the model files. |
| [Lunch menu](https://amerkallajo.github.io/easy-food/?lang=en#lunch) | Switch between chicken and beef to see how rice bowls, wraps and salads change. Select a dish for its full image. |
| [Storefront and interior](gallery.html?lang=en) | Compare 11 concept views with the model and open each scene in 3D. |
| [Kitchen A](https://amerkallajo.github.io/easy-food/easy-food-kitchen-package/model/viewer/viewer.html?lang=en) | The preferred layout separates ordering and pickup with two street-facing windows. |
| [Kitchen B](https://amerkallajo.github.io/easy-food/easy-food-kitchen-package/model/viewer/viewer.html?m=B&lang=en) | The alternative moves cooking to the front and uses one handoff window. |
| [Brand kit](https://amerkallajo.github.io/easy-food/easy-food-identity-v2-green/) | Explore the three-stripe mark, Cairo and Manrope typefaces, palette and editable templates. |

The shop and menu are concepts. AI-generated views illustrate the proposed design. Dimensions and services need on-site verification before construction, and packaging needs supplier review before print production.

## Run locally

From the repository root, start a static server.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8000/). The homepage uses Arabic for Arabic browser locales and English otherwise. A language link preserves the current section. Append `?lang=ar` or `?lang=en` to share a specific language. The separate [opening plan and full menu](plan.html) are in Arabic.

The online viewer fetches only the selected model. Browsers with native gzip support via DecompressionStream load about 1.6 MB of model data. Other browsers load the original GLB. On phones, the viewer reduces resolution during movement and redraws at higher detail when you stop. Use [Storefront close-up](easy-food-kitchen-package/model/viewer/viewer.html?view=storefront&lang=en) to inspect the signs and service windows. For both kitchens without a network connection, download the [single-file viewer](https://amerkallajo.github.io/easy-food/easy-food-kitchen-package/model/viewer/viewer-offline.html).

## Source and assets

- [Kitchen package](easy-food-kitchen-package/README.md) includes the design studies, drawings, renders, editable source, GLB and OBJ exports, and viewer regeneration instructions.
- [Green identity](easy-food-identity-v2-green/README.md) contains the logos, font licences, PDF guide and templates. The [first identity](easy-food-identity-v1/README.md) and original ZIP packages are retained for reference.
- [Homepage](index.html) keeps Arabic copy alongside English labels in `data-en` attributes. [showcase.js](assets/showcase.js) and [showcase.css](assets/showcase.css) handle the homepage and kitchen plans. [site.js](assets/site.js) and [site.css](assets/site.css) are shared with the opening plan.
- [Display images](assets/img/) use WebP previews. Full images open on demand. [Local fonts](assets/fonts/) ship with OFL licences. To rebuild homepage assets, run `python assets/tools/build_home_assets.py` with Pillow and fontTools installed.

Rebuild gallery previews using `sh assets/tools/build_gallery.sh` with ImageMagick 6 and WebP support. To check visitor navigation, install the pinned Playwright dependencies in the [viewer source](easy-food-kitchen-package/model/source/) and run these commands from the root with a local server running.

```sh
node assets/tools/verify_site.cjs http://127.0.0.1:8000/
node assets/tools/verify_site.cjs http://127.0.0.1:8000/ --webkit
```

## Publish and verify

GitHub Pages serves the root of `main` directly. Keep `.nojekyll` and the existing public paths intact. Check both languages on mobile and desktop, the scene selector, menu switch, zoom controls and both viewer layouts after publishing. A normal revert restores a previous release.

Keep credentials, installed dependencies, local browser screenshots and original site-survey photographs out of publication.
