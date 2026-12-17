/* AI sync: loads ?project=<id> from the MCP server and reloads whenever the AI changes it.
   Added to the open-source Scratch GUI (AGPL-3.0). Source: see the link shown in the editor. */
const API = (typeof window !== 'undefined' && window.AI_API) || '';

import storage from './storage';

let theVm = null;
let theProject = '';
export const setVm = vm => {
    theVm = vm;
};
export const getVm = () => theVm;
const findVM = () => theVm;

const banner = (text, err) => {
    let el = document.getElementById('ai-sync-banner');
    if (!el) {
        el = document.createElement('div');
        el.id = 'ai-sync-banner';
        el.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;font:12px/1.4 system-ui,sans-serif;padding:6px 10px;border-radius:6px;background:#1d1d2e;color:#fff;max-width:70vw';
        document.body.appendChild(el);
    }
    el.style.background = err ? '#8b1a1a' : '#1d1d2e';
    el.textContent = text;
};

export default () => {
    const id = new URLSearchParams(window.location.search).get('project');
    if (!id) return;
    theProject = id;
    // Serve this project's own artwork (costumes/backdrops) from the AI server, ahead of the official store.
    const cfg = asset => ({url: `${API}/api/asset/${encodeURIComponent(theProject)}/${asset.assetId}.${asset.dataFormat}`});
    storage.addWebStore([storage.AssetType.ImageVector], cfg);
    banner(`AI sync: connecting to project "${id}"...`);
    let vm = null;
    let version = 0;
    let busy = false;
    const tick = async () => {
        if (busy) return;
        busy = true;
        try {
            if (!vm) vm = findVM();
            if (!vm) {
                banner('AI sync: waiting for editor...');
                return;
            }
            const v = await (await fetch(`${API}/api/project/${encodeURIComponent(id)}/version`)).json();
            if (v.version && v.version !== version) {
                const data = await (await fetch(`${API}/api/project/${encodeURIComponent(id)}`)).json();
                await vm.loadProject(JSON.stringify(data.project));
                version = v.version;
                banner(`AI project "${id}" v${version} loaded`);
            }
        } catch (e) {
            banner(`AI sync: ${e.message}`, true);
        } finally {
            busy = false;
        }
    };
    setInterval(tick, 1500);
    tick();
};
