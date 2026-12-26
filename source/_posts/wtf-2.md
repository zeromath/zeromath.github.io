---
title: "Why Transparent Functional (2): 类型系统与柯里-霍华德同构"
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

这是 WTF 的第二期，我们来聊聊 Haskell，特别是它的类型系统。

上一期我们聊了 $\lambda$ 演算和图灵机的等价性，我们看到 Haskell 的很多设计其实完全来源于 $\lambda$ 演算（比如 柯里化，比如 函数组合）。这里我想聊聊一个更有意思的东西，叫做 柯里-霍华德同构（Curry - Howard Isomorphism）。

<!-- more -->

### 柯里霍华德同构
这个同构一句话就能说完：程序逻辑与数学证明之间存在着本质的等价性：程序（Program）即证明（Proof），而程序的类型（Type）即它所证明的逻辑命题（Proposition）。

这么说可能有些抽象，我们来举几个例子（in Haskell）。首先逻辑中的命题对应了 Haskell 的类型（Type），所以逻辑上的“和” and 就对应 Haskell 里两个 Type 做乘积 (tuple)
```haskell
data And a b = (a, b)
```
逻辑上的“或" or 就对应两个 Type 做union
```haskell
data Or a b = a | b
```

逻辑蕴含（也就是 $A\to B$）就对应着从 Type A 到 Type B 的一个函数类型。这个逻辑蕴含成立 也就是 Type A -> Type B 存在一个函数。

比如小学数学告诉我们 $P \land Q \to P$ 为真 ($P,Q$ 同时为真一定能推出 $P$ 为真)，而这对应于
```haskell
projection :: And a b -> a
projection (x y) = x
```
也就是投射到第一个坐标

但另一方面 $P\lor Q \to P$ 就不总是真的（$P,Q$ 有一为真不一定能推出 $P$ 为真），而这对应于
```haskell
wtf :: Or a b -> a
wtf ??????
```
写不出来。


### 一个好玩的例子
刚刚我们看到，写下程序=写下证明。但是写下程序还有一个很重要的东西——它得能跑，

