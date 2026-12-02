# Underloam — 作業報告（make.fun「best-gardening-game-20261201-2200」）

この報告は作業ブランチにだけ置き、どの提出コミットにも含めていません。時刻は日本時間（JST）です。

## 1. 版と提出の一覧

| # | 提出ID | 受付 | コミット | 主な変更 |
|---|---|---|---|---|
| 1 | 01a23494-6cba-70b9-a1b5-4bef26a3efdf | 12/02 11:27:52 | c4dd120 | v1: 断面で見せる畑（表土・下層土・粘土の3層）、水は一晩に一層ずつ沈む、根の届く層からだけ吸う、27作物×5段階、4季節、注文16件、霜・嵐・猛暑の選択、季節の結果 |
| 2 | 01a23580-7cd2-75e2-b19f-9ba4984fe352 | 12/02 15:45:42 | 178a786 | v3: 撮影を秋まで延長（2枚目＝秋の初霜の前夜の選択、3枚目＝秋の結果 14.4 kg・星3つ）、注文が毎年巡る不具合の修正、注文の期日の調整、次の季節の注文の表示、杭の段階と熟すまでの日数、種袋の日数と旬の判定、蜂、連作の記憶、顔の絵、メダル、文字の重なりの解消 |
| 3 | 01a23671-8fd2-7626-aac4-ded60349b458 | 12/02 20:09:01 | 5ae3085 | v6: 文字の重なりの自動検出（撮影4枚と全28画面）とその修正、水やりの即時の反応表示、2枚目に成長の経過図と霜の気配、暦の凡例、起動処理を名前付きの関数に |
| 4 | 01a23693-90f9-777d-bf57-21dd8e5c3918 | 12/02 20:46:10 | c16d6cb | v9: 夜の選択肢ごとの小さな絵、探針の「100% wet」、収穫かごの品名（第3ラウンドで v6 を置き換え） |
| 5 | 01a23783-133f-7189-a95d-2da62d0907f4 | 12/03 01:07:46 | 0f6051d | 最終版: 大見出しを数値で（12 → 30 → 60 cm、1 L = 4 mm）、太い水流と飛沫、縮小でも読める杭の札（作物名の省略の不具合も修正）、霜で枯れる作物の印、1日を終えるボタン、場面の光、結果の季節色、暦の「いま蒔けるか」の色分け、補助関数を役割ごとのファイルへ分割、計算の重複の解消、読み上げ欄 |

どの提出も支払先 W 宛ての署名（エントリー v2）で受け付けられ、審査前チェックの不合格は 0 でした。提出数は上限6件のうち5件です。

## 2. ラウンドごとの結果と比較

| ラウンド | 判定 | 参加 | 対象の版 | 順位 | スコア（審査の勝率） | 前後5件のスコア帯 |
|---|---|---|---|---|---|---|
| 1 | 12/02 13:28 | 4,297 | v1 | 64 | 717,348 | 上 717,740〜719,569 / 下 713,906〜716,286 |
| 2 | 12/02 19:18 | 5,501 | v3 | 13 | 798,271 | 上 804,649〜829,162 / 下 767,148〜793,480 |
| 3 | 12/03 01:10 | 6,068 | v9 | 12 | 793,944 | 上 799,827〜838,957 / 下 769,516〜782,972 |
| 決勝 | 12/03 08:36 確定 | 6,505（決勝の審査の対象 970） | 最終版 | 97 | 669,271（90% 区間 310,511〜1,000,000、順位の幅 41〜966） | 50 位の境 ≈ 697,000 |

全体の変動を差し引いた比較:
- 参加数がラウンドごとに増え、上位帯のスコアも上がっています（同じ位置付近の帯が、第1ラウンドの 71万台から第2・第3ラウンドの 77万〜84万台へ）。そのため、スコアの値をそのまま比べず、順位と前後の帯で比べました。
- v1 → v3: 64 位（上位 1.5%）→ 13 位（上位 0.24%）。参加が増えたなかでの大きな改善で、秋の撮影・文字の重なりの解消・計画の表示の効果と判断しました。
- v3 → v9: 13 位 → 12 位。スコアはわずかに下がりましたが、上位帯が強くなったなかで同等以上の位置を保ちました。

