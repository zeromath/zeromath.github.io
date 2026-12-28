---
title: "Why Transparent Functional (2): 型システムとカリー・ハワード同型"
date: 2026-04-07 22:02:37
updated: 2026-04-07 22:02:37
categories: Computer Science
tags:
  - Haskell
  - Functional Programming
  - Type Theory
  - Logic
  - Category Theory
mathjax: true
---

**WTF (*Why Transparent Functional*)** シリーズ第2回では、Haskell の最大の魅力である**型システム**を掘り下げます。

前回は $\lambda$ 計算とチューリングマシンの等価性を見て、カリー化や関数合成といった Haskell の設計が $\lambda$ 計算から直接生まれていることを確認しました。今回はさらに胸が熱くなるテーマ――**カリー・ハワード同型（Curry–Howard Isomorphism）**について語ります。

<!-- more -->

### カリー・ハワード同型

この同型は一言で要約できます：**プログラムの論理と数学の証明は本質的に同じものであり、「プログラム（Program）＝ 証明（Proof）」、「型（Type）＝ 証明される論理命題（Proposition）」である。**

Haskell で具体例を見てみましょう。論理命題を Haskell の型に対応させると：
- 論理の**「かつ（AND, $\land$）」**は、両方の型の値を組にした**直積型（タプル）**に対応します：
  ```haskell
  data And a b = And a b -- あるいは単に (a, b)
  ```
- 論理の**「または（OR, $\lor$）」**は、どちらか一方の値をもつ**直和型（Either）**に対応します：
  ```haskell
  data Or a b = Left a | Right b
  ```
- 論理の**「ならば（含意, $A \to B$）」**は、型 `A` から型 `B` への**関数型 `A -> B`** に対応します。命題 $A \to B$ が真であるとは、`A -> B` という型の全域関数が実際に構成できることに他なりません！

たとえば $P \land Q \to P$（$P$ かつ $Q$ ならば $P$）という恒真命題は、第1成分を取り出す射影関数そのものです：

```haskell
projection :: (a, b) -> a
projection (x, y) = x
```

一方、$P \lor Q \to P$ は一般には成り立ちません（「$P$ または $Q$」が分かっても $P$ とは限らない）。これを Haskell で書こうとすると：

```haskell
wtf :: Either a b -> a
wtf (Left x)  = x
wtf (Right y) = ??? -- 型 b の値から型 a の値を捏造する手段がなく、書けない！
```

見事に「証明できない ＝（停止するまともな）プログラムが書けない」となっています！

### 面白い実例：コンパイル時に $a + b = b + a$ を証明する

