Time Study Desk / Video work analysis
===================================

Open index.html in a browser. For the smaller index.self-extract.html,
use a browser with DecompressionStream. Neither file needs a local server.
Keep your .tsd.json analysis AND the original video. To resume, open the
analysis and reconnect the video. Test this with a short recording first.

通常版の index.html をブラウザで開きます。自己展開版は DecompressionStream に
対応したブラウザで使えます。分析JSON（.tsd.json）と元動画の両方を保管してください。
再開時は分析JSONを開き、元動画を選び直します。まず短い記録でお試しください。

Repeated steps contribute one combined time per cycle. A range
selector limits the visible table to 25 cycles. The full analysis and all
individual occurrences are preserved in schema-1 JSON and interval exports.
See README.md or README.ja.md for supported inputs and usage.

The v1.0.2 desktop checks covered Windows Chrome, Edge and Firefox and
macOS Playwright WebKit. Physical Android phones and iPhones, on-screen
keyboards, Safari, screen readers and 8 GiB videos remain unverified.
See docs/QA_RESULTS.md on GitHub for the checks by version.

For contributors
----------------
Read AGENTS.md, APP_SPEC.md, and the plan under docs/superpowers/plans/ before editing.
Edit src/index.template.html, not generated HTML.
On Windows run build-standalone.bat, or the syntax/repository checks documented in README.
Use the freshly generated dist/index.html, dist/index.self-extract.html, or time-study-desk.html.
Keep videos local. No runtime library or WebRTC integration is used by this app.
Review the associated Actions run for exact build, test, and screenshot evidence.
See APP_SPEC.md sections 16.1 and 18 for the scope of this release.

v1.0.5
The app name remains the main heading while you work.
On a phone, open Fine adjustment & audio while measuring. In Results,
tap a nonzero Interruption or Not observed total to review its intervals.
If autosave fails or another tab changes the analysis, use the warning's
save button to download a JSON copy.

操作中も、見出し一覧からページの主見出しであるアプリ名を探せます。
スマートフォンでも計測中に「位置の微調整・音量」を開けます。
「結果」では、各回の中断・未観測の合計時間が0秒より長いときに、
その時間をタップして該当区間を確認できます。
自動保存の失敗や別タブでの更新があった場合は、警告から分析JSONを保存できます。
