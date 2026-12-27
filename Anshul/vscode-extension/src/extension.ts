import * as path from "path";
import * as vscode from "vscode";

const DEBOUNCE_MS = 2000;
const HEARTBEAT_MS = 30000;

// Never emit presence when editing secret or sensitive files.
const SENSITIVE_FILE_PATTERNS = [
  /^\.env(\..+)?$/i,
  /\.(pem|key|p12|pfx|crt|cer|jks)$/i,
  /^(id_rsa|id_ed25519|credentials|secrets)(\..+)?$/i,
];

const IGNORED_SCHEMES = new Set(["output", "vscode", "vscode-userdata", "git", "debug", "walkThrough"]);

function isSensitiveFile(filePath: string): boolean {
  const base = path.basename(filePath);
  return SENSITIVE_FILE_PATTERNS.some((pattern) => pattern.test(base));
}

function getWorkspaceInfo(
  editor: vscode.TextEditor,
  privateWorkspaces: string[],
  hideWorkspaceName: boolean,
): { label: string; isPrivate: boolean } {
  if (hideWorkspaceName) return { label: "a private project", isPrivate: true };

  const folder =
    vscode.workspace.getWorkspaceFolder(editor.document.uri) ??
    vscode.workspace.workspaceFolders?.[0];
  const rawName = folder?.name?.trim() || "workspace";

  const isPrivate = privateWorkspaces.some(
    (entry) => entry.trim().toLowerCase() === rawName.toLowerCase(),
  );
  return { label: isPrivate ? "a private project" : rawName, isPrivate };
}

export function activate(context: vscode.ExtensionContext): void {
  const output = vscode.window.createOutputChannel("Live Presence");
  let debounceTimer: ReturnType<typeof setTimeout> | undefined;
  let heartbeatTimer: ReturnType<typeof setInterval> | undefined;

  const sendHeartbeat = async () => {
    if (!vscode.window.state.focused) return;

    const editor = vscode.window.activeTextEditor;
    if (!editor) return;

    const doc = editor.document;
    if (doc.isUntitled || IGNORED_SCHEMES.has(doc.uri.scheme)) return;
    if (isSensitiveFile(doc.uri.fsPath)) return;

    const config = vscode.workspace.getConfiguration("livePresence");
    const endpointUrl = config.get<string>("endpointUrl", "").trim();
    const apiSecret = config.get<string>("apiSecret", "").trim();
    const privateWorkspaces = config.get<string[]>("privateWorkspaces", []);
    const hideWorkspaceName = config.get<boolean>("hideWorkspaceName", false);

    if (!endpointUrl || !apiSecret) return;

    // Privacy: ONLY send root workspace folder name, languageId, and safe basename (never full paths or contents).
    const workspaceInfo = getWorkspaceInfo(editor, privateWorkspaces, hideWorkspaceName);
    const payload = {
      workspace: workspaceInfo.label,
      language: doc.languageId || "text",
      file: workspaceInfo.isPrivate ? "" : path.basename(doc.uri.fsPath),
    };

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      const response = await fetch(endpointUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiSecret}`,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      }).finally(() => clearTimeout(timeout));

      if (!response.ok) {
        output.appendLine(`[${new Date().toISOString()}] Heartbeat rejected (${response.status})`);
      }
    } catch (err) {
      // Fail silently — never show intrusive popups in the editor.
      output.appendLine(
        `[${new Date().toISOString()}] Heartbeat skipped: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  };

  const scheduleDebouncedHeartbeat = () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      void sendHeartbeat();
    }, DEBOUNCE_MS);
  };

  const editorSub = vscode.window.onDidChangeActiveTextEditor(() => {
    scheduleDebouncedHeartbeat();
  });

  const focusSub = vscode.window.onDidChangeWindowState((state: vscode.WindowState) => {
    if (state.focused) {
      scheduleDebouncedHeartbeat();
    }
  });

  heartbeatTimer = setInterval(() => {
    void sendHeartbeat();
  }, HEARTBEAT_MS);

  // Send initial heartbeat if VS Code starts focused on an editor.
  scheduleDebouncedHeartbeat();

  context.subscriptions.push(output, editorSub, focusSub, {
    dispose: () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      if (heartbeatTimer) clearInterval(heartbeatTimer);
    },
  });
}

export function deactivate(): void {
  // All timers and subscriptions are cleaned up via context.subscriptions.
}