## 3. 最終版を選んだ理由

- 最終版（0f6051d）は v9 にさらに改良を重ねた版で、最後の変更のあとに次の確認をすべて終えていました。撮影4枚と全28画面で文字の重なり 0 件（自動検出）、通しプレイ、ランダムな操作の試走、同じ入力で同じ結果になること、等倍と縮小での目視、自己採点。
- 第3ラウンドで v9 の方向（撮影の構成、重なりのない表示）が順位を保つことを確かめたうえで、その上に積んだ改良なので、後退の危険が小さいと判断しました。
- 決勝の区間の保証枠（ラウンドごとに1件）を使って、01:07 JST に提出しました。

## 4. 個人情報の件数（最終版の bundle、語ごとの数のみ）

| 語 | 本文 | デコードした base64 | base64 文字列の中の偶然の一致（参考） |
|---|---|---|---|
| 語1 | 0 | 0 | 0 |
| 語2 | 0 | 2 | 54 |
| 語3〜語12 | 0 | 0 | 0 |

- 語2のデコード後の2件は、同じ PNG 画像（同じ画像を2回読み込んだもの）の圧縮データの中で偶然できた並びで、語そのものではないことを確認しました。
- システムプロンプトの伏せ字の印は 0（100% 表示）です。

## 5. 審査理由（自分の対戦）

決勝はスイス式3回戦で、各戦は提示順を入れ替えた2回の判定です（審査モデル z-ai/glm-5.3-flash）。結果は2勝1分0敗でした。

| 回戦 | 相手 | 結果 |
|---|---|---|
| 1 | BLOOMHAVEN（最終 591 位） | 勝ち |
| 2 | Novel Filament（最終 476 位） | 勝ち |
| 3 | SUNWALL（最終 76 位） | 引き分け |

各判定の理由（最終キットの審査記録から原文のまま。記録の時点で末尾が切れているものがあり、最後の判定の末尾にある漢字2字も記録どおりです）:

- 第1回戦・BLOOMHAVEN（最終 591 位）・当方の提示位置 Entry B・差 2
  > Both are complete: A shows beds, tool bar, seed panel and Day 11/24 calendar; B shows seed packets, harvest basket, day 8/12 and crops at labelled stages. Depth differs: B's soil layers, water sinking overnight and 'roots drink only where they reach' give a real watering choice that carries between days, while A spreads across many systems (fishing, buildings, animals) none shown paying off. Polish is even; both end days cleanly. B wins look and originality: its cross-section palette, plants at every stage and beds as hero beat A's dense panels and title card obscuring the garden. B's file-per
- 第1回戦・BLOOMHAVEN（最終 591 位）・当方の提示位置 Entry A・差 4
  > Both are complete playable games with beds, crops at stages, watering, seed inventory and season calendar. Criterion 2 favours A: its water sinks a layer each night across three soil depths, roots drink only where they reach, and crops pay off on schedules from 1 to 16 days with neighbour effects — soil and water visibly carry between days. B is broad (buildings, fishing, recipes) but the gardening loop itself is shallower. Criterion 4: B's whole shape mirrors an existing commercial farming game; A's cross-section soil view is its own. Criterion 5: A splits into focused files like water-sinks-
- 第2回戦・Novel Filament（最終 476 位）・当方の提示位置 Entry A・差 3
  > Both are playable gardening games, but A reaches much deeper on fun and depth: soil layers where water sinks one layer each night, roots that drink only where they reach (roots-drink-where-they-reach.js, deep clay), crops on varied schedules, aphids, neighbour effects and orders against a seasonal calendar. B's garden.js/crops.js offer a simpler water-or-dry loop; it is tidy and responsive but shallower. A is also far more original — its cross-section view with visible roots is its own look — while B's bed grid is safe but familiar. A's source is split into 108 files named for one job each (so
