---
title: "Why Transparent Functional (3): 圏論とモナド (Monad)"
date: 2026-04-20 21:45:46
updated: 2026-04-20 21:45:46
categories: Computer Science
tags:
  - Haskell
  - Functional Programming
  - Category Theory
  - Monad
mathjax: true
---

数学に馴染みのある人にとって、Haskell の型システムはそのままひとつの圏 **`Hask`** として見ることができます：

- **対象 (Objects)：** Haskell のデータ型（`Int`, `String`, `Bool` など）。
- **射 (Morphisms)：** Haskell の純粋関数（`f :: Int -> Bool` など）。
- **合成：** 関数の合成 $f \circ g$ は結合律を満たし、恒等射 `id` が存在する。

純粋数学の世界では写像は常に値を返す静的な対応ですが、現実のプログラミングでは**「計算が失敗するかもしれない」**という事態にしょっちゅう直面します（ファイルが存在しない、権限がない、うっかり `0` で割ろうとした……など）。

<!-- more -->

# モナドとは「構造」の抽象化である

## エラー処理から始めよう

各ステップでエラーが起きうる処理の連鎖を考えます。Go 言語を書いたことがあれば、おなじみの `if err != nil` の呪文を思い出すでしょう：

```go
a, err := Step1()
if err != nil { return nil, err }

b, err := Step2(a)
if err != nil { return nil, err }

c, err := Step3(b)
if err != nil { return nil, err }
```

直感的ではありますが、これでは**関数の合成可能性（composability）**が完全に壊れています。圏論の目線で見ると、本来やりたかった合成は
$$f: A \to B, \quad g: B \to C$$
なのに、現実の関数は
$$f: A \to B \cup \{\text{Error}\}, \quad g: B \to C \cup \{\text{Error}\}$$
となっているため、$g$ の定義域 $B$ と $f$ の終域 $B \cup \{\text{Error}\}$ が食い違い、そのままでは $g \circ f$ が合成できないのです！

### `Maybe`：失敗の代数的表現

Haskell では「成功した値、または失敗」を `Maybe` 型で表します：

```haskell
data Maybe a = Just a | Nothing
```

合成したい2つの関数の型は次のようになります：
- `f :: a -> Maybe b`
- `g :: b -> Maybe c`

どうすればこの2本の矢印を合成して `a -> Maybe c` を作れるでしょうか？
1. まず `Maybe` は関手（Functor）なので、$g$ を持ち上げて $\mathrm{Maybe}(g) : \mathrm{Maybe}(b) \to \mathrm{Maybe}(\mathrm{Maybe}(c))$ を作ります。
2. これで $f$ と普通に合成でき、$\mathrm{Maybe}(g) \circ f : a \to \mathrm{Maybe}(\mathrm{Maybe}(c))$ が得られます。

あと一歩です！欲しいのは `Maybe c` なのに、手元にあるのは二重になった `Maybe (Maybe c)` です。

数学的に言えば、`Maybe` を自己関手 $M: \text{Hask} \to \text{Hask}$ と見たとき（単位 $\eta: \mathrm{id} \Rightarrow M$ とともに）二重の構造を1段に潰す**自然変換**
$$\mu: M \circ M \Rightarrow M$$
さえあれば解決します。**これこそがモナド（Monad）です！**

## 決まりきった「配管工事」を数学とコンパイラに任せる

プログラミングには `a -> m b` という形の関数（入力 `a` から、何らかの付加構造 `m` を伴う結果 `b` を返す計算）を次々に合成したい場面が山ほどあります。

Haskell の入門書ではよく Functor や Monad を「箱／コンテナ」に例えます。数学屋の感覚からすると「箱」という比喩には少し抵抗があるのですが、コードの抽象化を理解する助けとしては一理あります。要するに `m b` とは本来の値 `b` に付随する**「定型的な付加文脈」**であり、たとえば失敗（`Nothing`）が起きたときの伝播ルールは毎回完全に決まりきっている（canonical である）ため、人間が毎回 `if err != nil` と手書きする必要はなく、自然変換 $\mu$ とコンパイラに任せてしまえばよいのです。

そしてこの「付加される文脈 `m`」を取り替えると、驚くほど多彩な機能が同じモナドの枠組みから飛び出してきます。

# 数学でおなじみのモナドの具体例

## 1. $\operatorname{Hom}(R, -)$ 関手と環境依存（`Reader` モナド）

