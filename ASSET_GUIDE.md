# Asset guide

Every image and film the site expects, where it goes, and exactly what should
be in the frame. File names are fixed: drop the real asset in using the name
below and the page picks it up with no code changes.

Two directories matter:

```
public/media/video/     films, not committed to git
public/media/poster/    the still frame behind each film
public/media/image/     photography for the process, service and vehicle cards
```

## The fast route

```bash
PEXELS_API_KEY=your_key npm run fetch:media
```

That fetches a real, licensed, watermark free file for every entry below,
names it correctly, cuts the portrait crops and posters where ffmpeg is
available, and switches the films on. Read the rest of this document when you
want to art direct each shot yourself, or brief a crew to film them.

## Before you start

1. Licence everything properly. Buy from a stock library that allows web use,
   or shoot it yourself. Never use footage with a watermark.
2. No text, logos or number plates that identify a third party company.
3. Grade towards the site palette: deep neutral blacks, restrained warmth. Blue
   hour and overcast footage works well, with copper or amber only in the
   practical lights. Avoid heavily orange graded stock, it fights the page.
4. Deliver MP4 (H.264, yuv420p) and WebM (VP9) for every film. Browsers pick
   whichever they support.
5. Keep each hero film under 6 MB. Two pass encode, 24 or 25 frames per second,
   no audio track unless the scene needs ambience.

Suggested encode:

```bash
# widescreen master
ffmpeg -i source.mov -vf "scale=1920:1080" -c:v libx264 -crf 23 -preset slow \
  -pix_fmt yuv420p -movflags +faststart -an meeting_at_port.mp4
ffmpeg -i source.mov -vf "scale=1920:1080" -c:v libvpx-vp9 -crf 34 -b:v 0 \
  -row-mt 1 -an meeting_at_port.webm

# portrait crop for handsets, keep faces and documents inside the frame
ffmpeg -i source.mov -vf "crop=ih*9/16:ih,scale=720:1280" -c:v libx264 -crf 24 \
  -preset slow -pix_fmt yuv420p -movflags +faststart -an meeting_at_port_mobile.mp4
ffmpeg -i source.mov -vf "crop=ih*9/16:ih,scale=720:1280" -c:v libvpx-vp9 \
  -crf 36 -b:v 0 -row-mt 1 -an meeting_at_port_mobile.webm

# poster, taken from a frame two seconds in
ffmpeg -i meeting_at_port.mp4 -ss 00:00:02 -frames:v 1 meeting_at_port.png
```

## Switching the films on

While the footage is missing, each scene runs on its poster still with a slow
drift, so nothing looks broken and the browser never requests a file that is
not there. Once the films are in place, open `src/config/site.config.ts` and
set:

```ts
export const features = {
  videoFootageReady: true,
};
```

## Films

Each entry needs six files:

```
<name>.mp4          1920x1080
<name>.webm         1920x1080
<name>_mobile.mp4    720x1280
<name>_mobile.webm   720x1280
```

plus posters in `public/media/poster`: `<name>.png` (1600x900) and
`<name>_mobile.png` (720x1000).

### 1. meeting_at_port

| | |
| --- | --- |
| Length | 10 to 14 seconds, loops cleanly |
| Subject | Two people meeting beside a premium vehicle at an export terminal. One is the exporter carrying a document folder, the other is the shipping supervisor in high visibility clothing. They shake hands and speak briefly. |
| Camera | Slow dolly in from three quarters rear, chest height, ending on a medium two shot. Shallow depth of field. |
| Lighting | Early morning, low sun behind the subjects, terminal lights still on. Warm rim light on shoulders. |
| Location | Vehicle export yard or port terminal with container stacks visible in the background. |
| Framing note | Keep both faces above the lower third. Site copy sits over the left 45 percent of the frame on desktop. |

### 2. document_exchange

| | |
| --- | --- |
| Length | 8 to 12 seconds |
| Subject | Close view of hands checking an export document, signing it, then passing the folder and a set of vehicle keys across. |
| Camera | Locked off macro or slow slide across the desk. Hands and paper fill the frame. |
| Lighting | Soft directional light from a window, warm practical lamp in the background bokeh. |
| Framing note | Documents must read as real paperwork without showing genuine names, addresses or numbers. Use prop documents. |

### 3. vehicle_departure

| | |
| --- | --- |
| Length | 10 to 14 seconds |
| Subject | The driver opens the door, sits in, starts the engine, and the vehicle pulls away across the yard. |
| Camera | Tracking shot alongside the vehicle, or a locked off wide as it crosses frame left to right. |
| Lighting | Golden hour, long shadows on the tarmac. Head lamps on. |
| Framing note | The vehicle should exit towards the right of frame. The site adds a gentle horizontal parallax to this scene. |

