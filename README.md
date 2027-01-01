# pagebox

vanilla js bookmarklet for a small overlay with page info and copy buttons.

![pagebox](./pagebox.png)

## shows

title, url (no utm_*, fbclid, gclid, yclid, mc_eid, ref, ref_src), stripped, host, params, lang, canonical, desc (up to 120 chars), links, imgs, load.

## controls

- meta: toggle canonical and desc
- x / esc: close and remove the keydown listener
- copy url / copy md / copy info: clipboard, execCommand fallback

## setup

put src/pagebox.js in a bookmark, don't forget to add 'javascript:' before the code, on one line.

## checked on

utm urls, titles with [], about:blank, open -> meta -> esc -> open.