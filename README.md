# SAGE Talk Codex

An independent macOS fork of [SAGE Talk by SAGE Lab](https://github.com/SageSELab/sage-slide-editor).
Use Codex beside the canvas to edit an animated research talk, preview a frame, change presenter notes or adjust a theme. The original editor, timeline, presenter windows and HTML export remain available without signing in.

## Build on Apple silicon

Use macOS 15 or later, Swift 6, Node.js 24+, pnpm and a recent Codex CLI with app-server support. The adapter was tested with Codex CLI 0.177.4. Install Chrome or use the app's Chromium installer for frame rendering.

```sh
git clone https://github.com/M-Myron/sage-slide-editor-codex.git
cd sage-slide-editor-codex
pnpm install --frozen-lockfile
codex login status
bash apps/mac/scripts/package.sh
open "apps/mac/build/apps.noindex/SAGE Talk Codex.app"
```

If needed, run `codex login` once in Terminal. The app starts the installed CLI over stdio. It looks in Homebrew's usual directories and PATH. Set `SAGE_CODEX_BIN` to override with an absolute path. The local build is ad-hoc signed and has its own bundle ID.

## First talk

1. Choose **File → New Talk** (⌘N), or open a copy of `fixtures/issta26`. Use a trusted folder. Codex edits files in place.
2. Select **Codex** on the right. Keep **CLI default** or select **Custom** and enter a model ID supported by your provider.
3. Try “Use talk_layout to find the first beat. Replace its speaker notes with a two-sentence introduction, then show me the frame.”
4. Use **Follow** to move the canvas with edits. Stop cancels the active turn. The ellipsis menu starts a new conversation.

The CLI manages authentication and conversation history. This app stores a thread ID per talk path and Codex home under `~/Library/Application Support/SAGE Talk Codex/threads`. Reopening the same path resumes context on the next send. Previous messages are not re-rendered. New Conversation forgets the local association and leaves the CLI's history intact.

## Optional Responses API provider

To keep a separate provider isolated from your everyday CLI, use a dedicated `CODEX_HOME`. Place a `config.toml` like this in that directory, replacing the sample model and URL.

```toml
model = "your-model-id"
model_provider = "gateway"

[model_providers.gateway]
name = "Gateway"
base_url = "https://gateway.example.com/v1"
wire_api = "responses"
env_key = "TALK_GATEWAY_KEY"
```

Supply `TALK_GATEWAY_KEY` in the launch environment using your secret manager. Quit the app before switching providers. For example, from the checkout with the key already available in your shell, run

```sh
CODEX_HOME="$HOME/.codex-talk" "apps/mac/build/apps.noindex/SAGE Talk Codex.app/Contents/MacOS/SageTalk"
```

The gateway needs streaming Responses support, tool calls and the chosen reasoning effort. Model selection alone does not change providers. Test with non-sensitive content first. Prompts, file contents and tool output may be sent to the chosen provider. Never commit credentials or put them inside a talk.

## How it works

The [Codex bridge](packages/sidecar/src/codex/bridge.ts) connects the existing Swift pane to [Codex App Server](https://developers.openai.com/codex/app-server/). The bundled academic-talk-film guide is supplied as instructions. The sidecar exposes the editor's tools as dynamic functions, including layout, frames, navigation, materials, beat insertion, notes, themes and fonts. Codex runs with workspace write access and on-request approval. Review requests before approving commands. Use trusted talks, CLI settings and tool servers. There is no per-turn dollar cap in this adapter.

The `claude.*` wire names and upstream replay fixtures remain for compatibility. The legacy SDK is only a development dependency for upstream tests. The packaged app contains neither the Claude CLI nor its SDK.

## Development and checks

```sh
bash apps/mac/scripts/bundle.sh
open apps/mac/build/apps.noindex/SageTalk.app
pnpm typecheck
pnpm --filter @sage/render exec playwright install chromium webkit
pnpm test
(cd apps/mac && swift test)
bash apps/mac/scripts/package-smoke.sh
```

The [Codex adapter test](packages/sidecar/test/codex.test.ts) uses a scripted child process without a live account. The packaging smoke test checks the actual app, bundled renderer and login status without sending a model prompt. The upstream pixel comparison allows a small font difference on CI.

See [RPC details](docs/rpc.md) and the [original project overview](https://github.com/SageSELab/sage-slide-editor/blob/7f058c750d8d9c00962989564e71d1fa2de4a778/README.md) for the talk format and design history. Upstream documents describing Claude and its installation refer to the original application. This fork adds no license to upstream code.
