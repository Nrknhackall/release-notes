# release-notes

Conventional Commits形式の履歴から、リリースノートの見出しと箇条書きを生成するCLIです。プロジェクトごとの変更履歴を同じ粒度で読めるようにします。

`feat!:`や`fix(scope)!:`のように`!`で破壊的変更を示したコミットは`Breaking Changes`へまとめます。CLIは標準入力または履歴ファイルのパスから読み込めます。

```bash
git log --oneline v1.0.0..HEAD | node src/cli.mjs
pnpm test
```

未知のコミット種別は `Other` に集約し、履歴を静かに捨てません。
