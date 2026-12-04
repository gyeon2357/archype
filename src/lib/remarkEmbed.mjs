const TAG = /^\{%\s*(video|music)\s+([\s\S]*?)\/%\}$/;
const ATTR = /([a-zA-Z][\w-]*)="([^"]*)"/g;

function attrs(source) {
  const found = {};
  let match;
  while ((match = ATTR.exec(source)) !== null) found[match[1]] = match[2];
  ATTR.lastIndex = 0;
  return found;
}

function frame(src, kind, height) {
  const allow =
    kind === 'video'
      ? 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
      : 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
  const style = height ? ` style="--embed-height: ${height}px"` : '';
  return (
    `<div class="embed embed--${kind}"${style}>` +
    `<iframe src="${src}" loading="lazy" allow="${allow}" ` +
    `referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>` +
    `</div>`
  );
}

function fallback(url) {
  return `<p class="embed-link"><a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a></p>`;
}

function youtube(url) {
  const id =
    url.match(/youtu\.be\/([\w-]{6,})/)?.[1] ??
    url.match(/[?&]v=([\w-]{6,})/)?.[1] ??
    url.match(/youtube(?:-nocookie)?\.com\/(?:embed|shorts|live)\/([\w-]{6,})/)?.[1];
  if (!id) return undefined;
  const start = url.match(/[?&](?:t|start)=(\d+)/)?.[1];
  return `https://www.youtube-nocookie.com/embed/${id}${start ? `?start=${start}` : ''}`;
}

function vimeo(url) {
  const id = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)?.[1];
  return id ? `https://player.vimeo.com/video/${id}` : undefined;
}

function spotify(url) {
  const match = url.match(
    /open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|artist|episode|show)\/([\w]+)/
  );
  if (!match) return undefined;
  const tall = match[1] === 'album' || match[1] === 'playlist' || match[1] === 'artist';
  return { src: `https://open.spotify.com/embed/${match[1]}/${match[2]}`, height: tall ? 352 : 152 };
}

function appleMusic(url) {
  if (!/music\.apple\.com\//.test(url)) return undefined;
  const song = /[?&]i=/.test(url) || /\/song\//.test(url);
  return {
    src: url.replace('music.apple.com', 'embed.music.apple.com'),
    height: song ? 175 : 450,
  };
}

function html(kind, url) {
  if (!url) return undefined;
  if (kind === 'video') {
    const src = youtube(url) ?? vimeo(url);
    return src ? frame(src, 'video') : fallback(url);
  }
  const music = spotify(url) ?? appleMusic(url) ?? youtube(url);
  if (!music) return fallback(url);
  if (typeof music === 'string') return frame(music, 'video');
  return frame(music.src, 'music', music.height);
}

function flatten(node) {
  if (typeof node.value === 'string') return node.value;
  if (Array.isArray(node.children)) return node.children.map(flatten).join('');
  return '';
}

function text(node) {
  if (node.type !== 'paragraph') return undefined;
  return flatten(node).trim().replace(/[\u201c\u201d]/g, '"');
}

export function remarkEmbed() {
  return (tree) => {
    const walk = (node) => {
      if (!Array.isArray(node.children)) return;
      node.children = node.children.map((child) => {
        const value = text(child);
        const match = value && value.match(TAG);
        if (match) {
          const built = html(match[1], attrs(match[2]).url);
          if (built) return { type: 'html', value: built };
        }
        walk(child);
        return child;
      });
    };
    walk(tree);
  };
}
