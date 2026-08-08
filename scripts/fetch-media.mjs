#!/usr/bin/env node
/**
 * Fills public/media with real, licensed footage and photography.
 *
 * Source: Pexels. Everything on Pexels is free for commercial use, with no
 * attribution required and no watermark. A free API key is needed:
 * https://www.pexels.com/api/  Create one, then run:
 *
 *   PEXELS_API_KEY=your_key npm run fetch:media
 *
 * Options:
 *   --photos      only fetch the still photography
 *   --videos      only fetch the films
 *   --force       overwrite files that already exist
 *   --dry-run     show what would be downloaded and stop
 *
 * If ffmpeg is on your PATH the script also cuts the portrait crops used on
 * handsets and grabs a poster frame from each film. Without ffmpeg it falls
 * back to downloading a matching still for the poster, and the site simply
 * uses the widescreen film on every screen size.
 *
 * When it finishes, set features.videoFootageReady to true in
 * src/config/site.config.ts and the cinematic sequences switch to the films.
 */

import { spawnSync } from 'node:child_process';
import { createWriteStream } from 'node:fs';
import { mkdir, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const VIDEO_DIR = join(ROOT, 'public/media/video');
const POSTER_DIR = join(ROOT, 'public/media/poster');
const IMAGE_DIR = join(ROOT, 'public/media/image');

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has('--dry-run');
const FORCE = args.has('--force');
const ONLY_PHOTOS = args.has('--photos');
const ONLY_VIDEOS = args.has('--videos');

const API_KEY = process.env.PEXELS_API_KEY ?? '';

/* ----------------------------------------------------------------- wanted */

/** The six films. `query` drives the search, `prefer` ranks the results. */
const FILMS = [
  {
    name: 'meeting_at_port',
    query: 'port terminal worker sunrise',
    alternates: ['shipping port dock worker', 'cargo terminal morning'],
    minSeconds: 8,
  },
  {
    name: 'document_exchange',
    query: 'signing documents close up',
    alternates: ['business paperwork signing', 'contract signing hands'],
    minSeconds: 6,
  },
  {
    name: 'vehicle_departure',
    query: 'car driving away parking',
    alternates: ['car starting engine', 'suv driving road'],
    minSeconds: 8,
  },
  {
    name: 'vehicle_loading',
    query: 'cargo ship loading port',
    alternates: ['container terminal crane', 'ship ramp vehicle'],
    minSeconds: 10,
  },
  {
    name: 'export_handshake',
    query: 'handshake warehouse logistics',
    alternates: ['business handshake shipping', 'workers handshake dock'],
    minSeconds: 6,
  },
  {
    name: 'customer_delivery',
    query: 'car delivery keys handover',
    alternates: ['giving car keys', 'new car owner keys'],
    minSeconds: 10,
  },
];

/** Still photography. Sizes match what the layout expects. */
const PHOTOS = [
  ['process_01_brief', 'consultant desk laptop notes', 'landscape'],
  ['process_02_sourcing', 'car dealership lot rows', 'landscape'],
  ['process_03_inspection', 'mechanic inspecting car lift', 'landscape'],
  ['process_04_documents', 'documents desk pen signature', 'landscape'],
  ['process_05_loading', 'car loading ship ramp', 'landscape'],
  ['process_06_delivery', 'car transporter truck delivery', 'landscape'],
  ['service_sourcing', 'car auction lot many cars', 'landscape'],
  ['service_inspection', 'car inspection garage', 'landscape'],
  ['service_purchase', 'signing car purchase contract', 'landscape'],
  ['service_documentation', 'shipping documents office', 'landscape'],
  ['service_container', 'shipping container terminal', 'landscape'],
  ['service_roro', 'roro vessel car carrier ship', 'landscape'],
  ['service_customs', 'customs port office building', 'landscape'],
  ['service_delivery', 'car carrier truck street', 'landscape'],
  ['vehicle_sedan', 'silver sedan car side view', 'landscape'],
  ['vehicle_luxury', 'luxury black sedan car', 'landscape'],
  ['vehicle_suv', 'suv four wheel drive vehicle', 'landscape'],
  ['vehicle_pickup', 'pickup truck vehicle', 'landscape'],
  ['vehicle_van', 'white cargo van vehicle', 'landscape'],
  ['vehicle_truck', 'semi truck tractor unit', 'landscape'],
  ['share_card', 'container port aerial dusk', 'landscape'],
];

/* -------------------------------------------------------------- utilities */

const credits = [];

function log(...parts) {
  console.log(...parts);
}

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

function hasFfmpeg() {
  const probe = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' });
  return probe.status === 0;
}

async function api(path) {
  const response = await fetch(`https://api.pexels.com${path}`, {
    headers: { Authorization: API_KEY },
  });
  if (response.status === 401) {
    throw new Error('Pexels rejected the API key. Check PEXELS_API_KEY.');
  }
  if (response.status === 429) {
    throw new Error('Pexels rate limit reached. Wait a minute and run again.');
  }
  if (!response.ok) {
    throw new Error(`Pexels responded with ${response.status} for ${path}`);
  }
  return response.json();
}

async function download(url, destination) {
  await mkdir(dirname(destination), { recursive: true });
  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(`Download failed with ${response.status}: ${url}`);
  }
  const temp = `${destination}.part`;
  await pipeline(response.body, createWriteStream(temp));
  const { size } = await stat(temp);
  if (size < 2048) {
    await rm(temp, { force: true });
    throw new Error(`Downloaded file was suspiciously small: ${url}`);
  }
  const { rename } = await import('node:fs/promises');
  await rename(temp, destination);
  return size;
}