固定した対象 $R$ に対する共変 Hom 関手 $M(A) = \operatorname{Hom}(R, A)$（Haskell では関数型 `R -> a`）を考えます。このモナドの乗法 $\mu$ は実に自然に書けます：
$$
\begin{align*}
\mu_A : \operatorname{Hom}(R, \operatorname{Hom}(R, A)) &\longrightarrow \operatorname{Hom}(R, A) \\
f &\longmapsto \big(r \mapsto f(r)(r)\big)
\end{align*}
$$
圏論的にはカリー化の随伴同型
$$\operatorname{Hom}(R,\operatorname{Hom}(R,A)) \cong \operatorname{Hom}(R\times R,A)$$
に対角射 $\Delta: R \to R \times R$（$r \mapsto (r, r)$）を合成したものです。

さて、この式をじっと眺めてみてください。どんなプログラミング場面に対応しているでしょうか？

$R$ を**読み取り専用の環境**（環境変数、設定値、DB接続など）と解釈すると、関数を合成するたびにコンパイラが裏で同じ環境 $r \in R$ を自動的にコピーして次の関数へも渡してくれる仕組みそのものです！これが **`Reader` モナド**です。

## 2. $(-) \times W$ 関手とログ記録（`Writer` モナド）

$W$ を**モノイド（Monoid）**とすると、$M(A) = A \times W$ はモナドになります。乗法 $\mu$ はモノイドの積を使って $((a, w_1), w_2) \mapsto (a, w_1 \cdot w_2)$ と定義されます。

ここで付加されているのはモノイド $W$（たとえば結合可能な文字列やログのリスト）であり、関数を合成するたびにログが自動的に連結されていきます。これが **`Writer` モナド**です。

## 3. 随伴関手の合成と状態遷移（`State` モナド & `IO` モナド）

今度は $M(A) = \operatorname{Hom}(S, A \times S)$ という関手を考えましょう。乗法 $\mu : \operatorname{Hom}(S, \operatorname{Hom}(S, A \times S) \times S) \to \operatorname{Hom}(S, A \times S)$ をいきなり手で書こうとすると少し目がチカチカしますが、**随伴関手（Adjoint Functors）**の視点に立つと一瞬で見通せます！

$F = (-) \times S$ と $G = \operatorname{Hom}(S, -)$ は随伴対 $F \dashv G$ を成します。したがって余単位（counit）となる自然変換 $\mathrm{ev}: F G \Rightarrow \mathrm{id}$（ペア $(g, s)$ を受け取って関数評価 $g(s)$ を返す写像）が存在します。するとモナド $M = G F$ の乗法 $\mu$ は、真ん中の $FG$ を $\mathrm{ev}$ で潰すだけで構成できます：
$$G F G F = G(F G)F \xrightarrow{\;G(\mathrm{ev})_F\;} G F$$
要素で書き下せば：
$$
\begin{align*}
\mu_A: \operatorname{Hom}(S, \operatorname{Hom}(S, A \times S) \times S) &\longrightarrow \operatorname{Hom}(S, A \times S) \\
f &\longmapsto \big(s \mapsto g(s') \;\text{ where }\; (g, s') = f(s)\big)
\end{align*}
$$
初期状態 $s \in S$ を $f$ に渡すと「次の計算 $g$」と「更新された新しい状態 $s'$」の組が返り、その新しい状態 $s'$ を使って次の $g(s')$ を実行し、最終的な $A \times S$ を得る――まさに**破壊的代入を一切使わずに状態変化を引き回す `State` モナド**です！さらにこの状態 $S$ を「現実世界そのもの（`World`）」と見なした究極の特殊ケースが、Haskell の **`IO` モナド**なのです。

### まとめ

モナドは「無理やり順番に実行させるための黒魔術」ではありません。純粋関数にエラー・環境・ログ・状態といった現実世界の文脈を載せたときに失われてしまう**「関数の合成可能性」を取り戻すための代数構造**です。$\mu$（`join`）がネストした文脈を綺麗に平坦化してくれるおかげで、副作用を伴う計算であっても数学の射のように美しく合成できるのです。

このシリーズのタイトル **“Why Transparent Functional”** に込めた思いもそこにあります。現実のコードにはエラーや状態変化といった「不純」な面倒事が避けられませんが、モナドという透明なレンズを通すことで、副作用に本質を覆い隠されることなく、関数合成の見通しの良さと予測可能性を保つことができるのです。
