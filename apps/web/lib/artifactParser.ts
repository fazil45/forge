export type ParserEvent = {
  onFileOpen?: (path: string) => void;
  onFileContent?: (path: string, text: string) => void;
  onFileClose?: (path: string, text: string) => void;
  onShell?: (command: string) => void;
};

const OPEN = "<action";
const CLOSE = "</action>";

function partialSuffix(buf: string, token: string) {
  for (let len = Math.min(buf.length, token.length - 1); len > 0; len--) {
    if (token.startsWith(buf.slice(-len))) return len;
  }
  return 0;
}

export class ArtifactParser {
  private buffer: string = "";
  private mode: "outside" | "file" | "shell" | "skip" = "outside";
  private path: string = "";
  private fileContent: string = "";
  private shell: string = "";
  private events: ParserEvent;

  constructor(events: ParserEvent) {
    this.events = events;
  }

  feed(chunk: string) {
    this.buffer += chunk;
    while (this.step()) {}
  }

  end() {
    if (this.mode !== "outside") {
      this.emit(this.buffer);
      this.buffer = "";
      this.finish();
    }
  }

  private step(): boolean {
    return this.mode === "outside" ? this.readOpenTag() : this.readContent();
  }

  private readOpenTag(): boolean {
    const start = this.buffer.indexOf(OPEN);
    if (start === -1) {
      const suffix = partialSuffix(this.buffer, OPEN);
      this.buffer = suffix ? this.buffer.slice(-suffix) : "";
      return false;
    }
    const next = this.buffer[start + OPEN.length];
    if (next === undefined) return false;
    if (next !== ">" && !/\s/.test(next)) {
      this.buffer = this.buffer.slice(start + OPEN.length);
      return true;
    }
    const end = this.buffer.indexOf(">", start);
    if (end === -1) {
      this.buffer = this.buffer.slice(start);
      return false;
    }

    const tag = this.buffer.slice(start + OPEN.length, end).trim();
    this.buffer = this.buffer.slice(end + 1);
    const type = /type="([^"]+)"/.exec(tag)?.[1];
    if (!type) return true;

    if (type === "file") {
      const path = /(?:filePath|path)="([^"]+)"/.exec(tag)?.[1];
      if (!path) return true;
      this.mode = "file";
      this.path = path.replace(/^\.?\//, "");
      this.fileContent = "";
      this.events.onFileOpen?.(this.path);
    } else if (type === "shell") {
      this.mode = "shell";
      this.shell = "";
    } else {
      this.mode = "skip";
    }
    return true;
  }

  private readContent(): boolean {
    const close = this.buffer.indexOf(CLOSE);
    if (close === -1) {
      const safe = this.buffer.length - partialSuffix(this.buffer, CLOSE);
      this.emit(this.buffer.slice(0, safe));
      this.buffer = this.buffer.slice(safe);
      return false;
    }

    this.emit(this.buffer.slice(0, close));
    this.buffer = this.buffer.slice(close + CLOSE.length);
    this.finish();
    return true;
  }

  private emit(text: string) {
    if (!text) return;
    if (this.mode === "file") {
      this.fileContent += text;
      this.events.onFileContent?.(this.path, text);
    } else if (this.mode === "shell") this.shell += text;
  }

  private finish() {
    if (this.mode === "file") {
      this.events.onFileClose?.(this.path, this.fileContent);
      this.fileContent = "";
    }
    else if (this.mode === "shell" && this.shell.trim())
      this.events.onShell?.(this.shell.trim());
    this.mode = "outside";
  }
}
