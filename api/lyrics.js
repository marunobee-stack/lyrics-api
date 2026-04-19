export default async function handler(req, res) {
  let { name = "", artist = "" } = req.query

  name = cleanTitle(name)

  let lrc =
    await fetchJapaneseStrong(name, artist) ||
    await fetchGeneric(name, artist) ||
    await fetchGeneric(name)

  if (!lrc) {
    return res.status(200).json({ lrc: "" })
  }

  const fixed = fixLrc(lrc, 0, 1.0)
  res.status(200).json({ lrc: fixed })
}

// ---------- 日本語強い ----------
async function fetchJapaneseStrong(name, artist) {
  try {
    const res = await fetch(
      `https://api-v2.cenguigui.cn/api/qishui/?msg=${encodeURIComponent(name + " " + artist)}&type=json&n=1`
    )
    const json = await res.json()
    return json?.data?.lrc || null
  } catch {
    return null
  }
}

// ---------- 汎用 ----------
async function fetchGeneric(keyword, artist = "") {
  try {
    const res = await fetch(
      `https://api.yesapi.cn/?s=App.Music.Lyric&title=${encodeURIComponent(keyword)}&artist=${encodeURIComponent(artist)}`
    )
    const json = await res.json()
    return json?.data?.lyric || null
  } catch {
    return null
  }
}

// ---------- タイトル整形 ----------
function cleanTitle(title) {
  return title
    .replace(/\(.*?\)/g, "")
    .replace(/（.*?）/g, "")
    .replace(/-.*$/, "")
    .replace(/feat\..*/i, "")
    .trim()
}

// ---------- 補正 ----------
function fixLrc(lrc, offset, speed) {
  return lrc.replace(/\[(\d+):(\d+\.\d+)\]/g, (_, m, s) => {
    let time = parseInt(m) * 60 + parseFloat(s)
    time = time * speed + offset

    const mm = String(Math.floor(time / 60)).padStart(2, "0")
    const ss = (time % 60).toFixed(2).padStart(5, "0")

    return `[${mm}:${ss}]`
  })
}