Codewars に [A+B=B+A? Prove it!](https://www.codewars.com/kata/59db393bc1596bd2b700007f) という最高に楽しい問題があります。Haskell の型システムを使って、ペアノの公理に基づく自然数の加法の交換法則を**コンパイル時の型検査だけで証明**する問題です。

まず GADT（一般化代数的データ型）を使って、値ごとに精密化された型レベルの自然数を定義します：

```haskell
data Z
data S n

data Natural :: * -> * where
    NumZ :: Natural Z
    NumS :: Natural n -> Natural (S n)
```

これにより `0, 1, 2` は単なる `Int` ではなく、それぞれ固有の型をもつようになります：

```haskell
NumZ               :: Natural Z         -- 0
NumS NumZ          :: Natural (S Z)     -- 1
NumS (NumS NumZ)   :: Natural (S (S Z)) -- 2
```

第1回のチャーチ数で `Z` を `x`、`S` を `f` と見なしたものを、そのまま型レベルに持ち上げた形です。

次に型族（Type Families）を使って、**型の上の足し算 `:+:`** をペアノの公理通りに定義します：

```haskell
type family (:+:) (n :: *) (m :: *) :: *
-- 公理1: 0 + m = m
type instance Z :+: m = m
-- 公理2: (1 + n) + m = 1 + (n + m)
type instance S n :+: m = S (n :+: m)
```

さらに、2つの自然数型が等しいことを表す等号型 `Equal` を帰納的に定義します：

```haskell
data Equal :: * -> * -> * where
    EqlZ :: Equal Z Z
    EqlS :: Equal n m -> Equal (S n) (S m)
```

準備完了！いざ、プログラム（＝数学的帰納法の証明！）を書きましょう：

```haskell
-- | 反射律: 任意の n について n = n
reflexive :: Natural n -> Equal n n
reflexive NumZ = EqlZ
reflexive (NumS n) = EqlS . reflexive $ n

-- | 対称律: a = b ならば b = a
symmetric :: Equal a b -> Equal b a
symmetric EqlZ = EqlZ
symmetric (EqlS x) = EqlS . symmetric $ x

-- | 推移律: a = b かつ b = c ならば a = c
transitive :: Equal a b -> Equal b c -> Equal a c
transitive EqlZ EqlZ = EqlZ
transitive (EqlS x) (EqlS y) = EqlS $ transitive x y

-- | 補題: a + (1 + b) = 1 + (a + b)
plusLemma :: Natural a -> Natural b -> Equal (a :+: S b) (S (a :+: b))
plusLemma NumZ b = EqlS . reflexive $ b
plusLemma (NumS a) b = EqlS $ plusLemma a b

-- | 定理: a + b = b + a
plusCommutes :: Natural a -> Natural b -> Equal (a :+: b) (b :+: a)
plusCommutes NumZ NumZ = EqlZ
plusCommutes NumZ (NumS b) = EqlS $ plusCommutes NumZ b
plusCommutes a NumZ = symmetric $ plusCommutes NumZ a
plusCommutes a (NumS b) = transitive (plusLemma a b) (EqlS $ plusCommutes a b)
```

読みやすい実用コードとは言えないかもしれませんが、**これが（全域関数として）コンパイルを通った瞬間、カリー・ハワード同型によって $a+b=b+a$ の数学的証明が完了したことになるのです！**

## 三位一体（カリー・ハワード・ランベック対応）

実はこの対応には**圏論（Category Theory）**も加わり、壮麗な三位一体（Curry–Howard–Lambek 対応）を成しています：

1. **論理学 (Logic)：** 命題と証明
2. **計算機科学 (Computation)：** 型とプログラム（$\lambda$ 計算）
3. **圏論 (Category Theory)：** 対象と射（デカルト閉圏）

| **論理学 (Logic)** | **プログラム / 型理論** | **圏論 (Category Theory)** |
| :--- | :--- | :--- |
| **命題 (Proposition)** | **型 (Type)** | **対象 (Object)** |
| **証明 (Proof)** | **プログラム / 項 (Term)** | **射 (Morphism)** |
| 含意 ($A \Rightarrow B$) | 関数型 (`A -> B`) | 冪対象 ($B^A$) |
| 連言 ($A \wedge B$) | 直積型 (`(A, B)`) | 直積 ($A \times B$) |
| 選言 ($A \vee B$) | 直和型 (`Either A B`) | 余積 ($A + B$) |
| 真 ($\top$) | ユニット型 (`()`) | 終対象 ($1$) |
| 偽 ($\bot$) | 空型 (`Void`) | 始対象 ($0$) |

ここまで来ると、なぜ Haskell が変数の破壊的代入を禁じ、**純粋関数（副作用のない関数）**にこれほどこだわるのかが一気に腑に落ちます。プログラムを圏の「射」と同一視したいからです！もし関数呼び出しの裏で勝手にグローバル状態が書き換わったら、射の合成の結合律や等式推論が根底から壊れてしまいます。

## もうひとつの面白い実例：アルゴリズムを「代数計算」で導出する

純粋関数を徹底すると、**プログラムそのものを数式のように等式変形で「計算」できる**ようになります。たとえば `map f . map g = map (f . g)` という融合則が無条件に成り立つのは、`f` と `g` に副作用がないおかげです。

この武器を使って、配列の連続部分列の和の最大値を求める **Kadane の $O(n)$ アルゴリズム**を、素朴な仕様から純粋な式変形で導出してみましょう！

まず仕様そのままの素朴な定義を書きます：

```haskell
maxSubsequenceSum = maximum . map sum . segs
```

ここで `segs` はすべての連続部分列を列挙する関数で、すべての接頭辞（`inits`）のすべての接尾辞（`tails`）を集めて平坦化（`concat`）したものです：

```haskell
segs = concat . map tails . inits
```

- `inits [1, 2, 3] = [[], [1], [1, 2], [1, 2, 3]]`
- `tails [1, 2]    = [[1, 2], [2], []]`
- `concat :: [[a]] -> [a]`

`segs` を代入して等式変形を進めます：

```haskell
maxSubsequenceSum = maximum . map sum . concat . map tails . inits
-- map sum を concat の右へ移動（map が1段増える）:
maxSubsequenceSum = maximum . concat . map (map sum) . map tails . inits
-- 平坦化してから最大値を取る ＝ 各リストの最大値を取ってから全体の最大値を取る:
-- maximum . concat = maximum . map maximum
maxSubsequenceSum = maximum . map maximum . map (map sum) . map tails . inits
-- map f . map g = map (f . g) で3つの map を1つに融合！
maxSubsequenceSum = maximum . map (maximum . map sum . tails) . inits
```

括弧の中の `maximum . map sum . tails` に注目してください。「その位置で終わる連続部分列（空列を含む）の和の最大値」を計算しています。これまでの累積和が負になったら捨ててリセットし、そうでなければ足し続ける左畳み込み `foldl f 0`（たとえば `f acc x = max 0 (acc + x)`、非空部分列限定なら初期値と分岐を少し調整したもの）と等価です！

```haskell
maxSubsequenceSum = maximum . map (foldl f 0) . inits
```

あとは有名な公式 **`map (foldl f e) . inits = scanl f e`** を適用するだけです：

```haskell
maxSubsequenceSum = maximum . scanl f 0 -- これが O(n) の Kadane のアルゴリズム！
```

> [!note]
> この手法は **BMF (Bird–Meertens Formalism)** と呼ばれます。明らかに正しい仕様から出発し、融合則やスキャン補題といった厳密な代数法則だけで冗長な計算を消去し、$O(n^3)$ の素朴な仕様から $O(n)$ の最適アルゴリズムを記号計算だけで導き出す理論体系です。

## おわりに

「プログラムを書くこと ＝ 証明を書くこと」と初めて聞いたときは脳の CPU が焼けそうになりましたが、`A+B=B+A` の証明が本当に型検査を通るのを見てようやく実感として理解できました。そして「アルゴリズムそのものを代数式のように計算して導き出せる」と知ったとき、もう一度 CPU が焼けました。純粋関数を貫くことで抽象化の力がここまで発揮されるとは――関数型プログラミングは本当に不思議で魅力的です！
