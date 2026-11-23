import type {WebContainer, FileSystemTree} from '@webcontainer/api';

let instance: Promise<WebContainer> | null = null;
let mounted: Promise<void> | undefined;
let queue: Promise<unknown> = Promise.resolve();
let devStarted = false;
let log: (s:string) => void = () => {};

export const getWebContainer = () => (instance ??= import("@webcontainer/api").then((m) => m.WebContainer.boot({workdirName:"project"})));

function toTree(files: Record<string, string>): FileSystemTree {
    const tree:any = {};
    for (const [path, content] of Object.entries(files)) {
        const parts = path.split("/");
        let node = tree;
        for (const dir of parts.slice(0, -1)) {
            node = (node[dir] ??={directory:{}}).directory;
        }
        const fileName = parts[parts.length - 1];
        if (fileName) node[fileName] = {file: {contents: content}};
    }
    return tree;
}

export function enqueue(cmd:string) {
    const isDev = /\b(npm run dev|npm start|vite dev)\b/.test(cmd);
    if (isDev){
        if (devStarted) return;
        devStarted = true;
    };

    queue = queue = queue.then(async () => {
        await mounted;
        const wc = await getWebContainer();
        log(`> ${cmd}\n`);
        const proc = await wc.spawn("bash",["-c",cmd])
        proc.output.pipeTo(new WritableStream({ write: (d) => log(d) }));
        if (isDev) return;
        const code = await proc.exit;
        if(code !== 0) log(`\n[exited with code ${code}]\n`);
    }).catch((err) => log(`\n[error: ${err}]\n`));
}

export function initWebContainer(files:Record<string,string>,cb: {onPreview: (url: string) => void, onLog: (s:string) => void}) {
    log = cb.onLog;
    queue = Promise.resolve();
    devStarted = false;
    mounted = (async () => {
    const wc = await getWebContainer();
    wc.on("server-ready", (_port, url) => cb.onPreview(url));
    await wc.mount(toTree(files));
  })();
  enqueue("npm install");
  enqueue("npm run dev");
  return mounted;
}

export async function writeFile(path: string, content: string) {
  await mounted; // never write before the starter is mounted
  const wc = await getWebContainer();
  const dir = path.split("/").slice(0, -1).join("/");
  if (dir) await wc.fs.mkdir(dir, { recursive: true });
  await wc.fs.writeFile(path, content);
}


