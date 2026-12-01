# CANVIO × OpenAI Codex Plugins — Research & P286 Integration

**Checked:** 2026-12-02  
**Source:** https://github.com/openai/plugins (official OpenAI GitHub repository)  
**CANVIO integration branch:** `feat/p286-codex-inspired-workflow-hub`

## Findings

- The repository is a curated collection of Codex plugin examples. A plugin typically has a `.codex-plugin/plugin.json` manifest and may contain `skills/`, `.app.json`, `.mcp.json`, agent metadata, commands, hooks, assets and supporting files.
- The official marketplace manifest `.agents/plugins/marketplace.json` currently lists **65 plugin entries** across 10 categories. The social post's “110” figure should not be repeated as 110 independent plugins; it appears to aggregate plugins and skills.
- Plugins are Codex-oriented packages. Their manifest, skill runtime, MCP app dependencies, sign-in and tool permissions do not automatically run inside a static browser application such as CANVIO.
- Example: Figma's plugin README says its skill workflows depend on connected Figma tools and supplied Figma URLs/node IDs. Its manifest names Figma as author and uses Figma Developer Terms. Do not mirror the plugin's private runtime wiring or copy its licensed skill payload wholesale.
- Adobe's manifest describes Creative Cloud/Acrobat actions and says guest mode may be available, with additional capabilities after sign-in. Shopify's manifest describes store operations, which require a real connected Shopify app; a prompt template is not a live store integration.
- The official collection offers useful workflow patterns: Figma design-to-code/design-system rules; Adobe creative production; build-web-apps and data-visualization; Remotion video workflows; Shopify product/store workflows; GitHub/plugin-eval review and quality workflows.

## Architecture decision

**Do not embed the Codex plugin runtime, MCP servers, authentication manifests, API keys or vendor skill folders in CANVIO.** That would not create working native integrations and would add security, licensing, maintenance and dependency risks.

Instead P286 creates a small local-first Skill & Workflow Hub inside the existing Prompt Forge route. The templates are newly authored CANVIO prompts based on publicly described workflow capabilities, not copied vendor skill files.

## P286 first integration

| Workflow | Reference | CANVIO destination | Runtime |
|---|---|---|---|
| Figma → design-to-code | Figma plugin | Design Engine | Local prompt only |
| Design System rules | Figma plugin | Design Engine | Local prompt only |
| Adobe creative production | Adobe plugin | Poster Studio | Local prompt only |
| Web app build plan | Build Web Apps plugin | Website Builder | Local prompt only |
| Data visualization | Build Web Data Visualization | Asset Library / Charts | Local prompt only |
| Video & motion storyboard | Remotion plugin | Video Engine | Local prompt only |
| Shopify product/store launch | Shopify plugin | Website Builder | Local prompt only |
| Business & HR campaign | CANVIO original | Poster Studio | Local prompt only |
| Engineering review & release QA | GitHub / Plugin Eval | Project Command Center | Local prompt only |

## Safety and scope

- No new runtime dependency, external API call, MCP server, authentication flow, paid API or credential store.
- The user explicitly generates and copies a prompt, then opens the matching existing CANVIO workspace. The app does not claim to modify a Figma file, Adobe document, Shopify store or GitHub repository.
- No data is sent in the background and no new storage namespace is created.
- Vendor source links are shown for provenance. Users must review current vendor terms before using their connected products.
- Real provider integrations remain separate future work and must use documented APIs/permissions, clear user consent, least-privilege scopes, and secret storage outside the static client.

## Verification boundary

P286 source tests cover catalog shape, metadata, Vietnamese search, prompt assembly, route metadata and the absence of network/credential/dynamic-code paths. Hosted UI/browser verification and real vendor account operations are not implied by these source tests.
