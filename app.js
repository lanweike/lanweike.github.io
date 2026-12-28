const USER = 'lanweike';
const projects = document.querySelector('#projects');
const games = document.querySelector('#games');
const repoCount = document.querySelector('#repo-count');
const lastSync = document.querySelector('#last-sync');
document.querySelector('#year').textContent = new Date().getFullYear();

function decodeReadme(payload) {
  if (!payload?.content) return '';
  try { return decodeURIComponent(escape(atob(payload.content.replace(/\n/g, '')))); }
  catch { return atob(payload.content.replace(/\n/g, '')); }
}
function readmeIntro(markdown) {
  return markdown.replace(/^```[\s\S]*?```/gm, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/<[^>]+>/g, '').replace(/^#+\s*/gm, '').replace(/[*_`>#-]/g, '')
    .split(/\n+/).map(x => x.trim()).find(x => x.length > 24) || '这个仓库暂时没有可提取的 README 简介。';
}
function escapeHTML(value) {
  return String(value).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
}
function isGameRepo(repo) {
  const description = String(repo.description || '').toLowerCase();
  const topics = (repo.topics || []).map(x => String(x).toLowerCase());
  return /(?:主页游戏|profile[-_: ]?game|homepage[-_: ]?game|\[game\])/.test(description)
    || topics.some(x => ['game', 'games', '主页游戏', 'profile-game'].includes(x));
}
function gameURL(repo) {
  return repo.homepage && /^https?:\/\//i.test(repo.homepage)
    ? repo.homepage : `https://${USER}.github.io/${encodeURIComponent(repo.name)}/`;
}
function card(repo, summary, game = false) {
  const updated = new Date(repo.updated_at).toLocaleDateString('zh-CN');
  const lang = escapeHTML(repo.language || (game ? 'WEB GAME' : 'SOURCE'));
  const name = escapeHTML(repo.name);
  const href = game ? gameURL(repo) : repo.html_url;
  const safeHref = escapeHTML(href);
  const action = game ? 'PLAY // OPEN GAME' : `★ ${repo.stargazers_count}`;
  return `<article class="card ${game ? 'game-card' : ''}"><div class="card-top"><h3><a href="${safeHref}" target="_blank" rel="noreferrer">${name}</a></h3><span class="badge">${lang}</span></div><p class="description">${escapeHTML(summary)}</p><div class="meta"><span>${action}</span><span>updated ${updated}</span></div></article>`;
}
async function load() {
  try {
    const response = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&sort=updated`);
    if (!response.ok) throw new Error(`GitHub API ${response.status}`);
    const repos = (await response.json()).filter(r => !r.fork && !r.archived);
    const gameRepos = repos.filter(isGameRepo);
    const projectRepos = repos.filter(r => !isGameRepo(r));
    repoCount.textContent = `REPOS // ${projectRepos.length} PROJECTS · ${gameRepos.length} GAMES`;
    const summaries = await Promise.all(repos.map(async repo => {
      try { const r = await fetch(`https://api.github.com/repos/${USER}/${repo.name}/readme`, {headers:{Accept:'application/vnd.github+json'}}); return readmeIntro(decodeReadme(r.ok ? await r.json() : null)); }
      catch { return repo.description || 'README 暂时无法读取。'; }
    }));
    const summaryByName = new Map(repos.map((r, i) => [r.name, summaries[i]]));
    projects.innerHTML = projectRepos.length ? projectRepos.map(r => card(r, summaryByName.get(r.name))).join('') : '<div class="error">暂时没有公开项目。</div>';
    games.innerHTML = gameRepos.length ? gameRepos.map(r => card(r, summaryByName.get(r.name), true)).join('') : '<div class="error">还没有标记为主页游戏的仓库。请在仓库描述中加入「主页游戏」或 [game]。</div>';
    lastSync.textContent = `SYNC // ${new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})}`;
  } catch (error) { projects.innerHTML = `<div class="error">无法读取 GitHub 项目列表。请稍后刷新。</div>`; games.innerHTML = `<div class="error">游戏列表暂时无法读取。</div>`; lastSync.textContent = 'SYNC // API UNAVAILABLE'; }
}
load();