Codewars 上有这么一道题很有意思 [A+B=B+A?Prove it!](https://www.codewars.com/kata/59db393bc1596bd2b700007f)。简单来说，就是利用 Haskell 强大的类型系统，写出逻辑学里经典的从Peano 定义的加法出发证明加法交换。

我们先来把需要的基本类型定义一下。
```haskell
data Z
data S n

data Natural :: * -> * where
    NumZ :: Natural Z
    NumS :: Natural n -> Natural (S n)
```

这里使用了 GADTs，简言之就是让 Haskell 能够定义更细化的类型。比如以前 `1,2,3` 都是 `Int` 类型。现在我们可以定义 `1` 是 `Int1`， `2` 是 `Int2`， 等等。。。

经过这样的定义，我们的 Church number 就分别是
```haskell
NumZ :: Natural Z -- 0
NumS (NumZ) :: Natural (S Z) -- 1
NumS (NumS (NumZ)) :: Natural (S (S Z)) -- 2
```

假如把 `Z` 看作 `x`, `S` 看作 `f`，这就是 WTF(1) 里面说的 Church number。但这次我们把它的类型也写到了 Haskell 里。

假如我们要证明加法交换，我们就是要证明对于任意的 `m,n` 我们有 `m+n=n+m`。但是
- `m` 的 type 是 `Natural (S (S (.... Z)))` 其中有 `m` 层括号
- `n` 的 type 是 `Natural (S (S (.... Z)))` 其中有 `n` 层括号

问题1：你怎么定义两个不同 type 的东西（值）相加？
问题2：你怎么定义两个不同 type 相加的东西的 type？

显然作为一个证明，我们希望能够在问题 2 的回答里， encode 这两个 type 分别的信息，也就是说我们希望 `m+n` 的 type 能够代表 `m+n`（而不是 `Natural (S .... Z)` 其中有 `m+n` 层括号）。

我们可以作如下定义
```haskell
-- 定义一个 type 上的加法运算符 :+: （这个符号是可以自己选的）
-- 它的定义就是把两个类型连接起来
type family (:+:) (n :: *) (m :: *) :: *
-- Peano 加法公理之 0（的类型）+ 任何数（的类型） = 任何数（的类型）
type instance Z :+: m = m
-- Peano 加法公理之 n+1 （的类型） + m（的类型）= (n+m)（的类型）+1（的类型）
type instance S n :+: m = S (n :+: m)
```

最后我们也要递归地定义两个类型相等
```haskell
data Equal :: * -> * -> * where
    EqlZ :: Equal Z Z
    EqlS :: Equal n m -> Equal (S n) (S m)
```

然后我们就可以写程（zheng）序（ming）了！

```haskell
-- | For any n, n = n.
reflexive :: Natural n -> Equal n n
reflexive NumZ = EqlZ
reflexive (NumS n) = EqlS . reflexive $ n

-- | if a = b, then b = a.
symmetric :: Equal a b -> Equal b a
symmetric EqlZ = EqlZ
symmetric (EqlS x) = EqlS . symmetric $ x

-- | if a = b and b = c, then a = c.
transitive :: Equal a b -> Equal b c -> Equal a c
transitive EqlZ EqlZ = EqlZ
transitive (EqlS x) (EqlS y) = EqlS $ transitive x y

-- Prove a lemma about :+:
-- | a :+: S b = S a :+: b
plusLemma :: Natural a -> Natural b -> Equal (a :+: (S b)) (S (a :+: b))
plusLemma NumZ b = EqlS . reflexive $ b
plusLemma (NumS a) b = EqlS $ plusLemma a b

-- | a + b = b + a
plusCommutes :: Natural a -> Natural b -> Equal (a :+: b) (b :+: a)
plusCommutes NumZ NumZ = EqlZ
plusCommutes NumZ (NumS b) = EqlS $ plusCommutes NumZ b
plusCommutes a NumZ = symmetric $ plusCommutes NumZ a
plusCommutes a (NumS b) = transitive (plusLemma a b) (EqlS $ plusCommutes a b)
```

这段代码肯定不会是 Haskell 最好读的代码，但是！只要编译通过，根据 Curry - Howard Isomorphism， 我们就证明了 `a+b=b+a`。

## 三位一体
其实上述的 Curry - Howard Isomorphism 里面，还有一个东西也可以加入，就是范畴论。简单来说就是以下三个领域之间的等价性：
1. 逻辑 (Logic)：命题与证明。
2. 计算 (Computation)：类型与程序（λ 演算）。
3. 范畴论 (Category Theory)：对象与态射。

他们的对应关系是

|**逻辑 (Logic)**|**程序 (Computation/Type Theory)**|**范畴论 (Category Theory)**|
|---|---|---|
|**命题 (Proposition)**|**类型 (Type)**|**对象 (Object)**|
|**证明 (Proof)**|**程序/项 (Term)**|**态射 (Morphism)**|
|蕴含 ($A \Rightarrow B$)|函数类型 ($A \to B$)|指数对象 ($B^A$)|
|联结 ($A \wedge B$)|乘积类型 (Product/Tuple)|乘积 (Product $A \times B$)|
|析取 ($A \vee B$)|和类型 (Sum/Either)|余乘积 (Coproduct $A + B$)|
|真值 ($\top$)|单位类型 (Unit/`()`)|终端对象 (Terminal Object $1$)|
|假值 ($\bot$)|底类型 (Bottom/`Void`)|初始对象 (Initial Object $0$)|

其实这里就可以理解为什么 Haskell 不允许变量，要求函数必须是所谓的”纯函数“。因为我们想要把 程序 和 态射 等同起来。而范畴论里的 morphism 是不可能有副作用的，不然态射的结合就没办法满足结合律了。

## 另一个好玩的例子
强行要求纯函数，又给了我们另一个很强大的武器——我们可以对函数进行“计算”。

这里的计算不是说让计算机跑起来来具体的算出这个函数的结果，而是说，我们可以对组合出来的函数进行等价代换。

一个例子就是假如对一个 List 做 `map f` 和 `map g`, i.e., `map f . map g`，其实等价于 `map (f . g)`。这一条计算背后的保证就是 `f,g` 都是纯函数，不存在副作用。

一个更厉害一点的例子就是“计算 Kadane 算法”。具体来说，我们想要求一个给定数列 `[Int]` 的所有子列的和 （sum）里面最大的和。

我们可以很 naive 的写出如下算法
```haskell
maxSubsequenceSum = maximum . map sum . segs
```
这里 `segs` 就是一个求一个数列所有子列的函数，具体实现是
```haskell
segs = concat . map tails . inits
```
稍稍解释一下
- `inits [1, 2, 3] = [[], [1], [1,2], [1,2,3]]`
- `tails [1, 2] = [[1, 2], [2], []]`
- `concat :: [[a]] -> [a]`

我们把 `segs` 代入回去
```haskell
maxSubsequenceSum = maximum . map sum . concat . map tails . inits
```
注意到 `concat` 就是脱去一层 `[]`，所以我们可以“以多加一层 `map`”为代价把 `map sum` 往右移动。
```haskell
maxSubsequenceSum = maximum . concat . map (map sum) . map tails . inits
```
同时考虑到
```haskell
-- 把列表拍平了再求最大值 = 对每个子列求最大值再对产生的结果求最大值
maximum . concat = maximum . map maximum
```
所以
```haskell
maxSubsequenceSum =  maximum . map maximum . map (map sum) . map tails . inits
--- 然后应用我们刚刚的观察 `map f . map g = map (f.g)`，我们有
maxSubsequenceSum =  maximum . map (maximum . map sum . tails) . inits
```

让我们把括号里的东西打开好好看看
```haskell
maximum . map sum . tails
```
就是在看所有从当前位置加到结尾的序列里，最大的和是多少

这个其实等价于如下函数
```haskell
foldl f 0
```
其中 `f a b = if a < 0 then b else a + b`。简单理解就是，假如对目前为止的和是个负数，那还不如直接扔了，算之后到结尾的和，这样一定更大；不然的话就接着把和算下去。

所以我们有
```haskell
maxSubsequenceSum = maximum . map (foldl f 0) . inits
```

剩下就是纯代数变换了 `map (foldl ...) . inits = scanl ...`

所以

```haskell
maxSubsequenceSum = maximum . scanl f 0 -- 这就是 Kadane 算法
```

> [!note]
> 这种推导叫做 BMF (Bird-Meertens Formalism) 。这是一种将程序逻辑转化为代数运算的理论框架，核心思想是像解代数方程一样，通过等式变换将“规格说明”推导为“高效算法”。它通过一系列严谨的数学定律（如融合定律、扫描引理等），消去计算过程中的冗余结构，让复杂的算法优化（如从 $O(n^2)$ 到 $O(n)$）变成纯粹的符号推导过程。

## 结语

“写程序就是写证明”这件事，第一次知道的时候感觉 CPU 都烧了。不过真的看到 `A+B=B+A` 的证明是可以被写出来之后，慢慢也就理解了。

“算法是可以被计算的时候”，又一次把我 CPU 干烧了。我看到了坚持纯函数可以让抽象的力量发挥多大的作用。虽然在计算 Kadane 算法的时候，中间的 `f` 还是需要一些思考的，但是其他的步骤，几乎就是纯粹的、‘无脑’的代数式变换。

函数式真神奇！