### 4. vehicle_loading

| | |
| --- | --- |
| Length | 12 to 16 seconds |
| Subject | A wide port view followed by the vehicle driving up the ramp of a Roll On Roll Off vessel, or being braced inside a container. |
| Camera | Start wide on the berth, then cut or push into the loading ramp. |
| Lighting | Overcast or dusk with sodium terminal lighting. Vessel deck lights visible. |
| Framing note | The progress rail sits across the lower quarter of the frame. Keep that area free of important detail. |

### 5. export_handshake

| | |
| --- | --- |
| Length | 8 to 12 seconds |
| Subject | Exporter and shipping supervisor reviewing the final paperwork on a clipboard, signing, shaking hands. The cargo door closes or the vessel ramp lifts behind them. |
| Camera | Medium two shot, slight push in, ending on the closing door in the background. |
| Lighting | Dusk. Vessel and quay lights carry the frame. |
| Framing note | The closing message is centred over this scene. Leave the middle of the frame relatively simple. |

### 6. customer_delivery

| | |
| --- | --- |
| Length | 16 to 22 seconds, the longest film on the site |
| Subject | A carrier or delivery driver arrives at the destination. The customer walks towards the vehicle. The driver steps out, greets them, presents the delivery documents. The customer reads and signs. Keys are handed over. They shake hands. The driver leaves and the customer inspects the vehicle. |
| Camera | Handheld but stabilised, following the customer. End on a slow close view of the customer standing beside the delivered vehicle. |
| Lighting | Late afternoon, warm and natural. Residential or commercial street, not a studio. |
| Framing note | Copy sits over the left third and the status beats over the centre right. Keep both faces clear of those zones. |

## Photography

All stills are JPEG or PNG, sRGB, and should be compressed before committing.
Placeholder versions ship with the repository so the layout is correct from the
first run. Replace them with real photography using the same names.

### Process stills, `public/media/image`, 1200x900

| File | Shot |
| --- | --- |
| `process_01_brief.png` | A consultant at a desk reading a customer vehicle brief, screen and notes visible. |
| `process_02_sourcing.png` | Rows of vehicles in an export yard at first light, shot low and wide. |
| `process_03_inspection.png` | A vehicle on a workshop lift, inspector with a torch and a tablet. |
| `process_04_documents.png` | Export paperwork laid out, a pen mid signature, keys beside the folder. |
| `process_05_loading.png` | A vehicle on the ramp of a vessel, lashing straps and deck crew visible. |
| `process_06_delivery.png` | A carrier unloading on a residential street, owner watching. |

### Service stills, `public/media/image`, 1000x667

| File | Shot |
| --- | --- |
| `service_sourcing.png` | Auction or dealer lot, many vehicles in rows. |
| `service_inspection.png` | Detail of an inspector checking a panel gap or reading a diagnostic tool. |
| `service_purchase.png` | Contract and pen on a desk, two people in soft focus behind. |
| `service_documentation.png` | Bill of lading and export declaration on a documentation desk. |
| `service_container.png` | A vehicle braced inside a forty foot container, straps on the wheels. |
| `service_roro.png` | A Roll On Roll Off vessel at a berth with the ramp down. |
| `service_customs.png` | Port of entry, customs building or a clearing office counter. |
| `service_delivery.png` | Single vehicle carrier arriving at a customer address. |

### Vehicle stills, `public/media/image`, 1200x800

Three quarter front view, vehicle filling roughly 70 percent of the frame,
neutral or terminal background, no number plate visible.

| File | Vehicle |
| --- | --- |
| `vehicle_sedan.png` | Mid size saloon |
| `vehicle_luxury.png` | Executive saloon |
| `vehicle_suv.png` | Full size sport utility vehicle |
| `vehicle_pickup.png` | Crew cab pickup |
| `vehicle_van.png` | Long wheelbase panel van |
| `vehicle_truck.png` | Tractor unit or heavy truck |

### Other

| File | Size | Use |
| --- | --- | --- |
| `share_card.png` | 1200x630 | Link preview card for social platforms and messaging apps. |
| `favicon.svg` | vector | Browser tab icon, lives in `public`. |

## Regenerating the placeholders

The stand in stills are produced by a script with no dependencies beyond the
Python standard library:

```bash
npm run media
```

Delete a placeholder and drop the real photograph in its place whenever it is
ready. The script never overwrites anything unless you run it again.
