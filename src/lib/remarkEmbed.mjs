const TAG = /^\{%\s*(video|music)\s+([\s\S]*?)\/%\}$/;
const SRC = /\bsrc=\\?["']([^"'\\\s]+)/;
const URL_ATTR = /\burl=\\?["']([^"'\\\s]+)/;
const BARE = /https?:\/\/[^\s"'\\<>]+/;
const HEIGHT = /\bheight=\\?["'](\d+)/;

function plain(value) {
  return value
    .replace(/\\(.)/g, '$1')
    .replace(/&amp;/g, '&')
    .trim();
}

/** The field takes a share link or a pasted embed snippet, so read the
    address out of whichever shape arrived. */
function source(body) {
  const found = body.match(SRC) ?? body.match(URL_ATTR) ?? body.match(BARE);
  if (!found) return '';
  return plain(found[1] ?? found[0]);
}

function pastedHeight(body) {
  const found = body.match(HEIGHT);
  return found ? Number(found[1]) : undefined;
}

function escape(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function frame(src, kind, height) {
  const allow =
    kind === 'video'
      ? 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
      : 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
  const style = height ? ` style="--embed-height: ${height}px"` : '';
  return (
    `<div class="embed embed--${kind}"${style}>` +
    `<iframe src="${escape(src)}" loading="lazy" allow="${allow}" ` +
    `referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>` +
    `</div>`
  );
}

function fallback(url) {
  const safe = escape(url);
  return `<p class="embed-link"><a href="${safe}" target="_blank" rel="noopener noreferrer">${safe}</a></p>`;
}

function query(url) {
  const rest = url.split('?')[1];
  return rest ? `?${rest}` : '';
}

function youtube(url) {
  const id =
    url.match(/youtu\.be\/([\w-]{6,})/)?.[1] ??
    url.match(/[?&]v=([\w-]{6,})/)?.[1] ??
    url.match(/youtube(?:-nocookie)?\.com\/(?:embed|shorts|live)\/([\w-]{6,})/)?.[1];
  if (!id) return undefined;
  const params = new URLSearchParams();
  const start = url.match(/[?&](?:t|start)=(\d+)/)?.[1];
  if (start) params.set('start', start);
  const list = url.match(/[?&]list=([\w-]+)/)?.[1];
  if (list) params.set('list', list);
  const rest = params.toString();
  return `https://www.youtube-nocookie.com/embed/${id}${rest ? `?${rest}` : ''}`;
}

function vimeo(url) {
  const id = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)?.[1];
  return id ? `https://player.vimeo.com/video/${id}` : undefined;
}

function spotify(url) {
  const match = url.match(
    /open\.spotify\.com\/(?:embed\/)?(?:intl-[a-z-]+\/)?(track|album|playlist|artist|episode|show)\/(\w+)/
  );
  if (!match) return undefined;
  const tall = match[1] === 'album' || match[1] === 'playlist' || match[1] === 'artist';
  return {
    src: `https://open.spotify.com/embed/${match[1]}/${match[2]}${query(url)}`,
    height: tall ? 352 : 152,
  };
}

function appleMusic(url) {
  if (!/music\.apple\.com\//.test(url)) return undefined;
  const song = /[?&]i=/.test(url) || /\/song\//.test(url);
  return {
    src: url.replace(/^https?:\/\/(?:embed\.)?music\.apple\.com/, 'https://embed.music.apple.com'),
    height: song ? 175 : 450,
  };
}

function soundcloud(url) {
  if (!/soundcloud\.com\//.test(url)) return undefined;
  if (/w\.soundcloud\.com\/player/.test(url)) return { src: url, height: 166 };
  return {
    src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%23000000`,
    height: 166,
  };
}

function html(kind, body) {
  const url = source(body);
  if (!url) return undefined;
  const video = youtube(url) ?? vimeo(url);
  if (kind === 'video') return video ? frame(video, 'video') : fallback(url);
  const music = spotify(url) ?? appleMusic(url) ?? soundcloud(url);
  if (music) return frame(music.src, 'music', pastedHeight(body) ?? music.height);
  return video ? frame(video, 'video') : fallback(url);
}

function flatten(node) {
  if (typeof node.value === 'string') return node.value;
  if (Array.isArray(node.children)) return node.children.map(flatten).join('');
  return '';
}

function text(node) {
  if (node.type !== 'paragraph') return undefined;
  return flatten(node).trim().replace(/[“”]/g, '"');
}

export function remarkEmbed() {
  return (tree) => {
    const walk = (node) => {
      if (!Array.isArray(node.children)) return;
      node.children = node.children.map((child) => {
        const value = text(child);
        const match = value && value.match(TAG);
        if (match) {
          const built = html(match[1], match[2]);
          if (built) return { type: 'html', value: built };
        }
        walk(child);
        return child;
      });
    };
    walk(tree);
  };
}