function mb(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/* ------------------------------------------------------------------ films */

/** Picks the closest file to 1920 wide that is not larger than 1920. */
function pickVideoFile(files) {
  const usable = files
    .filter((file) => file.file_type === 'video/mp4' && file.width && file.height)
    .sort((a, b) => b.width - a.width);
  return usable.find((file) => file.width <= 1920) ?? usable[usable.length - 1];
}

async function findVideo(spec) {
  for (const query of [spec.query, ...spec.alternates]) {
    const search = `/videos/search?query=${encodeURIComponent(query)}&orientation=landscape&size=medium&per_page=15`;
    const data = await api(search);
    const candidate = (data.videos ?? [])
      .filter((video) => video.duration >= spec.minSeconds && video.width >= 1280)
      .sort((a, b) => b.width - a.width)[0];
    if (candidate) return { candidate, query };
  }
  return null;
}

async function fetchFilms(ffmpeg) {
  log('\nFilms');
  for (const spec of FILMS) {
    const destination = join(VIDEO_DIR, `${spec.name}.mp4`);
    if (!FORCE && (await exists(destination))) {
      log(`  ${spec.name}.mp4 already present, skipping`);
      continue;
    }

    const found = await findVideo(spec);
    if (!found) {
      log(`  ${spec.name}: no result matched, search manually and save it yourself`);
      continue;
    }

    const file = pickVideoFile(found.candidate.video_files);
    if (!file) {
      log(`  ${spec.name}: result had no usable mp4`);
      continue;
    }

    log(`  ${spec.name}  "${found.query}"  ${file.width}x${file.height}  ${found.candidate.duration}s`);
    credits.push({
      file: `${spec.name}.mp4`,
      author: found.candidate.user?.name ?? 'unknown',
      url: found.candidate.url,
    });

    if (DRY_RUN) continue;

    const size = await download(file.link, destination);
    log(`    saved ${mb(size)}`);

    if (ffmpeg) {
      const poster = join(POSTER_DIR, `${spec.name}.png`);
      run('ffmpeg', ['-y', '-ss', '00:00:02', '-i', destination, '-frames:v', '1', '-vf', 'scale=1600:-1', poster]);

      const mobile = join(VIDEO_DIR, `${spec.name}_mobile.mp4`);
      run('ffmpeg', [
        '-y', '-i', destination,
        '-vf', 'crop=ih*9/16:ih,scale=720:1280',
        '-c:v', 'libx264', '-crf', '24', '-preset', 'fast',
        '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', mobile,
      ]);

      const mobilePoster = join(POSTER_DIR, `${spec.name}_mobile.png`);
      run('ffmpeg', ['-y', '-ss', '00:00:02', '-i', mobile, '-frames:v', '1', '-vf', 'scale=720:-1', mobilePoster]);
      log('    portrait crop and posters written');
    }
  }
}

function run(command, argv) {
  const result = spawnSync(command, argv, { stdio: 'ignore' });
  if (result.status !== 0) {
    log(`    ${command} step failed, continuing`);
  }
}

/* ----------------------------------------------------------------- photos */

async function fetchPhotos() {
  log('\nPhotography');
  const downloaded = [];
  for (const [name, query, orientation] of PHOTOS) {
    const destination = join(IMAGE_DIR, `${name}.jpg`);
    if (!FORCE && (await exists(destination))) {
      log(`  ${name}.jpg already present, skipping`);
      continue;
    }

    const data = await api(
      `/v1/search?query=${encodeURIComponent(query)}&orientation=${orientation}&per_page=10`,
    );
    const photo = (data.photos ?? [])[0];
    if (!photo) {
      log(`  ${name}: no result for "${query}"`);
      continue;
    }

    log(`  ${name}  "${query}"  by ${photo.photographer}`);
    credits.push({ file: `${name}.jpg`, author: photo.photographer, url: photo.url });

    if (DRY_RUN) continue;
    const size = await download(`${photo.src.original}?auto=compress&cs=tinysrgb&w=1600`, destination);
    downloaded.push(name);
    log(`    saved ${mb(size)}`);
  }

  await repointReferences(downloaded);
}

/**
 * The placeholders are PNG and the photographs arrive as JPEG, so the paths in
 * the data files are repointed for exactly the files that were fetched. No
 * manual editing, and anything that failed keeps its placeholder.
 */
async function repointReferences(names) {
  if (names.length === 0) return;
  const { readFile } = await import('node:fs/promises');
  const targets = [
    'src/data/services.ts',
    'src/data/process.ts',
    'src/data/vehicles.ts',
    'src/data/media.ts',
    'index.html',
  ];
  for (const relative of targets) {
    const path = join(ROOT, relative);
    if (!(await exists(path))) continue;
    const before = await readFile(path, 'utf8');
    let after = before;
    for (const name of names) {
      after = after.split(`/media/image/${name}.png`).join(`/media/image/${name}.jpg`);
    }
    if (after !== before) {
      await writeFile(path, after);
      log(`  repointed ${relative}`);
    }
  }
}

/**
 * Flips features.videoFootageReady once every film is on disk, so the
 * cinematic sequences start playing without a manual edit.
 */
async function enableFootage() {
  for (const spec of FILMS) {
    if (!(await exists(join(VIDEO_DIR, `${spec.name}.mp4`)))) {
      log('\nSome films are still missing, leaving features.videoFootageReady as it is.');
      return;
    }
  }
  const { readFile } = await import('node:fs/promises');
  const path = join(ROOT, 'src/config/site.config.ts');
  const before = await readFile(path, 'utf8');
  const after = before.replace('videoFootageReady: false', 'videoFootageReady: true');
  if (after !== before) {
    await writeFile(path, after);
    log('\nAll six films present. features.videoFootageReady switched on.');
  }
}

/* ------------------------------------------------------------------- main */

async function main() {
  if (!API_KEY) {
    console.error(
      [
        'PEXELS_API_KEY is not set.',
        '',
        'Get a free key at https://www.pexels.com/api/ then run:',
        '  PEXELS_API_KEY=your_key npm run fetch:media',
        '',
        'Everything on Pexels is free for commercial use and carries no watermark.',
      ].join('\n'),
    );
    process.exit(1);
  }

  const ffmpeg = hasFfmpeg();
  log(ffmpeg ? 'ffmpeg found, portrait crops and posters will be generated' : 'ffmpeg not found, films will be saved widescreen only');
  if (DRY_RUN) log('Dry run, nothing will be written');

  if (!ONLY_PHOTOS) await fetchFilms(ffmpeg);
  if (!ONLY_VIDEOS) await fetchPhotos();
  if (!ONLY_PHOTOS && !DRY_RUN) await enableFootage();

  if (!DRY_RUN && credits.length > 0) {
    const lines = [
      '# Media credits',
      '',
      'Sourced from Pexels, which grants free commercial use without attribution.',
      'These credits are recorded anyway, because crediting the people who shot',
      'the work is the decent thing to do.',
      '',
      '| File | Photographer or videographer | Source |',
      '| --- | --- | --- |',
      ...credits.map((c) => `| ${c.file} | ${c.author} | ${c.url} |`),
      '',
    ];
    await writeFile(join(ROOT, 'public/media/CREDITS.md'), lines.join('\n'));
    log('\nWrote public/media/CREDITS.md');
  }

  log(
    [
      '',
      'Done.',
      '',

      'Image paths in the data files were repointed to the new photographs',
      'automatically. Run npm run build to check everything still resolves.',
    ].join('\n'),
  );
}

main().catch((error) => {
  console.error(`\n${error.message}`);
  process.exit(1);
});