- 第2回戦・Novel Filament（最終 476 位）・当方の提示位置 Entry B・差 2
  > Both are complete gardening games with beds at several growth stages, a watering can, seed and harvest inventories and a season calendar, so criterion 1 is a wash. They first diverge on depth: Entry B's whole design carries water and soil between days — files like water-sinks-overnight.js, soil-layers.js, roots-drink-where-they-reach.js and fertility.js drive topsoil/subsoil/deep-clay layers, root-depth drinking, 16 orders and seasons — far beyond Entry A's crop schedules. B also shows strong polish and an original cross-section look and clean structure across 108 focused files. A keeps thebed
- 第3回戦・SUNWALL（最終 76 位）・当方の提示位置 Entry B・差 2
  > Both are complete, playable gardening games with beds at several growth stages, watering can, seed/harvest inventory and a season calendar, so criterion 1 is even. Depth (2) is close: A offers real plant-now choices with 'MARKET TODAY: LETTUCE ×2', fair-day rewards, multi-cut lettuce, and 'SOIL 8/10 — TOMORROW 60%' carrying water between days; B's layered water/roots sim is deep but more physics than choice. Feel (3) is even — A's day 2/4/21 shots show visible growth and a clean 'DAY 21 ENDS' summary. The decisive gap is criterion 4: A's tidy warm palette keeps the beds the hero with a legible
- 第3回戦・SUNWALL（最終 76 位）・当方の提示位置 Entry A・差 2
  > Both are complete, playable games with beds, watering can, seed and harvest inventory and a season calendar, so criterion 1 is even. Depth separates them: A's three-layer soil where water sinks a layer each night and roots drink only where they reach (roots 45 cm in soil-layers.js, roots-drink-where-they-reach.js) makes watering a real spatial choice, carried visibly between days; B's crops, market days and what-the-season-rewards.js are good but shallower. A's cross-section root view is also strikingly original, and its 108 well-named files edge B's structure. B is tidier and ends its day a触摸

読み取れたこと:
- 勝った判定は、土の3層・一晩一層の沈み込み・根の届く層だけで吸う仕組み（深さ）、断面の見た目の独自性、役割ごとに分けた108個のファイル（構造）を理由に挙げています。
- 引き分けた相手（76位）には、片方の判定で「見た目」（暖かく整った配色で、畑が主役の読みやすい UI）を決め手に負けました。もう片方の判定でも、相手の方が整っていて、1日の終わりの見せ方がきれいだと書かれています。また当方の仕組みは「選択より物理寄り」と評されました。

## 6. 次回への改善点

- 文字の重なりの自動検出と、審査員の見え方（768 px の一覧）の確認は、最初の版から入れておく。今回は途中で作ったため、それまでの版に重なりが残っていた。
- 撮影台本は早めに季節をまたぐ構成にする。2枚目を別の季節にしたことが、第2ラウンドの大きな改善につながった。
- 使用量の枠を前提に、改良1件ごとに「変更 → 全検査 → コミット」を小さく回す。
- キットの CLI が同じレベルのまま何度も再ビルドされたため、提出の直前に最新かを自動で確かめる手順を最初から用意する。
- ツールの出力に個人を指しうる語が出る場合がある（予約の一覧など）。伏せ字リストは早い段階で広めに作り、CLI が受け付けない短い語は件数の検査だけで追う。
- 検査用のローカルサーバーは、検査と同じコマンドの中で起動して終了させる（途中で止まって検査が失敗したため）。
- 審査理由から: 画面の整理（畑が主役で、文字の少ない読みやすい UI）が決め手になりうる。情報量の多い表紙は深さでは評価されたが、見た目で負けた判定があった。
- 仕組みの深さは、プレイヤーの選択（何をいつ蒔くか、市場の日に何を売るか）として画面に出す。シミュレーションの数値だけでは「物理寄り」と見られる。
- 1日の終わりのまとめ画面（その日の結果と翌日への持ち越し）をスクリーンショットに入れると、「1日がきれいに終わる」が伝わりやすい。
